import { test, expect } from "vitest";
import {
  cases,
  expected,
  event,
  frames,
  observed,
  cards,
} from "../../../e2e/utilitySample";
import { baseline, proposal, horizons, percentage, outcome } from "./followup";
import { associations, type AssociationQuery } from "./associations";
import { Capacity, hard, pack, unpack } from "../findings/capacity";
import { analyze } from "./model";
import type { Input } from "../findings/merge";

const rows = cases.map((_, i) => observed(frames(i), i + 1));
const query: AssociationQuery = { method: baseline, window: 3, team: "T" };
const ok = () => {};
function client(m = new Capacity()) {
  const api = associations(m);
  return (
    input: Input[] = rows,
    q = query,
    key = "scope",
    ensure = ok,
    offset = 0,
    snapshot?: string,
  ) =>
    api.read(input, key, true, q, offset, snapshot, ensure, (x) => ({
      result: x,
    }));
}
test("A–K and encrypted-reader compatible roundtrip, distinct membership and exact links", async () => {
  const m = new Capacity();
  const restored = await unpack<Input[]>(await pack(rows, m), m);
  for (const input of [
    rows,
    restored,
    [...rows, ...rows].reverse(),
    rows.slice(4).concat(rows.slice(0, 4)),
  ]) {
    for (const method of [baseline, proposal] as const) {
      const read = client();
      for (const [i, window] of horizons.entries()) {
        const p = await read(input, { ...query, method, window });
        expect(p.items.map((x) => x.classification)).toEqual(
          expected.map((x, j) => (method === proposal && j === 5 ? "S" : x[i])),
        );
        expect([p.successes, p.eligible, p.rate]).toEqual(
          (method === baseline
            ? [
                [3, 9, "33.3%"],
                [5, 8, "62.5%"],
                [7, 8, "87.5%"],
              ]
            : [
                [4, 10, "40.0%"],
                [6, 9, "66.7%"],
                [8, 9, "88.9%"],
              ])[i],
        );
        expect(p.items[5].links[0]).toMatchObject({
          eventId: "kill",
          killer: "p1",
          victim: "v",
          item: "Rifle",
        });
        expect(p.items[6].reason).toBe("Natural end");
      }
    }
  }
});
test("strict nanosecond endpoints and trustworthy closure", () => {
  for (const window of horizons) {
    const at = window * 1e9;
    for (const delta of [-1, 0, 1]) {
      const cast = observed([
        event("cast", 0),
        event("kill", at + delta),
        event("marker", 11e9),
      ]).casts[0];
      for (const method of [baseline, proposal] as const)
        expect(outcome(cast.proof!, window, method).result).toBe(delta <= 0);
    }
    const last = observed([event("cast", 0), event("kill", at)]).casts[0];
    expect(outcome(last.proof!, window, baseline).result).toBeNull();
  }
  for (const fault of [
    { paused: true },
    { break: "Observation gap" },
    { order: "Conflicting" },
    { session: 2 },
    { segment: 1 },
    { tickNs: "1" },
  ]) {
    const c = observed([
      event("cast", 0),
      event("marker", 11e9, "marker", fault),
    ]).casts[0];
    expect(c.windows).toEqual([null, null, null]);
  }
  for (const kill of [
    event("kill", 0),
    event("kill", 1, ""),
    event("kill", 1, "k", { action: { actor: "p0", target: "?" } }),
  ]) {
    const c = observed([event("cast", 0), kill, event("end", 11e9)]).casts[0];
    expect(outcome(c.proof!, 10, proposal).result).toBeNull();
  }
  const other = event("kill", 1, "k", { action: { actor: "v", target: "p1" } });
  expect(
    observed([event("cast", 0), other, event("end", 11e9)]).casts[0].windows,
  ).toEqual([false, false, false]);
});
test("resolved source order, unresolved tie, unknown ability, location and scope", () => {
  const entry = event("round-ended-freezetime", -1),
    plant = event("plant", 0, "plant", {
      action: { objective: "Planted" },
      sequence: 2,
    });
  const c = (sequence: number) =>
    event("cast", 0, "a", { sequence, action: { actor: "p0" } });
  for (const [events, phase] of [
    [[entry, c(1), plant], "Pre-plant"],
    [[entry, plant, c(3)], "Post-plant"],
    [[entry, c(2), plant], "Unknown"],
  ] as const) {
    const r = observed([...events, event("kill", 1), event("end", 11e9)]);
    expect(r.casts[0]).toMatchObject({
      phase,
      ability: "Unknown",
      windows: [true, true, true],
    });
    expect(
      analyze([r], [], { ability: "Unknown" }, true).rounds[0].casts,
    ).toHaveLength(0);
  }
  const input = cards();
  const totals = (q: Parameters<typeof analyze>[2]) =>
    analyze(input, [], q, true).rounds.flatMap((r) => r.casts);
  expect(totals({})).toHaveLength(384);
  expect(
    totals({ side: "Defense", player: "p0", ability: "Flash" }),
  ).toHaveLength(60);
  expect(totals({ ability: "Smoke" })).toHaveLength(144);
});
test("pool compatible memberships before half-even rounding and retain overlapping edges", async () => {
  const cast = event("cast", 0),
    kill = event("kill", 2e9);
  const r = observed([
    cast,
    cast,
    event("cast", 1e9, "c2"),
    kill,
    kill,
    event("kill", 3e9, "k2"),
    event("end", 11e9),
  ]);
  const read = client();
  const p = await read([r, r]);
  expect(p.successes).toBe(2);
  expect(p.items.map((x) => x.links.length)).toEqual([2, 2]);
  const input = Array.from({ length: 12 }, (_, i) =>
    observed(frames(i === 1 || i === 11 ? 2 : 0), i + 1, i < 2 ? "A" : "B"),
  );
  expect(await read(input)).toMatchObject({
    successes: 10,
    eligible: 12,
    rate: "83.3%",
  });
  expect(await read([rows[3]])).toMatchObject({
    rate: "—",
    eligible: 0,
    unknown: 1,
  });
  expect([percentage(1, 16), percentage(3, 16), percentage(0, 5)]).toEqual([
    "6.2%",
    "18.8%",
    "0.0%",
  ]);
});
test("M01–M09 independent cold comparisons, incompatible registry, source, mask and link quarantine", async () => {
  const meter = new Capacity(),
    read = client(meter);
  const original = await read(),
    peak = meter.peak;
  expect(await read()).toEqual(original);
  expect(meter.peak).toBe(peak);
  await read(rows, { ...query, method: proposal });
  expect(await read()).toEqual(await client()());
  for (const method of ["utility.followup · 1.0-proposed", undefined])
    await expect(
      read(rows, { ...query, method } as AssociationQuery),
    ).rejects.toThrow("invalid");
  const changed = structuredClone(rows);
  changed[0].casts[0].proof![2] = "Gap";
  changed[0].casts[0].proof![1] = changed[0].casts[0].proof![0];
  const precision = structuredClone(rows);
  precision[0].contribution!.marks![0].precisionNs = 1000;
  for (const [r, q, key] of [
    [rows, query, "other source"],
    [rows, { ...query, mapId: "other" }, "scope"],
    [rows.slice(1), query, "scope"],
    [rows, { ...query, window: 10 }, "scope"],
    [precision, query, "scope"],
    [changed, query, "scope"],
  ] as [Input[], AssociationQuery, string][]) {
    const result = await read(r, q, key);
    expect(result.snapshot).not.toEqual(original.snapshot);
    expect(result).toEqual(await client()(r, q, key));
  }
  const missing = structuredClone(rows);
  missing[0].contribution!.marks = [];
  await expect(read(missing)).rejects.toThrow("evidence");
  expect(await read()).toEqual(original);
});
test("M10–M13 stale cursors, expiry, corruption, interrupted prefix, restart and swap pressure", async () => {
  const m = new Capacity(),
    read = client(m);
  const old = await read();
  const many = Array.from({ length: 121 }, (_, i) => ({
    ...rows[0],
    round: i + 1,
  }));
  const fail = (why: string) => () => {
    throw Error(why);
  };
  await expect(read(rows, query, "other", ok, 1, old.snapshot)).rejects.toThrow(
    "cancelled",
  );
  await expect(read(rows, query, "scope", fail("expired"))).rejects.toThrow(
    "expired",
  );
  expect(m.total).toBe(0);
  const corrupted = await pack(many, m);
  corrupted[corrupted.length - 2] ^= 1;
  await expect(unpack(corrupted, m)).rejects.toThrow();
  await read();
  const committed = m.total;
  await expect(
    read(many, query, "scope", () => {
      if (m.total > committed) throw Error("cancelled");
    }),
  ).rejects.toThrow("cancelled");
  expect(m.total).toBeGreaterThan(committed);
  const restored = await client()(many);
  expect(await read(many)).toEqual(restored);
  const next = await read(
    many,
    query,
    "scope",
    ok,
    restored.next!,
    restored.snapshot,
  );
  expect(next.items).toHaveLength(50);
  expect(
    (await read(many, query, "scope", ok, next.next!, restored.snapshot)).items,
  ).toHaveLength(21);
  await read();
  m.set("pressure", hard - m.total);
  await expect(read(many)).rejects.toThrow("storage");
  expect(await read()).toEqual(old);
  m.set("pressure", 0);
  expect(await read(many)).toEqual(restored);
});

