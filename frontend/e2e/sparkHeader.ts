import { expect, type Page } from "@playwright/test";

// Controlled, offline AT-HEADER scenario. Dates, players, ticks, other maps and
// coverage below are synthetic. The two Lotus pairings are the S28/S29 oracle.
const source = "GRID Starter";
const teams = ["NRG", "Cloud9", "Sentinels"].map((name) => ({
  id: name,
  name,
  source,
  count: 1,
}));
const series = [
  {
    id: "first",
    date: "2026-01-02",
    names: ["NRG", "Sentinels"],
    scores: [
      [13, 9],
      [7, 13],
      [13, 4],
      [13, 8],
    ],
    maps: ["Corrode", "Icebox", "Lotus", "Ascent"],
  },
  {
    id: "second",
    date: "2026-01-01",
    names: ["Cloud9", "NRG"],
    scores: [[10, 13]],
    maps: ["Lotus"],
  },
].map(({ maps, scores, ...s }) => ({
  ...s,
  source,
  version: "controlled",
  start: s.date + "T12:00:00Z",
  participants: s.names,
  event: "Controlled comparison",
  eligibility: "Available",
  coverage: {
    features: {
      results: "Available",
      positions: "Available",
      players: "Available",
    },
    processing: "Complete",
    sourceAvailability: "Available",
  },
  games: maps.map((name) => name.toLowerCase()),
  maps: maps.map((name, i) => ({
    id: name.toLowerCase(),
    name,
    participantIds: s.names,
    names: s.names,
    scores: scores[i],
    patch: "10.00",
  })),
}));

const players = (row: (typeof series)[number]) =>
  Array.from({ length: 10 }, (_, n) => {
    const team = row.names[Math.floor(n / 5)];
    return {
      team,
      teamId: team,
      id: row.id + n,
      name: team + "-" + ((n % 5) + 1),
      agent: "Sage",
    };
  });

