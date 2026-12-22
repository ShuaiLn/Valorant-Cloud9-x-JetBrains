import { test, expect } from "vitest";
import { bookmark, empty, move, refresh, remove, purge } from "./draft";
function page(n: number, revision = "one") {
  return {
    final: true,
    revision,
    next: null,
    rows: Array.from({ length: n }, (_, i) => ({
      id: "item" + i,
      sentence: "Observation " + i,
      score: 100 - i,
    })),
  };
}
test.each([0, 1, 2, 3, 4, 5, 10, 100])(
  "first final ranking with %i eligible",
  (n) => {
    const data = page(n);
    const d = empty("scope");
    expect(refresh(d, { ...data, final: false })).toBe(d);
    const first = refresh(d, data);
    expect(first.items.map((x) => x.row)).toEqual(data.rows.slice(0, 5));
    expect(refresh(first, data)).toBe(first);
  },
);
test("manual evidence, annotations and tombstones survive proposed changes", () => {
  const data = page(10);
  const initial = refresh(empty("scope"), data);
  const d = remove(initial, initial.items[1]);
  const promoted = bookmark(
    bookmark(d, data.rows[2]),
    data.rows[2],
    "Rehearsal",
  );
  expect(promoted.items.map((x) => x.id)).toEqual(d.items.map((x) => x.id));
  const items = move(promoted.items, 3, 0);
  items[0] = { ...items[0], moved: true };
  items[1] = { ...items[1], note: "Review" };
  const before = { ...promoted, items };
  const next = page(10, "two");
  next.rows = [
    data.rows[1],
    ...data.rows.slice(5),
    ...data.rows.slice(0, 1),
    ...data.rows.slice(2, 5),
  ];
  const updated = refresh(before, next);
  expect(updated.items.map((x) => x.id)).toEqual([
    "item4",
    "item0",
    "item2",
    "item5",
  ]);
  expect(before.items[3].id).toBe("item3");
  expect(updated.items[1].note).toBe("Review");
  expect(updated.items[2].hypothesis).toBe("Rehearsal");
  expect(bookmark(updated, data.rows[1]).removed).toEqual([]);
  expect(empty("scope").items).toHaveLength(0);
});

test("expiry and lost evidence discard dependent notes only", () => {
  const d = refresh(empty("one"), page(2));
  d.items[1].note = "Dependent";
  d.items.push(
    { id: "coach", note: "Independent" },
    {
      id: "saved",
      report: { version: "report", section: "priority", expires: 10 },
      note: "Dependent",
    },
  );
  const next = purge(d, 10, new Set(["item0"]));
  expect(next.items.map((x) => x.id)).toEqual(["item0", "coach"]);
  expect(purge(next, 20)).toBe(next);
});
