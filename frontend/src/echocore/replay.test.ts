import { victimSeparation } from "./replay/Inspection";
import type { Slice } from "./replay/model";
import { expect, test } from "vitest";
import {
  clusters,
  scale,
  nearest,
  validatePage,
  type Mark,
} from "./replay/index";
import type { Page } from "./replay/model";
import {
  mapped,
  highlights,
  type Video,
  type Chapter,
} from "./replay/publisher";
import { death } from "../deaths";
import { change } from "../spatial";
function event(ms: number, ordinal = 0): Mark {
  return {
    eventId: ms + "-" + ordinal,
    tickNs: String(1700000000000000000n + BigInt(ms) * 1000000n),
    type: "position",
    session: "a",
    ordinal,
    action: {},
    order: "Verified",
    time: String(ms),
    sequence: 1,
    elapsedMs: null,
    paused: false,
  };
}
test("one inverse at a large epoch, ties and zero spans", () => {
  const { ticks } = scale([event(0), event(10), event(10, 1), event(100)]);
  expect(ticks.map((t) => t.fraction)).toEqual([0, 0.1, 0.1, 1]);
  expect(nearest(ticks, 0.1)).toBe(1);
  expect(nearest(ticks, 1.4)).toBe(3);
  expect(nearest(ticks, -0.4)).toBe(0);
  expect(scale([event(2), event(2, 1)]).ordered).toBe(false);
  expect(scale([event(2), event(1), event(3)]).ordered).toBe(false);
});
test("dense rail retains original marks and prioritizes selection over objective and kills", () => {
  const list = Array.from({ length: 1500 }, (_, i) => ({
    ...event(i, i),
    role: i === 3 ? "Spike" : "Elimination",
  }));
  const { ticks } = scale(list);
  for (const width of [304, 960, 1400]) {
    const marks = clusters(ticks, width, 2, 1400);
    expect(
      marks.flatMap((x) => x.items).sort((a, b) => a.index - b.index),
    ).toEqual(ticks);
    expect(marks[0].winner.index).toBe(2);
    expect(marks.find((t) => t.winner.index === 1400)).toBeTruthy();
    expect(
      marks.every(
        (g, i) =>
          !i ||
          (g.winner.fraction - marks[i - 1].winner.fraction) * width >= 44,
      ),
    ).toBe(true);
  }
  expect(clusters(ticks, 304)[0].winner.index).toBe(3);
});
test("phase boundaries survive collisions", () => {
  const data = scale([
    event(0),
    { ...event(10), type: "round-ended-freezetime" },
    { ...event(11), action: { objective: "Planted" } },
    event(100),
  ]);
  expect(data.phases.map((p) => p.start)).toEqual([0, 0.1, 0.11]);
});
test("incompatible scope, mask, incomplete paging and cursor fail closed", () => {
  const binding = { scopeId: "s", mapId: "m", roundId: 1, matchId: "g" };
  const p = {
    ...binding,
    mask: "a",
    total: 2,
    start: 1,
    events: [event(0)],
    nextCursor: null,
  } as unknown as Page;
  expect(validatePage(p, 1, binding, p)).toBe(p);
  for (const patch of [
    { mask: "b" },
    { scopeId: "other" },
    { mapId: "old" },
    { roundId: 2 },
    { start: 0 },
    { total: 3 },
    { events: [] },
    { nextCursor: "stale" },
  ]) {
    expect(() => validatePage({ ...p, ...patch }, 1, binding, p)).toThrow();
  }
});
const people = ["a", "b", "c", "d"].map((id, i) => ({
  id,
  agent: id,
  name: id,
  teamId: i === 0 ? "red" : "blue",
}));
test.each([
  [4999, "Actual trade"],
  [5000, "Actual trade"],
  [5001, "No observed trade"],
] as const)("trade at %i ms", (ms, outcome) => {
  const hit = {
    ...event(0),
    role: "Elimination",
    action: { actor: "a", target: "b" },
    lanes: {},
  };
  const response = {
    ...event(ms),
    role: "Elimination",
    action: { actor: "c", target: "a" },
    lanes: {},
  };
  const middle = { ...event(2500), lanes: {} };
  expect(death([hit, middle, response], 0, people).trade).toBe(outcome);
  expect(
    death([hit, middle, { ...response, break: "gap" }], 0, people).trade,
  ).toBe("Unknown");
  expect(
    death([hit, { ...response, tickNs: hit.tickNs }], 0, people).trade,
  ).toBe("Unknown");
  expect(
    death([hit, { ...middle, type: "team-won-round" }, response], 0, people)
      .trade,
  ).toBe("No observed trade");
});
test("source discontinuities pause advancement", () => {
  const frame = { ...event(0), lanes: {} };
  const next = { ...event(1, 1), lanes: {} };
  expect(change(frame, next)?.stop).toBe(false);
  for (const patch of [
    { session: "b" },
    { paused: true },
    { order: "Conflicting" },
    { break: "Feed" },
    { ordinal: 0 },
    { sequence: 3 },
    { tickNs: event(3001).tickNs },
  ]) {
    expect(change(frame, { ...next, ...patch })?.stop).toBe(true);
  }
});
test("publisher links require exact identity, ordered segments and current revision", () => {
  const { ticks } = scale([event(0), event(10), event(20)]);
  const anchor = (i: number) => ({
    ...ticks[i],
    seriesId: "s",
    mapInstanceId: "m",
    round: 1,
    sourceRevision: "r",
  });
  const chapter = (i: number): Chapter => ({
    map: "Map",
    round: 1,
    seconds: i,
    videoId: "v",
    anchor: anchor(i),
    sourceRevision: "r",
    publisherMs: i * 1000,
    segment: {
      origin: anchor(i - 1),
      startMs: i * 1000,
      endMs: (i + 1) * 1000,
      mappingRevision: "x",
    },
  });
  const v: Video = {
    id: "v",
    number: 1,
    embed: true,
    map: "Map",
    mappingRevision: "x",
    chapters: [chapter(2), chapter(1)],
  };
  const link = (c: Chapter, video = v, events = ticks) =>
    mapped(video, c, events, "s", "m", 1, "r");
  expect(highlights(v, "Round").map((x) => x.seconds)).toEqual([1, 2]);
  expect(highlights(v, "Kill")).toEqual([]);
  expect(link(chapter(1))).toEqual(ticks[1]);
  expect(link(chapter(2))).toEqual(ticks[2]);
  expect(
    link(chapter(1), v, [ticks[0], { ...ticks[1], break: "Pause" }]),
  ).toBeUndefined();
  for (const patch of [
    { segment: null },
    { anchor: null },
    { sourceRevision: "expired" },
    { publisherMs: 2000, seconds: 2 },
    { anchor: { ...anchor(1), ordinal: 5 } },
  ])
    expect(link({ ...chapter(1), ...patch })).toBeUndefined();
  for (const patch of [
    { embed: false },
    { mappingRevision: "new" },
    { id: "other" },
  ])
    expect(link(chapter(1), { ...v, ...patch })).toBeUndefined();
});