export async function verifyHeader(
  page: Page,
  capture: (name: string) => Promise<void>,
) {
  let release!: () => void;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  let competing = false,
    incomplete = true,
    loading = false;
  const trace: string[] = [];
  const members = series[0].maps.map((map) => ({
    team: "NRG",
    module: "Results",
    order: 0,
    series: "first",
    start: series[0].start,
    map,
  }));
  await page.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1"
      ? route.fallback()
      : route.abort(),
  );
  await page.route("**/api/v1/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.slice("/api/v1".length);
    const params = url.searchParams;
    const send = (json: unknown) => route.fulfill({ json });
    const body = req.postDataJSON();
    if (path === "/device/access") return send({ enabled: false });
    if (path === "/auth/session")
      return send({
        authenticated: true,
        local: false,
        binding: "a".repeat(64),
        expires: Math.floor(Date.now() / 1000) + 1800,
        idle: 1800,
        role: "participant",
        purpose: "summary",
      });
    if (path === "/jobs/updates")
      return send({
        jobs: [],
        notifications: [],
        since: "1",
        unread: 0,
        more: false,
      });
    if (path === "/selection/directory" || path === "/scopes/teams")
      return send({
        teams,
        features: ["results", "positions"],
        presets: { Results: ["results"] },
      });
    if (path === "/scouting/matches")
      return send({
        matches: series.filter((s) => s.names[0] === body.team),
        players: [],
        nextCursor: null,
      });
    if (path === "/selection/preview" || path === "/scopes/resolve") {
      const groups = Object.fromEntries(
        body.teams.map((name: string) => {
          const row = series.find((s) => s.names[0] === name)!;
          const group = {
            selected: [
              path.endsWith("preview")
                ? { id: row.id, date: row.date, maps: row.games, missing: {} }
                : {
                    ...row,
                    maps: row.id === "first" ? row.maps.slice(0, 2) : row.maps,
                  },
            ],
            available: 1,
            requested: 1,
            unresolved: 0,
            summary: "1",
            reason: "Selected",
            unverified: 0,
            exclusions: [],
            nextCandidates: [],
            limits: {},
            used: {},
            canExpand: false,
          };
          return [
            name,
            path.endsWith("preview")
              ? { Results: group }
              : { modules: { Results: group }, currentVerified: true },
          ];
        }),
      );
      if (path.endsWith("preview"))
        return send({ revision: "controlled", samples: groups });
      return send({ id: body.search_id, request: body, teams: groups });
    }
    if (path.endsWith("/members")) {
      const cursor = params.get("cursor");
      if (!cursor)
        return send({
          members: members.slice(0, 3),
          revision: "controlled",
          nextCursor: "next",
        });
      if (incomplete) {
        incomplete = false;
        return route.fulfill({ status: 503 });
      }
      return send({
        members: members.slice(2),
        revision: "controlled",
        nextCursor: null,
      });
    }
    if (path.endsWith("/quality")) {
      const row = series.find((s) => s.id === params.get("matchId"))!;
      return send({
        scopeId: path.split("/")[2],
        matchId: row.id,
        team: params.get("team"),
        module: params.get("module"),
        date: row.date,
        state: "Complete",
        sourceVersions: [source, row.version],
        maps: row.maps.map((m) => ({
          mapId: m.id,
          name: m.name,
          patch: m.patch,
          rounds: [1],
        })),
      });
    }
    if (path.endsWith("/replay/windows")) {
      const row = series.find((s) => s.id === path.split("/")[2])!;
      const mapId = params.get("mapId");
      const roster = players(row);
      trace.push([row.id, params.get("team"), mapId].join("/"));
      if (competing && row.id === "first" && mapId === "lotus") {
        loading = true;
        await wait;
      }
      const total = row.id === "second" ? 4 : 3;
      const events = Array.from({ length: total }, (_, i) => ({
        ordinal: i,
        sequence: i,
        elapsedMs: i * 100,
        clockSeconds: 100 - i / 10,
        precisionNs: 1,
        session: "1",
        order: "Verified",
        type: "position",
        eventId: [row.id, mapId, i].join("-"),
        tickNs: String(1700000000000000000n + 100000000n * BigInt(i)),
        time: "2026-01-01T12:00:0" + i + "Z",
        action: {},
        paused: false,
        objectiveConflict: false,
        lanes: Object.fromEntries(
          roster.map((p, n) => [
            p.id,
            {
              alive: [true, 0, "Exact", 0, 0],
              position: [[n * 100 + i, n * 100], 0, "Exact", 0, 0],
            },
          ]),
        ),
      }));
      return send({
        scopeId: params.get("scopeId"),
        roundId: 1,
        matchId: row.id,
        mapId,
        mask: "controlled",
        bounds: null,
        sourceVersions: [source, row.version],
        total,
        start: 0,
        events,
        nextCursor: null,
        participants: roster,
        hasFacts: true,
        kills: [],
      });
    }
    return route.fulfill({ status: 404 });
  });
  await page.goto("/");
  for (const [role, team] of [
    ["own", "NRG"],
    ["opponent", "Cloud9"],
  ]) {
    await page.locator(".ec-target." + role).click();
    await page.getByLabel("Search teams").fill(team);
    await page.locator(".ec-teamrow").filter({ hasText: team }).first().click();
    const row = page
      .locator(".ec-history-row")
      .filter({ hasText: team })
      .first();
    await row
      .locator(role === "own" ? ":scope > button" : ":scope > div > button")
      .click();
    await expect(
      row.locator(":scope > div > button[aria-pressed=true]"),
    ).toHaveCount(role === "own" ? 4 : 1);
  }
  await expect(
    page
      .locator(".ec-choices > button[aria-pressed=true]")
      .filter({ hasText: "Cloud9" }),
  ).toBeVisible();
  await expect(
    page.locator(".ec-history-row > div > button").first(),
  ).toContainText("Cloud9 10 – 13 NRG");
  await capture("VR-28");
  await page
    .getByRole("button", { name: "Start Analysis", exact: true })
    .click();
  const picker = page.locator(".ec-match-open"),
    panel = page.locator(".ec-score-list");
  const check = async (map: string, second = false) => {
    const row = series[Number(second)];
    const game = row.maps.find((x) => x.name === map)!;
    await expect(picker).toHaveAttribute(
      "aria-label",
      "Active historical match and map · " +
        row.names.join(" vs ") +
        " · " +
        game.scores.join(" – ") +
        " · " +
        map,
    );
    await expect(picker).toHaveAttribute("aria-description", row.date);
    const roster = page.locator(".ec-lanes [data-participant]");
    await expect(roster).toHaveCount(10);
    for (const [i, p] of players(row).entries())
      await expect(roster.nth(i)).toContainText(p.name);
    expect(
      await picker.evaluate((el) => {
        const box = (selector: string) =>
          el.querySelector(selector)!.getBoundingClientRect();
        const score = box("b"),
          left = box(".ec-score-row > span:first-child .ec-emblem"),
          right = box(".ec-score-row > span:nth-child(2) .ec-emblem");
        const mid = (r: DOMRect) => (r.left + r.right) / 2;
        const row = el.getBoundingClientRect(),
          button = document
            .querySelector(".ec-switch-team")!
            .getBoundingClientRect();
        return (
          left.right <= score.left &&
          right.left >= score.right &&
          Math.abs(left.top - right.top) <= 1 &&
          Math.abs(mid(score) - innerWidth / 2) <= 1 &&
          Math.abs(mid(box("small")) - mid(score)) <= 1 &&
          row.right <= button.left &&
          row.left >= 0 &&
          button.right <= innerWidth + 1
        );
      }),
    ).toBe(true);
  };
  await check("Lotus", true);
  expect(trace[0]).toEqual("second/Cloud9/lotus");
  await page
    .getByRole("button", { name: "Switch to NRG sample" })
    .press("Enter");
  await expect(panel).toContainText("3 of 4 games");
  await panel.getByRole("button", { name: "Retry missing map 1" }).click();
  await expect(panel.locator("button")).toHaveCount(4);
  await panel.getByRole("button", { name: /^Corrode/ }).click();
  await check("Corrode");
  await capture("VR-16");
  await picker.click();
  await panel.locator("button").nth(1).hover();
  await expect(panel.locator("[aria-current=true]")).toContainText("Corrode");
  await capture("VR-26");
  for (const map of ["Icebox", "Corrode", "Icebox", "Lotus", "Corrode"]) {
    await expect(panel.locator("button")).toHaveText(
      series[0].maps.map((m) => new RegExp("^" + m.name)),
    );
    await panel.getByRole("button", { name: new RegExp("^" + map) }).click();
    await check(map);
    await picker.click();
    await expect(panel.locator("[aria-current=true]")).toContainText(map);
  }
  await capture("VR-27");
  competing = true;
  await panel.getByRole("button", { name: /^Lotus/ }).click();
  await expect.poll(() => loading).toBe(true);
  await page
    .getByRole("button", { name: "Switch to Cloud9 sample" })
    .press("Enter");
  await panel.getByRole("button", { name: /^Lotus/ }).click();
  await check("Lotus", true);
  release();
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await check("Lotus", true);
  await expect(page.locator(".ec-lanes")).not.toContainText("Sentinels");
  await page.locator(".ec-replay").press("End");
  await expect(page.locator(".ec-replay")).toHaveAttribute("data-index", "3");
  await expect(page.locator(".ec-inspector")).toHaveAttribute(
    "data-index",
    "3",
  );
  expect(trace.slice(-2)).toEqual(["first/NRG/lotus", "second/Cloud9/lotus"]);
  await capture("VR-29");
  console.log("AT-HEADER controlled request identities", trace);
}
