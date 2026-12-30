import { expect, type Page, type Locator } from "@playwright/test";

// Controlled API fixture. Exercise the shipped router, saved work, views and
// authenticated read path without submitting work or contacting a publisher.
export async function verifyLinks(
  page: Page,
  capture: (name: string) => Promise<void>,
) {
  const sid = "70000000-0000-4000-8000-000000000001";
  const jid = "70000000-0000-4000-8000-000000000002";
  const teams = ["vct:G2", "vct:NRG"];
  const rows = ["21", "20", "19"].map((day, i) => ({
    date: "2026-09-" + day,
    id: "vct-case-" + day,
    version: "fixture-2",
    evidence: "/api/v1/evidence/vct-case-" + day,
    event: "Offline sample",
    names: ["G2", "NRG"],
    source: "VCT Reference",
    eligibility: "Eligible",
    coverage: {
      sourceAvailability: "Available",
      processing: "Complete",
      synchronization: "Available",
      vod: "Available",
      vodIndex: "Unavailable",
      features: { results: "Available", positions: "Missing" },
    },
    maps: [
      {
        id: "map-" + day,
        name: ["Lotus", "Corrode", "Ascent"][i],
        score: "13 – 10",
      },
    ],
  }));
  const scope = {
    id: sid,
    request: {
      teams,
      modules: ["Results"],
      n: 3,
      mode: "Latest Actual",
      shared: false,
      relationship: "independent",
    },
    teams: Object.fromEntries(
      teams.map((t) => [
        t,
        {
          currentVerified: true,
          modules: {
            Results: {
              selected: rows,
              exclusions: [],
              unverified: 0,
              summary: "3 of 3",
              nextCandidates: [],
              limits: {},
              used: {},
              reason: "Complete",
            },
          },
        },
      ]),
    ),
  };
  const job = {
    id: jid,
    created: "2026-10-01T12:00:00Z",
    revision: 2,
    scope_id: sid,
    completed: 1,
    total: 3,
    state: "PARTIALLY_COMPLETED",
    label: "Saved analysis",
    actions: ["retry"],
    matches: [
      {
        ...rows[0],
        state: "COMPLETED",
        step: 1,
        result: { scores: [13, 10] },
        samples: { [teams[0]]: ["Results"] },
      },
    ],
  };
  const overview = {
    id: sid,
    module: "Results",
    teams: teams.map((team, i) => {
      const evidence = rows.map((r) => ({ ...r, result: i ? "Loss" : "Win" }));
      return {
        team,
        evidence,
        meetings: evidence,
        rates: {},
        maps: {},
        players: [],
        loadout: { rounds: 0 },
      };
    }),
  };
  const summary = {
    teams: teams.map((id) => ({
      id,
      name: id.slice(4),
      source: "VCT Reference",
    })),
    features: ["results"],
    presets: { Results: ["results"] },
  };
  let mode: "success" | "stale" | "denied" = "success";
  let inspecting = false;
  let writes = 0,
    external = 0,
    reads = 0;
  const scripts: string[] = [];
  const returns: string[] = [];
  const firstPageCount = page.context().pages().length;
  let popups = 0;
  page.on("popup", () => popups++);
  page.on("pageerror", () => scripts.push("script"));
  await page.route("**/*", async (r) => {
    const req = r.request(),
      url = new URL(req.url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
      external++;
      return r.abort();
    }
    const key = url.pathname.slice(8);
    if (!url.pathname.startsWith("/api/v1/")) return r.fallback();
    if (
      req.resourceType() === "document" ||
      (req.method() !== "GET" &&
        (inspecting ||
          req.method() !== "POST" ||
          (key !== "scouting/matches" &&
            key !== "matches/" + rows[0].id + "/vods/discover")))
    )
      writes++;
    if (key === "scopes/" + sid) {
      reads++;
      if (mode === "denied") return r.fulfill({ status: 403 });
      return r.fulfill({
        json: mode === "stale" ? { ...scope, id: jid } : scope,
      });
    }
    const routes: Record<string, unknown> = {
      "auth/session": {
        authenticated: true,
        role: "participant",
        local: false,
        purpose: "summary",
        binding: "a".repeat(64),
        expires: Math.floor(Date.now() / 1000) + 3600,
        idle: 1800,
      },
      "device/access": { enabled: false },
      "jobs/updates": {
        jobs: [job],
        notifications: [],
        unread: 0,
        since: "1",
        more: false,
      },
      ["jobs/" + jid]: job,
      "selection/directory": summary,
      "scouting/matches": { matches: rows, nextCursor: null },
      "scopes/teams": summary,
      ["analysis/" + sid + "/overview"]: overview,
      "cache/status": {
        shared: { entries: 3, bytes: 4096 },
        local: { summary: { bytes: 2048, capacity: 32768 } },
      },
      "sync/status": { configured: false, states: [] },
      "sources/status": [],
      ["matches/" + rows[0].id + "/vods/discover"]: {
        status: "Available",
        index: "No publisher index",
        videos: [
          { id: "unconfirmed", chapters: [], embed: false },
          { id: "fixture1234", chapters: [], embed: false, verified: true },
        ],
        message: "Recorded broadcast",
      },
    };
    if (key === "analysis/" + sid + "/quality")
      return r.fulfill({
        json: {
          scopeId: sid,
          matchId: rows[0].id,
          maps: [],
          sourceVersions: ["VCT Reference", "fixture-2"],
          sampleSize: 3,
          requested: 3,
          eligible: 3,
          state: "Partial",
          reason: "No positional evidence",
        },
      });
    return key in routes
      ? r.fulfill({ json: routes[key] })
      : r.fulfill({ status: 404 });
  });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Workspace outline" }),
  ).toBeVisible();
  const go = async (hash: string) => {
    await page.evaluate((h) => {
      location.hash = h;
    }, hash);
  };
  await go("settings/jobs");
  await page.getByRole("button", { name: "Restore job selection" }).click();
  await expect(
    page.getByRole("button", { name: "Run Advanced Analysis" }),
  ).toBeEnabled();

  async function exercise(
    button: Locator,
    title: string,
    expected: string,
    tag: string,
  ) {
    await expect(button).toBeVisible();
    await expect(page.locator('a[href^="/api/v1/evidence/"]')).toHaveCount(0);
    inspecting = true;
    const panel = page.getByRole("dialog", { name: title, exact: true });
    const url = page.url();
    for (const kind of ["success", "stale", "denied"] as const) {
      mode = kind;
      for (const key of ["pointer", "Enter"]) {
        const prior = reads;
        await button.scrollIntoViewIfNeeded();
        if (key === "pointer") await button.click();
        else await button.press("Enter");
        await expect(panel).toBeVisible();
        await expect(panel).toContainText(
          kind === "success"
            ? expected
            : kind === "stale"
              ? "This result has changed"
              : "Access unavailable",
        );
        await expect(panel).not.toContainText(
          /\/api\/|vct-case|fixture-2|70000000/,
        );
        expect(reads).toBe(prior + 1);
        expect(page.url()).toBe(url);
        if (kind === "success") {
          await expect(panel).toContainText(rows[0].date);
          if (title === "Direct encounter")
            await expect(panel).toContainText("Opponent · NRG");
          if (title === "Video & Highlights") {
            await expect(panel.getByRole("link")).toHaveCount(1);
            await expect(panel.getByRole("link")).toHaveAttribute(
              "href",
              "https://www.youtube.com/watch?v=fixture1234",
            );
          }
          if (title === "Series evidence") {
            await panel.locator("summary").click();
            await expect(panel).toContainText("13 – 10");
          }
        }
        if (
          key === "pointer" &&
          (kind === "success" || title === "Series evidence")
        )
          await capture("links-" + tag + "-" + kind);
        await page.goBack();
        await expect(panel).toHaveCount(0);
        await expect(button).toBeFocused();
        returns.push([tag, kind, key].join("-"));
        expect(page.url()).toBe(url);
      }
    }
    mode = "success";
    inspecting = false;
  }

  await page.getByRole("button", { name: "Inspect evidence" }).first().click();
  await exercise(
    page.getByRole("button", { name: "Source record" }),
    "Analysis Manager",
    "Retry unfinished work",
    "manager",
  );
  await page.getByRole("button", { name: "Return to saved work" }).click();
  await go("analysis/overview");
  const dashboard = page
    .getByRole("region", { name: "Historical results" })
    .first();
  const players = dashboard
    .locator("details")
    .filter({ hasText: "G2 · Players and series evidence" })
    .first();
  if (!(await players.evaluate((el) => (el as HTMLDetailsElement).open)))
    await players.locator("summary").first().click();
  const links = players.locator(".ec-evidence-link");
  await expect(links).toHaveCount(3);
  await links
    .nth(1)
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await capture("links-series-rows");
  for (let i = 0; i < 3; i++) {
    const link = links.nth(i);
    const gap = await link.evaluate(
      (el) =>
        el.nextElementSibling!.getBoundingClientRect().top -
        el.getBoundingClientRect().bottom,
    );
    expect(gap).toBeGreaterThan(0);
    if (i === 0) await exercise(link, "Series evidence", "G2 · Win", "series");
    else {
      await link.click();
      const panel = page.getByRole("dialog", { name: "Series evidence" });
      await expect(panel).toContainText(rows[i].date);
      await expect(panel).toContainText(rows[i].maps[0].name);
      await panel.getByRole("button", { name: "Back" }).click();
      await expect(link).toBeFocused();
    }
  }
  const meetings = dashboard
    .locator("details")
    .filter({ hasText: "Direct encounters" })
    .first();
  await meetings.locator("summary").first().click();
  await exercise(
    meetings.locator(".ec-evidence-link").first(),
    "Direct encounter",
    "Own team · G2",
    "encounter",
  );
  await go("analysis/vod");
  await expect(
    page.getByRole("heading", { name: "No publisher index" }),
  ).toBeVisible();
  await exercise(
    page.getByRole("button", { name: "Structured match evidence" }),
    "Video & Highlights",
    "No publisher index",
    "video",
  );
  await go("settings/data");
  await exercise(
    page.locator(".ec-coverage .ec-evidence-link").first(),
    "Data coverage",
    "Limitations",
    "coverage",
  );
  await exercise(
    page
      .getByRole("region", { name: "Field coverage" })
      .locator(".ec-evidence-link")
      .first(),
    "Storage",
    "32,768 bytes",
    "storage",
  );
  expect(scripts).toEqual([]);
  expect(popups).toBe(0);
  expect(page.context().pages()).toHaveLength(firstPageCount);
  expect(new Set(returns).size).toBe(36);
  expect({ external, writes }).toEqual({ external: 0, writes: 0 });
  return { returns, reads, popups, external, writes };
}
