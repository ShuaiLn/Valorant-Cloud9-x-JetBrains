import { expect, type BrowserContext, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
export async function deviceJourney(
  context: BrowserContext,
  page: Page,
  baseURL: string | undefined,
  count: number,
) {
  const pair = count > 1;
  expect(baseURL).toBe("http://127.0.0.1:5173");
  const home = "D:/ValorantIntelligenceData/";
  const rev = "af2355877299e99b27e247951415e6fb5a40fc82";
  const manifest = JSON.parse(
    readFileSync(home + "manifests/" + rev + ".json", "utf8"),
  );
  const samples: { team: string; sid: string; patch: string }[] = JSON.parse(
    readFileSync(home + "benchmarks/scope-sampling.json", "utf8"),
  );
  const group = pair
    ? samples.find(
        (r) =>
          r.patch === "12.04" &&
          new Set(
            samples
              .filter((a) => a.team === r.team && a.patch === r.patch)
              .map((a) => a.sid),
          ).size >= count,
      )!
    : samples[0];
  const { team, sid } = group;
  const ids = pair
    ? [
        ...new Set(
          samples
            .filter((a) => a.team === team && a.patch === group.patch)
            .map((a) => a.sid),
        ),
      ].slice(0, count)
    : [sid];
  let events = 0,
    violations = 0,
    exceptions = 0;
  page.on("pageerror", () => exceptions++);
  await context.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.origin === baseURL) {
      if (
        ids.some((id) => url.href.includes(id)) ||
        url.href.includes("device%3A") ||
        (req.method() !== "GET" && url.pathname !== "/api/v1/auth/access-code")
      ) {
        violations++;
        return route.abort();
      }
      return route.continue();
    }
    if (
      ["https://api.github.com", "https://raw.githubusercontent.com"].includes(
        url.origin,
      ) &&
      url.pathname.includes(rev) &&
      req.method() === "GET"
    ) {
      if (
        ["referer", "authorization", "cookie"].some((h) => h in req.headers())
      ) {
        violations++;
        return route.abort();
      }
      const headers = {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      };
      if (url.hostname === "api.github.com")
        return route.fulfill({
          headers,
          json: {
            tree: Object.values(manifest),
            sha: rev,
            truncated: false,
          },
        });
      const file = url.pathname.split(rev + "/")[1];
      const pin = manifest[file];
      if (!pin) return route.abort();
      const z = file.endsWith(".zst");
      if (z) {
        if (
          !ids.some((id) => file === "val/events_" + id + "_grid.jsonl.zst")
        ) {
          violations++;
          return route.abort();
        }
        events++;
      }
      const path =
        home +
        (z ? "compressed/grid/" : "metadata/") +
        pin.sha +
        (z ? ".zst" : file.endsWith(".csv") ? ".csv" : ".txt");
      return route.fulfill({ headers, path });
    }
    return route.abort();
  });
  await page.goto("/");
  await page.getByLabel("Access code").fill(process.env.EVIDENCE_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.getByText("Accept terms and load directory").press("Enter");
  await page.locator(".ec-target.opponent").click();
  await page.getByLabel("Search teams").fill("device:" + team);
  await page
    .locator('[data-team="device:' + team + '"]')
    .click({ timeout: 15000 });
  await page.locator("#maps").click();
  for (const id of ids) {
    await page.getByLabel("Search matches").fill(String(id));
    await page.locator('[data-series="' + id + '"]').click();
  }
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByText("Start Analysis", { exact: true }).click();
  await expect(page.getByRole("region", { name: "GRID sample" })).toContainText(
    count + " of " + count,
  );

  return {
    ids,
    get events() {
      return events;
    },
    get violations() {
      return violations;
    },
    get exceptions() {
      return exceptions;
    },
  };
}
