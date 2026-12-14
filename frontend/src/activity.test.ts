import { test, expect } from "vitest";
import { delay, type Job } from "./Activity";
test("adaptive polling and idle stop", () => {
  const active = {
    actions: ["cancel"],
    created: new Date(0).toISOString(),
    state: "PROCESSING",
  } as Job;
  expect(delay([active], false, 0)).toBe(5000);
  expect(delay([active], false, 120000)).toBe(15000);
  expect(delay([active], true)).toBe(60000);
  expect(delay([], false)).toBe(0);
  expect(delay([{ ...active, actions: [] }], true)).toBe(0);
  expect(delay([{ ...active, state: "PAUSED_BUDGET" }], false)).toBe(0);
});
