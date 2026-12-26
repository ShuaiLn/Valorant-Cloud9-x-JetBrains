import { expect, test } from "vitest";
import { authorized } from "./state/session";
import {
  fragment,
  needsWorkspace,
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

import {
  receipt,
  rememberConsent,
  consentMatches,
  forgetConsent,
} from "./state/consent";
import { vi } from "vitest";

test("consent is scoped to the session, identity, license, cutoff and purpose", async () => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key),
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  });
  try {
    const grant = {
      namespace: "test-owner",
      revision: "license",
      audience: "evaluation",
      cutoff: 500,
    };
    const original = await receipt("test-session", grant);
    rememberConsent(original);
    expect(consentMatches(await receipt("test-session", grant))).toBe(true);
    expect(consentMatches(await receipt("other-session", grant))).toBe(false);
    for (const change of [
      { namespace: "other" },
      { revision: "new" },
      { audience: "project" },
      { cutoff: 499 },
    ])
      expect(
        consentMatches(await receipt("test-session", { ...grant, ...change })),
      ).toBe(false);
    expect([...values.values()]).toEqual([
      expect.stringMatching(/^[a-f0-9]{64}$/),
    ]);
    forgetConsent();
    expect(consentMatches(original)).toBe(false);
    vi.stubGlobal("localStorage", undefined);
    expect(consentMatches(original)).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});

test("canonical and legacy workspace fragments require committed membership", () => {
  for (const path of paths) {
    const guarded = ["Analysis", "Coach Briefing"].includes(
      destinations[path][0],
    );
    expect(needsWorkspace(resolveFragment("#" + fragment(path)))).toBe(guarded);
    expect(needsWorkspace(resolveFragment("#" + path))).toBe(guarded);
  }
});