test("victim spacing needs two living players observed at the same pre-event tick", () => {
  const lane = (xy: number[]) => ({
    alive: [true, 0, "Exact", 0, 0],
    position: [xy, 0, "Exact", 0, 0],
  });
  const before = {
    event: { ...event(2), lanes: { a: lane([1, 1]), b: lane([4, 5]) } },
    index: 2,
    offsetMs: -20,
  } as unknown as Slice;
  const distance = () => victimSeparation(before, "a", "b");
  expect(distance()).toBe(5);
  expect(victimSeparation(before, "b", "b")).toBeNull();
  expect(victimSeparation(before, "a", "missing")).toBeNull();
  before.event.lanes.b.position![2] = "Reconstructed";
  expect(distance()).toBeNull();
  before.event.lanes.b.position![2] = "Exact";
  before.event.lanes.b.alive![0] = false;
  expect(distance()).toBeNull();
  before.event.lanes.b.alive![0] = true;
  before.offsetMs = 0;
  expect(distance()).toBeNull();
  before.offsetMs = -20;
  before.event.paused = true;
  expect(distance()).toBeNull();
});

test("event choices omit order and clocks while preserving player names", async () => {
  const { describe } = await import("./replay/Rail");
  const t = {
    ...event(999),
    index: 42,
    fraction: 0.2,
    type: "game-setGameClock",
  };
  expect(describe(t, [])).toBe("Game set game clock");
  expect(
    describe(
      { ...t, role: "Elimination", action: { actor: "x", target: "y" } },
      [
        { id: "x", name: "may2" },
        { id: "y", name: "Bravo" },
      ] as Parameters<typeof describe>[1],
    ),
  ).toBe("may2 → Bravo");
});

test("a missing source clock offers a round without guessing the adjacent event", async () => {
  const { replayTarget, replayLabel } = await import("./replay/identity");
  const r = { sid: "s", mapId: "instance", round: 3 };
  const event = { ...r, index: 12, eventId: "id" };
  expect(replayTarget(event)).toEqual(r);
  expect(replayLabel(event)).toMatch(/round only/);
  expect(replayTarget({ ...event, tick: "1234567890123456789" })).toEqual(
    event,
  );
  expect(replayTarget({ ...r, time: "01:00:00" })).toEqual(r);
});
test("bookmark lookup is recording, source, chapter and revision specific", async () => {
  const { recordingKey, resolveBookmark } = await import("./replay/publisher");
  const chapter = {
    round: 2,
    map: "A",
    seconds: 5,
    videoId: "a",
    publisherMs: 5000,
  };
  const v = {
    id: "a",
    number: 1,
    map: "A",
    mappingRevision: "rev",
    chapters: [chapter],
    embed: true,
  };
  const key = recordingKey(v, chapter);
  expect(resolveBookmark([v], key)?.chapter).toEqual(chapter);
  expect(resolveBookmark([v], recordingKey(v))?.chapter).toBeUndefined();
  for (const patch of [
    { id: "b" },
    { map: "B" },
    { mappingRevision: "expired" },
    { chapters: [] },
  ])
    expect(resolveBookmark([{ ...v, ...patch }], key)).toBeUndefined();
  for (const patch of [
    { publisherMs: 100 },
    { seconds: -1 },
    { map: "B" },
    { videoId: "x" },
    { seconds: NaN },
  ])
    expect(
      highlights({ ...v, chapters: [{ ...chapter, ...patch }] }, ""),
    ).toEqual([]);
});
test("manual timestamps use relative integer time, independent of video", async () => {
  const { relativeLabel } = await import("./replay/Rail");
  const { ticks } = scale([event(0), event(59999), event(60555)]);
  expect(ticks.map((t) => relativeLabel(ticks[0], t))).toEqual([
    "0:00",
    "0:59",
    "1:00",
  ]);
});
