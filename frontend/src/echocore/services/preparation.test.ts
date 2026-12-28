import { expect, test } from "vitest";
import {
  Preparation,
  preparationFailure,
  stageDevice,
  teamRoles,
  orderedTeams,
  type Ready,
} from "./preparation";
import type { Reader } from "./transport";
import { prepareAxis } from "../replay/prepareAxis";
import type { Page } from "../replay/model";

test("four distinct memberships count one resolution, four reads, a projection and a commit", () => {
  const progress: number[] = [];
  const run = new Preparation<string>().begin(
    "selection",
    () => true,
    (n) => progress.push(n),
  );
  const units = ["a", "b", "c", "d", "projection"];
  run.resolve([...units, "b"]);
  units.forEach(run.record);
  run.commit("ready");
  expect(progress).toEqual([0, 14, 28, 42, 57, 71, 85, 100]);
});

test("preparation diagnostics expose only classified failure and HTTP status", () => {
  expect(preparationFailure(Error("409"), "resolve").category).toBe("stale");
  expect(preparationFailure(Error("403"), "resolve").category).toBe("access");
  expect(preparationFailure(Error("expired"), "device.open").category).toBe(
    "access",
  );
  const source = preparationFailure(
    Object.assign(Error("source"), { status: 503 }),
    "device.open",
  );
  expect(source).toMatchObject({ category: "source", status: 503 });
  const unsafe = Object.assign(Error("private sentinel"), {
    status: "private sentinel",
  });
  expect(
    JSON.stringify(preparationFailure(unsafe, "device.open")),
  ).not.toContain("sentinel");
});

test("the first rail rejects a changed cursor page and reuses its successful compact axis", async () => {
  const page = {
    scopeId: "device",
    matchId: "one",
    mapId: "map",
    roundId: 1,
    mask: "a",
    start: 0,
    total: 2,
    nextCursor: "next",
    events: [
      { eventId: "a", lanes: {}, action: {}, tickNs: "3", type: "start" },
    ],
  } as Page;
  let calls = 0;
  async function read<T>(path: string) {
    expect(path).toContain("cursor=next");
    return {
      ...page,
      start: 1,
      nextCursor: null,
      mask: ++calls === 1 ? "stale" : "a",
      events: [{ eventId: "b", action: {}, tickNs: "3", type: "end" }],
    } as T;
  }
  const load = () =>
    prepareAxis(page, "/window?round=1", read, new AbortController().signal);
  await expect(load()).rejects.toThrow("Replay changed");
  expect((await load()).ticks.map((t) => t.eventId)).toEqual(["a", "b"]);
  await load();
  expect(calls).toBe(2);
});

test("count shared work once and preserve committed work on retry", () => {
  const state = new Preparation<string>();
  const progress: number[] = [];
  const begin = () =>
    state.begin(
      "a",
      () => true,
      (n) => progress.push(n),
    );
  const first = begin();
  first.resolve(["m", "m", "base"]);
  first.record("m");
  first.record("m");
  expect(() => first.commit("partial")).toThrow();
  state.cancel();
  const retry = begin();
  retry.resolve(["m", "base"]);
  retry.record("base");
  retry.commit("ready");
  expect(progress).toEqual([0, 25, 50, 0, 50, 75, 100]);
  expect(state.displayed).toBe("ready");
});

test("split providers preserve own and opponent roles without sending private IDs", () => {
  const roles = teamRoles("device:1", "vct:2");
  expect(orderedTeams(["vct:2", "device:1"], roles)).toEqual([
    "device:1",
    "vct:2",
  ]);
  expect(teamRoles("", "vct:2")).toEqual({ "vct:2": "opponent" });
  expect(() => teamRoles("same", "same")).toThrow();
});

test("resolve pending coverage once, use earliest round and reject a foreign page", async () => {
  const state = new Preparation<Ready>();
  const calls: string[] = [];
  let foreign = false;
  const reader: Reader = {
    async call<T>(cmd: string, value: unknown) {
      calls.push(cmd);
      if (cmd === "view") {
        expect(String(value)).toContain("roundId=2");
        return {
          scopeId: "device",
          matchId: foreign ? "other" : "s",
          mapId: "m",
          roundId: 2,
          start: 0,
          mask: "one",
          total: 1,
          events: [
            {
              eventId: "recorded",
              action: {},
              tickNs: "1",
              lanes: {},
              type: "round-started",
            },
          ],
        } as T;
      }
      return {
        index: {
          sid: "s",
          maps: [{ mapId: "m", rounds: [4, 2], participants: Array(10) }],
        },
      } as T;
    },
  };
  const prepare = async () => {
    const run = state.begin(
      "a",
      () => true,
      () => {},
    );
    const reports = new Map();
    const sample = () => [
      {
        sid: "s",
        mapId: "m",
        team: "t",
        module: "Results",
        pending: !reports.has("s"),
      },
    ];
    return stageDevice(reader, run.signal, sample, reports, [], run);
  };
  expect((await prepare())?.page.roundId).toBe(2);
  expect(calls).toEqual(["scope", "open", "scope", "view"]);
  foreign = true;
  await expect(prepare()).rejects.toThrow("Replay changed");
});

test("A to B to C to A rejects stale work even at identical keys", () => {
  const state = new Preparation<string>();
  let allowed = true;
  const begin = (key: string) => {
    const run = state.begin(
      key,
      () => allowed,
      () => {},
    );
    run.resolve(["m"]);
    run.record("m");
    return run;
  };
  begin("a").commit("first");
  const b = begin("b"),
    c = begin("c"),
    a = begin("a");
  expect(() => b.commit("stale")).toThrow();
  expect(() => c.record("m")).toThrow();
  expect(state.displayed).toBe("first");
  allowed = false;
  expect(() => a.commit("expired")).toThrow();
  expect(state.displayed).toBeUndefined();
});

