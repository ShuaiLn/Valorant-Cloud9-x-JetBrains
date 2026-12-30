import { expect, it } from "vitest";
import {
  fixture,
  input,
  make,
  oracle,
  lineup,
} from "../../../e2e/operatorSample";
import { operatorProfile, totals } from "./Operator";
import { weaponRecord } from "./weapons";
import { analyze, pages, unpack } from "./model";
import type { Input } from "../findings/merge";
function project(rows: Input[], sid = "A", mapId = "M") {
  const a = analyze(rows, [], { team: "T", sid, mapId, operator: true }, true);
  const blocks = pages(a);
  expect(
    blocks.every(
      (b) =>
        JSON.stringify(b).length < 524288 &&
        b.rounds.reduce((s, r) => s + r.weaponEvents.length, 0) <= 100,
    ),
  ).toBe(true);
  return unpack(JSON.parse(JSON.stringify(blocks)));
}
for (const [i, expected] of oracle.entries())
  it("OP" + String(i + 1).padStart(2, "0") + " ordered and restored", () => {
    const rows = fixture(i + 1, weaponRecord);
    for (const list of [
      rows,
      [...rows].reverse(),
      [...rows, ...structuredClone(rows)],
      JSON.parse(JSON.stringify(rows)),
    ]) {
      const a = project(list);
      const all = totals(a.rounds, "p0");
      const tuple = [6, 0, 3, 7, 1, 5].map((k) => all[k].value);
      expect(tuple).toEqual(expected);
      expect(all[2].value).toBe(i === 8 ? null : 0);
      const { included } = operatorProfile(a, "p0", undefined, {
        restricted: true,
      });
      expect(included.length).toBe(expected[0] ?? 0);
      expect(totals(included, "p0").map((v) => v.value)).toEqual(
        all.map((v) => (included.length ? v.value : null)),
      );
      const events = a.rounds.flatMap((r) =>
        r.weaponEvents.filter((e) => e.player === "p0"),
      );
      expect(events.filter((e) => e.kind === "Held")).toHaveLength(
        expected[0] ?? 0,
      );
      expect(events.filter((e) => e.kind === "Purchase")).toHaveLength(
        i === 2 ? 1 : 0,
      );
      if (i === 4)
        expect(events.find((e) => e.kind === "Pickup")?.recovered).toBe(true);
      if (i === 9)
        expect(events.map((e) => e.kind)).toEqual(["Held", "Kill", "Damage"]);
      if (i === 10)
        expect(
          events.filter((e) => e.kind === "Equipped").map((e) => e.weapon),
        ).toEqual(["Ghost", "Vandal", "Operator"]);
      if (i === 12 || i === 13)
        expect(a.rounds[1].records?.[0].retained).toBe(
          i === 12 ? true : undefined,
        );
      if (i === 14) expect(all[4].value).toBeNull();
      if (i === 15)
        expect(project(list, "B", "N").rounds[0].records?.[0]).toMatchObject({
          held: true,
          kills: 1,
          op: 1,
          first: true,
        });
    }
  });