test("a prior victory invalidates the anchor, later feed reversal preserves only a confirmed earlier proposal link", () => {
  const past = observed([
    event("team-won-round", -1),
    event("cast", 0),
    event("kill", 1),
    event("end", 11e9),
  ]);
  const interrupted = observed([
    event("cast", 0),
    event("kill", 1),
    event("marker", 2, "stop", { order: "Conflicting" }),
  ]);
  for (const w of horizons) {
    expect(outcome(past.casts[0].proof!, w, proposal).result).toBeNull();
    expect(outcome(interrupted.casts[0].proof!, w, baseline).result).toBeNull();
    expect(outcome(interrupted.casts[0].proof!, w, proposal).result).toBe(true);
  }
});

test("Q preserves independent series, map and round membership for reordered 1, 3 and 5 round submissions", async () => {
  const canonical = await client()();
  const order = [6, 3, 4, 8, 9, 1, 0, 2, 7, 10, 5];
  for (const width of [1, 3, 5]) {
    const input: Input[] = [];
    for (let j = 0; j < order.length; j += width) {
      const group = order.slice(j, j + width).map((k) => rows[k]);
      input.push(...group, ...group);
    }
    const result = await client()(input);
    expect(result.items).toEqual(canonical.items);
    expect(result.snapshot).toBe(canonical.snapshot);
  }
  const other = [
    { ...rows[0], sid: "B" },
    { ...rows[0], mapId: "other" },
    { ...rows[0], round: 12 },
  ];
  const scoped = await client()([...other, rows[3]], {
    ...query,
    sid: "A",
    mapId: "M",
  });
  expect(scoped.items.map((c) => [c.round, c.classification])).toEqual([
    [4, "U"],
    [12, "S"],
  ]);
  const masked = await client()(rows, { ...query, phase: "Post-plant" });
  expect(masked).toMatchObject({
    eligible: 0,
    unknown: 0,
    items: [],
    rate: "—",
  });
});