test("compact dispositions precede the first full round, retries keep only committed products", async () => {
  const state = new Preparation<Ready>(),
    calls: string[] = [],
    reports = new Map();
  const selected = ["one", "two", "three"].map((sid) => ({
    sid,
    mapId: "map",
    module: "Economy",
    team: "team",
    pending: false,
  }));
  let interrupt = true;
  const reader: Reader = {
    async call<T>(cmd: string, value: unknown) {
      if (cmd === "scope") return [] as T;
      if (cmd === "view")
        return {
          scopeId: "device",
          matchId: "one",
          mapId: "map",
          roundId: 2,
          start: 0,
          mask: "mask",
          total: 1,
          events: [
            {
              eventId: "late",
              action: {},
              tickNs: "200",
              lanes: {},
              type: "round-started",
            },
          ],
        } as T;
      const { sid, compact } = value as { sid: string; compact: boolean };
      calls.push(sid);
      if (sid === "three" && interrupt) throw Error("Interrupted");
      return {
        compact,
        index: {
          sid,
          maps: [
            {
              mapId: "map",
              rounds: sid === "one" ? [2] : [],
              participants: Array(10),
            },
          ],
        },
      } as T;
    },
  };
  const prepare = async () => {
    const run = state.begin(
      "scope",
      () => true,
      () => {},
    );
    return stageDevice(reader, run.signal, () => selected, reports, [], run);
  };
  await expect(prepare()).rejects.toThrow("Interrupted");
  expect(state.displayed).toBeUndefined();
  interrupt = false;
  expect((await prepare())?.page.roundId).toBe(2);
  expect(calls).toEqual(["two", "three", "three", "one"]);
  const run = state.begin(
    "summary",
    () => true,
    () => {},
  );
  expect(
    await stageDevice(
      reader,
      run.signal,
      () => selected.slice(1),
      reports,
      [],
      run,
    ),
  ).toBeUndefined();
  expect(calls).toHaveLength(4);
});

test("late cancellation from an older run never cancels the active retry", () => {
  const state = new Preparation<number>();
  const begin = () =>
    state.begin(
      "same",
      () => true,
      () => {},
    );
  const old = begin(),
    next = begin();
  old.cancel();
  expect(next.signal.aborted).toBe(false);
  next.resolve(["open"]);
  next.record("open");
  next.commit(1);
  expect(state.displayed).toBe(1);
});

test("AT-RACE uses the full restored game and round, even with an identically named warm map", async () => {
  const history = ["B", "A"].flatMap((sid) =>
    (sid === "B" ? ["b"] : ["a1", "a2", "a3"]).map((mapId) => ({
      sid,
      mapId,
      team: "T",
      module: "Economy",
      pending: false,
    })),
  );
  const state = new Preparation<Ready>();
  const calls: string[] = [];
  const reports = new Map();
  const reader: Reader = {
    async call<T>(cmd: string, value: unknown) {
      if (cmd === "scope") return [] as T;
      if (cmd === "view") {
        calls.push("view");
        return {
          scopeId: "device",
          matchId: "A",
          mapId: "a3",
          roundId: 6,
          start: 0,
          mask: "verified",
          total: 1,
          events: [
            {
              eventId: "last",
              action: {},
              tickNs: "300",
              lanes: {},
              type: "round-started",
            },
          ],
        } as T;
      }
      const { sid, compact } = value as { sid: string; compact: boolean };
      calls.push(sid);
      return {
        compact,
        index: {
          sid,
          maps: history
            .filter((a) => a.sid === sid)
            .map((a) => ({
              mapId: a.mapId,
              name: "Fracture",
              patch: "12.04",
              rounds: [1, 6],
              participants: Array(10),
            })),
        },
      } as T;
    },
  };
  const restore = (mapId = "a3", patch = "12.04", round = 6) => {
    const run = state.begin(
      "same",
      () => true,
      () => {},
    );
    return stageDevice(
      reader,
      run.signal,
      () => history,
      reports,
      [],
      run,
      () => true,
      { sid: "A", mapId, patch, round },
    );
  };
  const frame = await restore();
  expect(frame?.page).toMatchObject({ matchId: "A", mapId: "a3", roundId: 6 });
  expect(calls).toEqual(["B", "A", "view"]);
  await expect(restore("b")).rejects.toThrow("Selection changed");
  await expect(restore("a3", "other")).rejects.toThrow("Selection changed");
  await expect(restore("a3", "12.04", 999)).rejects.toThrow(
    "Selection changed",
  );
  expect(calls.filter((c) => c === "view")).toHaveLength(1);
});

test("AT-START obsolete 14 percent stages cannot advance or erase the latest retry", () => {
  const state = new Preparation<string>(),
    stages: string[] = [],
    counts: number[] = [];
  const begin = () =>
    state.begin(
      "same",
      () => true,
      (p) => counts.push(p),
      (stage) => stages.push(stage),
    );
  const members = ["A", "B", "C", "D", "projection"];
  const old = begin();
  old.resolve(members);
  expect(counts.at(-1)).toBe(14);
  const fresh = begin();
  fresh.resolve(members);
  fresh.stage("device.open");
  expect(() => old.stage("commit")).toThrow();
  old.cancel();
  members.forEach(fresh.record);
  fresh.commit("A");
  expect(stages).toEqual(["device.open"]);
  expect(state.displayed).toBe("A");
});
