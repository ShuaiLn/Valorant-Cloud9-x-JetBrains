import { expect, test } from "vitest";
import { summarize, type Track, type HeatFilter } from "../device-tactics";
import { mergeJobs, member } from "./services/activity";
import { includesMoment } from "./navigation/Evidence";
import type { Job, Match } from "../Activity";
import type { Scope } from "../Explorer";
import type { Game } from "../device-scope";

const q: HeatFilter = {
  team: "A",
  compare: "",
  pid: "",
  agent: "",
  side: "",
  phase: "",
  round: 0,
  ability: "",
  item: "",
  all: false,
  layer: "living",
  metric: "exposure",
};
function row(round: number, x: number, pid = "one", until = 500000000): Track {
  return {
    sid: "s",
    mapId: "m",
    round,
    pid,
    team: "A",
    agent: "",
    side: "Attack",
    duration: 500000000,
    buy: null,
    plant: null,
    valid: true,
    events: [
      { t: 0, index: 0, state: 2, xy: [x, 0], from: 0, until, time: "0" },
    ],
  };
}
test("Player-time and distinct rounds use independent denominators before paging", () => {
  const rows = Array.from({ length: 10 }, (_, i) =>
    row(i + 1, i < 4 ? 0 : 200),
  );
  rows.push(...[1, 2, 3].map((n) => row(n, 0, "two")));
  const cells = summarize(rows, q)(0).cells;
  const cell = cells.find((c) => c.x === 0)!;
  expect(cell.seconds).toBe(3.5);
  expect(cell.share).toBeCloseTo(7 / 13);
  expect(cell.presence).toMatchObject({ hits: 4, total: 10, percent: 40 });
  expect(cell.presence!.links.map((l) => l.round)).toEqual([1, 2, 3, 4]);
  const partial = row(11, 400, "one", 250000000);
  const next = summarize([...rows, partial], q)(0).cells;
  expect(next.find((c) => c.x === 400)?.presence).toMatchObject({
    hits: 0,
    total: 10,
    percent: 0,
  });
  expect(next.find((c) => c.x === 0)?.presence).toEqual(cell.presence);
  expect(summarize([partial], q)(0).cells[0]).toMatchObject({
    share: 1,
    seconds: 0.25,
    presence: null,
  });
  expect(summarize([row(11, 0), partial], q)(0).cells[0].presence).toBeNull();
  const more = Array.from({ length: 24 }, (_, i) => ({
    ...row(1, 0),
    mapId: String(i),
  }));
  const get = summarize(more, q);
  expect(get(0).cells[0].presence).toMatchObject({
    hits: 24,
    total: 24,
    more: true,
  });
  expect(get(0, 0, 20).cells[0].presence?.links).toHaveLength(4);
  expect(() => summarize(rows, q, 500, { remaining: 1 })).toThrow("storage");
});
test("Scope, map, source version, actor and committed revision cannot drift", () => {
  const job = {
    id: "j",
    scope_id: "scope",
    revision: 12,
    created: "now",
  } as Job;
  const m = {
    id: "s",
    version: "v",
    source: "VCT",
    evidence: "source",
    samples: { A: ["team"] },
    game: "one",
    mapIds: ["m"],
  } as unknown as Match;
  const scope = {
    id: "scope",
    teams: {
      A: { modules: { team: { selected: [{ ...m, games: ["one"] }] } } },
    },
  } as unknown as Scope;
  expect(member(scope, job, m)).toBe(true);
  for (const change of [
    { version: "other" },
    { mapIds: ["b"] },
    { game: "two" },
    { samples: { B: ["team"] } },
    { id: "x" },
  ])
    expect(member(scope, job, { ...m, ...change })).toBe(false);
  expect(member(scope, { ...job, scope_id: "other" }, m)).toBe(false);
  expect(mergeJobs([job], [{ ...job, revision: 11 }])).toEqual([job]);
  const a = { team: "A", module: "team", pending: false, mapId: "m", sid: "s" };
  const games = [{ mapId: "m", rounds: [1] } as Game];
  expect(includesMoment([a], games, { ...a, round: 1 })).toBe(true);
  expect(
    includesMoment([{ ...a, pending: true }], games, { ...a, round: 1 }),
  ).toBe(false);
  expect(includesMoment([a], games, { ...a, round: 2 })).toBe(false);
});

import {
  routeRequest,
  sameRun,
  validReference,
  type Stamp,
} from "./services/transport";
test("Routing rejects private identifiers, mixed clients and stale Worker replies without HTTP fallback", async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    throw Error("unexpected");
  };
  const client = {
    async call<T>(): Promise<T> {
      throw Error("expired");
    },
  };
  const stamp: Stamp = {
    origin: "device",
    runId: "one",
    generation: 3,
    policyRevision: "policy",
    scopeRevision: "scope",
  };
  try {
    expect(sameRun(stamp, { ...stamp })).toBe(true);
    for (const delta of [
      { runId: "other" },
      { generation: 2 },
      { policyRevision: "withdrawn" },
      { scopeRevision: null },
    ])
      expect(sameRun(stamp, { ...stamp, ...delta })).toBe(false);
    await expect(
      routeRequest({ origin: "device", client, command: "phase7", input: {} }),
    ).rejects.toThrow("expired");
    await expect(
      routeRequest({
        origin: "server",
        command: "restore",
        input: { id: "device:private" },
      }),
    ).rejects.toThrow("403");
    const mixed = {
      origin: "server",
      command: "job",
      input: { id: crypto.randomUUID() },
      client,
    } as const;
    await expect(routeRequest(mixed)).rejects.toThrow("403");
    expect(calls).toBe(0);
  } finally {
    globalThis.fetch = original;
  }
});
test("Private diagnostics never enter the view projection", () => {
  const job = {
    id: "work",
    created: "2026",
    state: "FAILED",
    actions: [],
    label: "Failed",
    failure: "sentinel",
    retries: ["sentinel"],
    matches: [{ requires: { unsafe: "sentinel" } }],
  };
  expect(JSON.stringify(mergeJobs([], [job as unknown as Job]))).not.toContain(
    "sentinel",
  );
});

test("Named device anchors require the same indexed event in the authorized round", () => {
  const row = { sid: "s", mapId: "m", round: 1, index: 2, eventId: "e" };
  expect(validReference(row, [row], 3)).toBe(true);
  for (const delta of [
    { sid: "x" },
    { mapId: "x" },
    { round: 2 },
    { index: 1 },
    { eventId: "x" },
    { index: undefined },
  ])
    expect(validReference({ ...row, ...delta }, [row], 3)).toBe(false);
  expect(validReference(row, undefined, 3)).toBe(false);
  expect(validReference(row, [row], 2)).toBe(false);
  expect(validReference({ ...row, eventId: undefined }, undefined, 3)).toBe(
    true,
  );
});
