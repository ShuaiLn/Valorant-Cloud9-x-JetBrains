import { expect, test } from "vitest";
import { authorized } from "./state/session";
import {
  fragment,
  destinations,
  paths,
  resolveFragment,
  entry,
} from "./navigation/routes";
import { compliant } from "./design-system/content";
import { jobStatus } from "../Activity";
import { bindSession, get } from "../api";

test("Only fully verified purposes enter the corresponding workspace", () => {
  const row = {
    role: "participant",
    purpose: "evaluation",
    authenticated: true,
    binding: "a".repeat(64),
    expires: 500,
    local: true,
    idle: 1800,
  };
  for (const purpose of ["evaluation", "project", "summary"])
    expect(authorized({ ...row, purpose }, 0)).toBe(true);
  for (const role of ["visitor", "judge", "administrator", "participant "])
    expect(authorized({ ...row, role }, 0)).toBe(false);
  for (const invalid of [
    { expires: 0 },
    { binding: "" },
    { purpose: "management" },
    { idle: 0 },
    { authenticated: false },
    { local: 1 },
  ])
    expect(authorized({ ...row, ...invalid }, 0)).toBe(false);
  expect(
    authorized(
      { ...row, role: "administrator", purpose: "management", idle: 900 },
      0,
    ),
  ).toBe(true);
  expect(authorized(row, 500000)).toBe(false);
});
test("Only public, reviewed fragments resolve", () => {
  for (const path of paths) {
    expect(resolveFragment("#" + path)).toBe(path);
    expect(compliant(destinations[path][1])).toBe(true);
  }
  for (const path of [
    "__proto__",
    "constructor",
    "administrator",
    "lab/secret",
    "match/death-analysis/id",
    "%2Fadmin",
    "analysis?token=invalid",
  ])
    expect(resolveFragment("#" + path)).toBe("explorer");
  expect(resolveFragment("#settings/private")).toBe("settings");
  expect(resolveFragment("#analysis")).toBe("analysis");
  expect(resolveFragment("#analysis/replay")).toBe("match/match-replay");
  expect([
    entry(true, 1),
    entry(false, 1),
    entry(false, 2),
    entry(false, 0),
  ]).toEqual([
    "match/match-replay",
    "match/major-events",
    "overview",
    "explorer",
  ]);
  expect(jobStatus("private diagnostic")).toBe("Status unavailable");
  expect(jobStatus("PARTIALLY_COMPLETED")).toBe("Partially completed");
});
test("A late response cannot cross the session boundary even when transport ignores abort", async () => {
  const original = globalThis.fetch;
  try {
    let finish!: (r: Response) => void;
    globalThis.fetch = () =>
      new Promise<Response>((r) => {
        finish = r;
      });
    const result = get("/jobs/updates");
    bindSession();
    finish(Response.json({ jobs: [] }));
    await expect(result).rejects.toThrow();
  } finally {
    globalThis.fetch = original;
  }
});

test("workspace section URLs round trip without legacy page names", () => {
  expect(new Set(paths.map(fragment)).size).toBe(paths.length);
  for (const path of paths) {
    expect(resolveFragment("#" + fragment(path))).toBe(path);
    expect(resolveFragment("#" + path)).toBe(path);
  }
});
