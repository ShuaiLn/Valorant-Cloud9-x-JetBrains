import { afterEach, expect, test, vi } from "vitest";
import { openMember, resolveMember } from "./evidence";
import type { Scope } from "../selection/state";

const ref = {
  id: "vct-1",
  version: "frozen",
  source: "VCT Reference",
  names: ["North", "South"],
  date: "2026-09-21",
  evidence: "/api/v1/evidence/vct-1",
};
const owner = { team: "North", module: "Results" };
const scopeId = "10000000-0000-4000-8000-000000000001";
function snapshot(id = scopeId, maps = ["m1", "m2"]) {
  const member = { ...ref, maps: maps.map((id) => ({ id, name: "Lotus" })) };
  return {
    id,
    request: { teams: ["North"], modules: ["Results"] },
    teams: { North: { modules: { Results: { selected: [member] } } } },
  } as unknown as Scope;
}
const signal = new AbortController().signal;
afterEach(() => vi.unstubAllGlobals());
test("series references are bound to dated source, sample, team and allowlisted handle", () => {
  const scope = snapshot();
  expect(resolveMember(scope, ref, owner).row.date).toBe(ref.date);
  for (const change of [
    { date: "2026-09-22" },
    { version: "stale" },
    { source: "other" },
    { names: ref.names.slice().reverse() },
    { id: "other" },
    { evidence: "https://invalid.example" },
    { id: "..", evidence: "/api/v1/evidence/.." },
  ]) {
    expect(() => resolveMember(scope, { ...ref, ...change }, owner)).toThrow(
      "409",
    );
  }
  for (const change of [{ team: "South" }, { module: "Rounds" }])
    expect(() => resolveMember(scope, ref, { ...owner, ...change })).toThrow(
      "409",
    );
  const selected = scope.teams.North.modules.Results.selected;
  selected.push(selected[0]);
  expect(() => resolveMember(scope, ref, owner)).toThrow("409");
});
test("scope restoration never navigates to metadata and fails closed on denied, replaced and reordered members", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const scope = snapshot();
  await expect(
    openMember(scope, { ...ref, evidence: "/unauthorized" }, signal),
  ).rejects.toThrow("409");
  expect(fetch).not.toHaveBeenCalled();
  for (const changed of [
    snapshot("other"),
    snapshot(scopeId, ["m2", "m1"]),
    snapshot(scopeId, ["m1"]),
  ]) {
    fetch.mockResolvedValueOnce(Response.json(changed));
    await expect(openMember(scope, ref, signal)).rejects.toThrow("409");
  }
  fetch.mockResolvedValueOnce(new Response(null, { status: 403 }));
  await expect(openMember(scope, ref, signal)).rejects.toThrow("403");
  fetch.mockResolvedValueOnce(Response.json(scope));
  expect((await openMember(scope, ref, signal)).row.id).toBe(ref.id);
  expect(fetch).toHaveBeenCalledTimes(5);
  for (const [path, options] of fetch.mock.calls) {
    expect(path).toBe("/api/v1/scopes/" + scope.id);
    expect(options).toMatchObject({
      cache: "no-store",
      method: "GET",
      credentials: "same-origin",
    });
  }
});
