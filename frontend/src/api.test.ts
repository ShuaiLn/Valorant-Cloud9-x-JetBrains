import { test, expect, vi } from "vitest";
import { get } from "./api";
test("only sends requests to the backend", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ status: "ready" })),
  );
  await expect(get("/health")).resolves.toEqual({ status: "ready" });
  expect(fetch).toHaveBeenCalledWith("/api/v1/health", expect.anything());
  await expect(get("https://example.com")).rejects.toThrow();
  await expect(get("/../settings")).rejects.toThrow();
  await expect(get("//example.com")).rejects.toThrow();
  await expect(get("/jobs%2Fupdates")).rejects.toThrow();
  await expect(
    get("/jobs/updates?since=2026-12-12T12%3A34%3A56.123456%2B00%3A00"),
  ).resolves.toEqual({ status: "ready" });
});
