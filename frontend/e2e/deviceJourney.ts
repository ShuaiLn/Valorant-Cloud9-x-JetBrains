import { expect, type BrowserContext, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { csv } from "../src/device-index";
export async function chooseReference(
  page: Page,
  role: "opponent" | "own",
  name: string,
) {
  await page.locator(".ec-target." + role).click();
  await page.getByLabel("Search teams").fill(name);
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: new RegExp("^" + name + "( Shared history| [0-9]|$)"),
    })
    .first()
    .click({ timeout: 8000 });
}
export async function deviceJourney(
  context: BrowserContext,
  page: Page,
  baseURL: string | undefined,
  count: number,
  mixed = false,
  preparation?: {
    before?: () => Promise<void>;
    after?: () => Promise<void>;
    failRaw?: boolean;
    retryDirectory?: boolean;
    warm?: boolean;
    // Reload stress uses the same page, interception and cumulative counters.
    reenter?: boolean;
    exact?: string[];
    own?: string[];
  },
) {
  const pair = count > 1;
  expect(["http://127.0.0.1:5173", "https://127.0.0.1:5173"]).toContain(
    baseURL,
  );
  const home = "D:/ValorantIntelligenceData/";
  const rev = "af2355877299e99b27e247951415e6fb5a40fc82";
  const manifest = JSON.parse(
    readFileSync(home + "manifests/" + rev + ".json", "utf8"),
  );
  const repo = "cloud9esports/stl-hackathon-2026-grid-starter";
  const git = "https://api.github.com/repos/" + repo + "/git/";
  const raw = "https://raw.githubusercontent.com/" + repo + "/" + rev + "/";
  const bySha = new Map(
    Object.keys(manifest).map((path) => [manifest[path].sha, path]),
  );
  let requests = 0,
    blobs = 0,
    outage = preparation?.retryDirectory;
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
  const readRows = (file: string) =>
    csv(readFileSync(home + "metadata/" + manifest[file].sha + ".csv"));
  const rosters = readRows("meta/rosters.csv");
  const exact = preparation?.exact;
  const sid = exact?.[0] ?? group.sid;
  const team = exact
    ? rosters.find(
        (p) =>
          p.series_id === sid &&
          exact.every((id) =>
            rosters.some((r) => r.series_id === id && r.team_id === p.team_id),
          ),
      )?.team_id
    : group.team;
  expect(!!team).toBeTruthy();
  const opponent =
    exact ??
    (pair
      ? [
          ...new Set(
            samples
              .filter((a) => a.team === team && a.patch === group.patch)
              .map((a) => a.sid),
          ),
        ].slice(0, count)
      : [sid]);
  const ids = [...opponent, ...(preparation?.own ?? [])];
  const transfers = new Map<string, number>();
  let events = 0,
    compressedBytes = 0,
    violations = 0,
    exceptions = 0;
  if (!preparation?.reenter) page.on("pageerror", () => exceptions++);
  if (!preparation?.reenter) await context.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.origin === baseURL) {
      const shared =
        mixed &&
        req.method() === "POST" &&
        [
          "/api/v1/scouting/matches",
          "/api/v1/selection/preview",
          "/api/v1/scopes/resolve",
        ].includes(url.pathname);
      const payload = shared ? (req.postData() ?? "") : "";
      if (
        ids.some((id) => url.href.includes(id) || payload.includes(id)) ||
        payload.includes("device:") ||
        url.href.includes("device%3A") ||
        (!shared &&
          req.method() !== "GET" &&
          !["/api/v1/auth/access-code", "/api/v1/auth/logout"].includes(
            url.pathname,
          ))
      ) {
        violations++;
        return route.abort();
      }
      return route.continue();
    }
    const blob = url.href.startsWith(git + "blobs/");
    const tree = url.href === git + "trees/" + rev + "?recursive=1";
    if ((blob || tree || url.href.startsWith(raw)) && req.method() === "GET") {
      requests++;
      if (
        (blob && req.headers().accept !== "application/vnd.github.raw+json") ||
        ["referer", "authorization", "cookie"].some((h) => h in req.headers())
      ) {
        violations++;
        return route.abort();
      }
      const headers = {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      };
      if (tree && requests === 1) {
        await expect(
          page.getByRole("progressbar", { name: "Loading GRID" }),
        ).toBeVisible();
        await expect(page.locator(".ec-target.opponent")).toBeVisible();
      }
      if (tree)
        return route.fulfill({
          headers,
          json: {
            tree: Object.values(manifest),
            sha: rev,
            truncated: false,
          },
        });
      const file = blob
        ? bySha.get(url.href.slice((git + "blobs/").length))
        : url.href.slice(raw.length);
      if (!file || !manifest[file]) {
        violations++;
        return route.abort();
      }
      if (blob) blobs++;
      if (
        (!blob && preparation?.failRaw) ||
        (blob && outage && file === "meta/rosters.csv")
      ) {
        if (blob && blobs >= 4) outage = false;
        return route.fulfill({ status: 503, headers });
      }
      const pin = manifest[file];
      const z = file.endsWith(".zst");
      if (z) {
        if (
          !ids.some((id) => file === "val/events_" + id + "_grid.jsonl.zst")
        ) {
          violations++;
          return route.abort();
        }
        transfers.set(file, (transfers.get(file) ?? 0) + 1);
        compressedBytes += pin.size;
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
  if (!preparation?.reenter) await page.goto("/");
  if (!preparation?.warm) {
    await page.getByLabel("Access code").fill(process.env.EVIDENCE_SESSION!);
    await page.getByLabel("Access code").press("Enter");
  }
  if (!preparation?.warm)
    await page.getByText("Accept terms and load directory").press("Enter");
  if (preparation?.retryDirectory) {
    await expect(page.locator(".grid-notice")).toContainText(
      "GRID data unavailable",
    );
    await page.getByRole("button", { name: "Reload GRID" }).click();
  }
  if (preparation?.failRaw || preparation?.warm) {
    await expect(page.locator(".ec-target.opponent")).toBeVisible();
    await page.evaluate(() => (location.hash = "settings/data"));
    await expect(
      page.getByText(/historical series on this device/),
    ).toBeVisible();
    await page.evaluate(() => (location.hash = "explorer"));
  }
  const games = readRows("meta/games.csv").filter((g) =>
    ids.includes(g.series_id),
  );
  // Independently assemble source order without importing the application presenter.
  const labels = games.map((g) =>
    [
      g.team1_name + " vs " + g.team2_name,
      g.team1_score !== "" && g.team2_score !== ""
        ? Number(g.team1_score) + " – " + Number(g.team2_score)
        : "",
      g.map.slice(0, 1).toUpperCase() + g.map.slice(1),
    ]
      .filter(Boolean)
      .join(" · "),
  );
  const series = readRows("val/series.csv");
  const name = rosters.find(
    (row) => row.team_id === team && row.series_id === sid,
  )!.team_name;
  await page.locator(".ec-target.opponent").waitFor();
  if (mixed) {
    // Select by source even when a device team has the same display name.
    await page.locator(".ec-target.own").click();
    await page.getByLabel("Search teams").fill("VCT Reference");
    await page.getByRole("button", { name: /^LOUD\b/ }).click();
    await page.locator(".ec-history-row > button").first().click();
  }
  for (const role of preparation?.own ? ["own", "opponent"] : ["opponent"]) {
    const selected = role === "own" ? preparation!.own! : opponent;
    const label =
      role === "own"
        ? rosters.find(
            (p) =>
              p.series_id === selected[0] &&
              selected.every((id) =>
                rosters.some(
                  (r) => r.series_id === id && r.team_id === p.team_id,
                ),
              ),
          )!.team_name
        : name;
    await page.locator(".ec-target." + role).click();
    await page.getByLabel("Search teams").fill(label);
    await page
      .locator(".ec-teamrow")
      .filter({ hasText: label, hasNotText: "Shared history" })
      .first()
      .click({ timeout: 15000 });
    await page.locator("#maps").click();
    if (mixed) await expect(page.getByRole("switch")).toBeDisabled();
    for (const id of selected) {
      const date = new Date(
        series.find((row) => row.series_id === id)!.scheduled_start,
      )
        .toISOString()
        .slice(0, 10);
      await page.getByLabel("Search matches").fill(date);
      const row = page.locator(".ec-history-row > button");
      await expect(row).toHaveCount(1);
      await row.click();
    }
    await page.getByRole("button", { name: "Done", exact: true }).click();
  }
  await preparation?.before?.();
  await page.getByText("Start Analysis", { exact: true }).click();
  await preparation?.after?.();
  await expect(page.locator(".ec-replay")).toBeVisible(
    preparation ? { timeout: 120000 } : {},
  );

  return {
    ids,
    transfers,
    get requests() {
      return requests;
    },
    get blobs() {
      return blobs;
    },
    async paired() {
      const label = await page
        .locator(".ec-match-open")
        .getAttribute("aria-label");
      return labels.some(
        (value) => label === "Active historical match and map · " + value,
      );
    },
    get events() {
      return events;
    },
    get compressedBytes() {
      return compressedBytes;
    },
    get violations() {
      return violations;
    },
    get exceptions() {
      return exceptions;
    },
  };
}
