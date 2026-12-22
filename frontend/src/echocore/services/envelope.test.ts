import { expect, test } from "vitest";
import { boundedReply, prefixLength, wireBytes } from "./envelope";

test("the UTF-8 limit includes the stamp and cursor, down to the last byte", () => {
  const cursor = (n: number) => (n === 2 ? null : "map-" + (9 + n));
  const wrap = (events: string[], n = events.length) => ({
    stamp: { generation: 2, scopeRevision: "scope" },
    data: { events, nextCursor: cursor(n) },
  });
  const measure = (rows: string[]) =>
    prefixLength(rows, (n) => wrap([], n), cursor);
  const first = "á".repeat(120);
  const last = "a".repeat(524288 - wireBytes(wrap([first, ""])));
  const exact = wrap([first, last]);
  expect(wireBytes(exact)).toBe(524288);
  expect(boundedReply(exact)).toBe(exact);
  expect(measure([first, last])).toBe(2);
  expect(() => boundedReply(wrap([first, last + "x"]))).toThrow("storage");
  expect(measure([first, last + "x"])).toBe(1);
  expect(measure([last + "x"])).toBe(1);
  expect(() => measure(["x".repeat(524288)])).toThrow("storage");
  expect(measure(Array(101).fill("a"))).toBe(100);
});
