import { test, expect } from "vitest";
import { observations, shiftInterval } from "./phase7";
import type { TeamRound } from "./observed";
test("one observation per team-round, same player on another roster and incomplete rounds remain separate", () => {
  const r = {
    team: "A",
    name: "Blue",
    sid: "1",
    mapId: "m",
    round: 1,
    lineup: "a",
    date: "2026-10-01",
    side: "attack",
    people: [{ name: "P", kills: 2, clutch: null }],
    casts: [],
    advantage: false,
    clean: true,
  } as unknown as TeamRound;
  const v = observations([
    r,
    r,
    {
      ...r,
      team: "B",
      name: "Red",
      lineup: "b",
      clean: false,
      people: [{ ...r.people[0], clutch: true }],
    },
  ]);
  expect(v.hits.map((h) => h.points)).toEqual([4, 2]);
  expect(v.groups).toBe(2);
  expect(v.history.map((h) => h.advantages).sort()).toEqual([0, 1]);
});

function sequence() {
  return {
    team: "A",
    sid: "one",
    mapId: "m",
    map: "Practice",
    patch: "1",
    side: "attack",
    date: "2026-10-12",
    round: 3,
    clean: true,
    people: [
      { id: "1", name: "A" },
      { id: "2", name: "B" },
    ],
    casts: [500, 1500, 2300].map((ms, index) => ({
      ms,
      index,
      player: index === 1 ? "2" : "1",
      ability: "Test",
      phase: "Pre-plant",
      segment: 0,
    })),
  } as unknown as TeamRound;
}

test("device rehearsals keep observed clocks separate from hypothetical edits", () => {
  const r = sequence(),
    before = JSON.stringify(r);
  const v = observations([r, r]);
  expect(v.teamRounds).toBe(1);
  expect(v.eligibleWindows).toBe(1);
  const item = v.windows[0];
  expect(item.steps.map((x) => x.ms)).toEqual([0, 1000, 1800]);
  expect(item.steps[1]).toMatchObject({ player: "B", index: 1 });
  expect(shiftInterval(item.steps, 1, -250)).toEqual([0, 750, 1550]);
  expect(shiftInterval(item.steps, 2, 250)).toEqual([0, 1000, 2050]);
  expect(shiftInterval(item.steps, 1, -1000)).toBeNull();
  expect(shiftInterval(item.steps, 2, 18201)).toBeNull();
  expect(shiftInterval(item.steps, 2, 18200)).toEqual([0, 1000, 20000]);
  expect(shiftInterval(item.steps, 0, 0)).toBeNull();
  expect(shiftInterval(item.steps, 1, NaN)).toBeNull();
  expect(JSON.stringify(r)).toBe(before);
});

test("no order claims across gaps, unknown clocks, ties, phase changes or same-player casts", () => {
  for (const patch of [
    { ms: null },
    { ms: 500 },
    { phase: "Post-plant" },
    { segment: 1 },
    { ability: "Unknown" },
    { player: "1" },
    { index: 0 },
  ]) {
    const r = sequence();
    Object.assign(r.casts[1], patch);
    expect(observations([r]).windows).toHaveLength(0);
  }
  expect(observations([{ ...sequence(), clean: false }]).windows).toHaveLength(
    0,
  );
  const batch = observations(
    Array.from({ length: 45 }, (_, i) => ({ ...sequence(), round: i + 1 })),
  );
  expect(batch.windows.length).toBe(20);
  expect(batch.eligibleWindows).toBe(45);
  expect(batch.windows[0].round).toBe(45);
});