it("uses game roster order and side-bound totals even with duplicate or reordered deliveries", () => {
  const rows = lineup(weaponRecord);
  for (const a of [
    project(rows),
    project([...rows].reverse()),
    project([...rows, ...rows].sort((a, b) => (a.round % 7) - (b.round % 7))),
  ]) {
    const p = operatorProfile(a);
    expect(p.players.map((p) => p.count)).toEqual([2, 4, 4, 0, 0]);
    expect(p.person.id).toBe("p1");
    expect(operatorProfile(a, "p3").holders.length).toBe(0);
    expect(
      operatorProfile(a, "p4").rows.every((r) => r.records?.[4].held === null),
    ).toBe(true);
    expect(operatorProfile(a, "p1", "Attack").holders.length).toBe(0);
    expect(operatorProfile(a, "p1", "Defense").holders.length).toBe(4);
  }
  const a = project(lineup(weaponRecord, true, 4));
  expect(operatorProfile(a).current.round).toBe(8);
  expect(
    operatorProfile(a, "p1", undefined, { round: 1, restricted: true }).current
      .round,
  ).toBe(1);
  expect(operatorProfile(a).players.length).toBe(4);
  expect(operatorProfile({ ...a, roster: [] }).person).toBeUndefined();
});
it("rejects conflicts, wrong sources and non-exact custody, keeps ability KDA and assists", () => {
  const x = input(8),
    events = x.frames.map((f) => f.event);
  events[1].lanes.p0.possession = ["Operator", 1, "Nearby"];
  events[2].action.actor = "p1";
  events[3].action = { actor: "p0", target: "p5", ability: "Shock bolt" };
  events[0].role = "Assist";
  events[0].action = { actor: "p0", target: "p6" };
  const r = make(x, weaponRecord);
  expect(r.weapon?.records[0]).toMatchObject({
    held: null,
    damage: 0,
    kills: 1,
    other: 0,
    op: 0,
    assists: 1,
  });
  expect(r.weapon?.records[1].damage).toBe(150);
  events[3].mapId = "foreign";
  expect(make(x, weaponRecord).weapon?.records[0].kills).toBeNull();
  const y = input(10);
  y.frames[3] = structuredClone(y.frames[2]);
  y.frames[3].event.action.item = "Ghost";
  expect(make(y, weaponRecord).weapon?.records[0].op).toBeNull();
  expect(() => project([r, make(x, weaponRecord)])).toThrow("stale");
  const z = input(11);
  z.ledger.observedPatch = "wrong";
  expect(make(z, weaponRecord).weapon?.records[0]).toMatchObject({
    kills: 3,
    op: null,
    other: null,
    held: null,
  });
});
it("reassembles dense paginated events bijectively", () => {
  const r = fixture(1, weaponRecord)[0];
  r.weapon!.events = Array.from({ length: 240 }, (_, i) => ({
    ...r.weapon!.events[0],
    index: i,
    eventId: "m" + i,
  }));
  expect(project([r]).rounds[0].weaponEvents).toEqual(r.weapon!.events);
});
it("preserves classification through interrupted batches and random redelivery", () => {
  const rows = oracle.flatMap((_, j) =>
    fixture(j + 1, weaponRecord).map((r) => ({ ...r, sid: r.sid + j })),
  );
  const sorted = [...rows].sort(
    (a, b) => a.sid.localeCompare(b.sid) || a.round - b.round,
  );
  let seed = 304;
  const shuffled = rows.slice();
  for (let k = shuffled.length - 1; k > 0; k--) {
    seed = (seed * 16807) % 2147483647;
    const i = seed % (k + 1);
    [shuffled[i], shuffled[k]] = [shuffled[k], shuffled[i]];
  }
  for (const size of [1, 3, 5]) {
    for (const list of [sorted, sorted.slice().reverse(), shuffled]) {
      let checkpoint: Input[] = [];
      for (let j = 0; j < list.length; j += size) {
        const batch = list.slice(j, j + size);
        checkpoint = JSON.parse(
          JSON.stringify([...checkpoint, ...batch, ...batch]),
        );
      }
      for (const [i, t] of oracle.entries()) {
        const a = project(checkpoint, "A" + i);
        const values = totals(a.rounds, "p0");
        expect([6, 0, 3, 7, 1, 5].map((k) => values[k].value)).toEqual(t);
        expect(
          operatorProfile(a, "p0", undefined, { restricted: true }).included
            .length,
        ).toBe(t[0] ?? 0);
      }
    }
  }
});
it("keeps a weapon name separate from a tracked instance", () => {
  const x = input(5);
  x.ledger.moves[1].instance = "unrelated";
  const r = make(x, weaponRecord);
  expect(r.weapon?.events.some((e) => e.recovered)).toBe(false);
  expect(r.weapon?.records[0].held).toBe(true);
  const y = input(12);
  y.frames[1].event.break = "Observation gap";
  expect(make(y, weaponRecord).weapon?.records[0]).toMatchObject({
    kills: 1,
    op: 0,
    held: null,
  });
});
it("counts repeated lives, excludes cross-team damage and fences unresolved versions", () => {
  const x = input(1);
  const hit = x.frames[2];
  for (let i = 0; i < 4; i++) {
    const f = structuredClone(hit);
    f.event.eventId = "bonus" + i;
    x.frames.splice(3, 0, f);
  }
  const r = make(x, weaponRecord);
  expect(r.weapon?.records[0]).toMatchObject({ kills: 7, op: 5, held: true });
  expect(project([{ ...r, patch: "" }]).rounds[0].records?.[0]).toMatchObject({
    kills: 7,
    op: null,
    held: null,
  });
  const d = input(6);
  d.frames[2].event.action.actor = "p5";
  d.frames[3].event.action.target = "p1";
  expect(make(d, weaponRecord).weapon?.records[0].damage).toBe(0);
  const a = input(11);
  a.frames[2].event.action.ability = "Unknown source";
  expect(make(a, weaponRecord).weapon?.records[0].op).toBeNull();
});
