import { expect, type Page } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";
import {
  paths,
  fragment,
  needsWorkspace,
} from "../src/echocore/navigation/routes";

const base = "https://127.0.0.1:5173";
type Snap = (tag: string) => Promise<void>;
function monitor() {
  const w = window as any;
  const log = (w.guard = {
    legacy: false,
    states: [] as string[],
    calls: [] as string[],
    moments: [] as any[],
    events: [] as any[],
    history: [] as string[],
    dialogs: 0,
  });
  const trace = () => {
    const state = document.querySelector(
      ".ec-analysis,.ec-score,.ec-replay,.ec-paper",
    )
      ? "analysis"
      : document.querySelector(".ec-target.opponent")
        ? "selection"
        : document.querySelector('[aria-label="Team Selection"]')
          ? "pending"
          : document.querySelector(".ec.entrance")
            ? "entry"
            : "";
    if (state && state !== log.states.at(-1)) log.states.push(state);
    if (
      /Device access ended|The private selection was cleared|Authorization expired|Review access/.test(
        document.body?.textContent ?? "",
      )
    )
      log.legacy = true;
    log.dialogs = Math.max(
      log.dialogs,
      document.querySelectorAll("dialog[open]").length,
    );
  };
  new MutationObserver(trace).observe(document, {
    subtree: true,
    childList: true,
    characterData: true,
  });
  const replace = history.replaceState.bind(history);
  history.replaceState = (state, title, path) => {
    replace(state, title, path);
    log.history.push(location.hash);
  };
  window.Worker = class extends Worker {
    constructor(url: string | URL, opts?: WorkerOptions) {
      super(url, opts);
      this.addEventListener("message", ({ data }) => {
        const batch = data.data;
        if (batch?.head && Array.isArray(batch.rounds)) log.events = [];
        for (const r of Array.isArray(batch?.rounds) ? batch.rounds : [])
          for (const f of Array.isArray(r?.facts) ? r.facts : []) {
            if (f.event && ["opening", "retake", "spike"].includes(f.family)) {
              for (const m of [
                f.event,
                ...(f.family === "retake" ? (f.related ?? []) : []),
              ]) {
                if (m?.tick != null)
                  log.events.push({
                    round: m.round,
                    index: m.index,
                    tick: m.tick,
                    session: m.session,
                  });
              }
            }
          }
        if (data.error) log.calls.push("failure:" + data.error);
      });
      const send = this.postMessage.bind(this);
      this.postMessage = (m, ...opts: any[]) => {
        log.calls.push(m.cmd);
        if (m.cmd === "moment") log.moments.push(m.value);
        send(m, opts[0]);
      };
    }
  };
}
async function home(page: Page) {
  await expect(page).toHaveURL(/#selection$/);
  await expect(page.locator(".ec-target.opponent")).toBeVisible();
  await expect(page.locator(".ec-grid-progress")).toHaveCount(0);
  const trace = await page.evaluate(() => (window as any).guard);
  expect(trace.states.at(-1)).toBe("selection");
  expect(trace.states).not.toContain("analysis");
  expect(
    trace.calls.filter((c: string) =>
      ["findings", "open", "moment", "observations"].includes(c),
    ),
  ).toEqual([]);
  expect(trace.legacy).toBe(false);
  expect(trace.dialogs).toBe(0);
  return trace;
}
export async function verifyRoutes(page: Page, capture: Snap) {
  const context = page.context();
  await context.addInitScript(monitor);
  const trace: any[] = [];
  const stats = await deviceJourney(context, page, base, 1);
  const replay = page.locator(".ec-replay");
  await replay
    .getByRole("button", { name: /^Chronological events/ })
    .first()
    .press("Enter");
  await page
    .getByRole("listbox", { name: "Chronological events" })
    .getByRole("option")
    .nth(2)
    .click();
  await expect(replay).toHaveAttribute("data-index", "1");
  await page.route("**/auth/session", async (route) => {
    await new Promise((r) => setTimeout(r, 270));
    await route.continue();
  });
  const reload = async (origin: string) => {
    await page.reload();
    trace.push({ origin, ...(await home(page)) });
    expect(stats.events).toBe(1);
    expect(stats.violations + stats.exceptions).toBe(0);
  };
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.type());
    await d.accept();
  });
  await reload("paused");
  await capture("first-home");
  const go = async (hash: string) => {
    await page.evaluate((h) => (location.hash = h), hash);
    await expect(page).toHaveURL(new RegExp("#" + hash + "$"));
  };
  await checkMenu(page, capture);
  for (const path of paths.filter(needsWorkspace)) {
    const hash = fragment(path);
    await page.evaluate((h) => (location.hash = h), hash);
    await expect(page).toHaveURL(/#selection$/);
    await expect(
      page.locator(".ec-analysis,.ec-score,dialog[open]"),
    ).toHaveCount(0);
    const child = await context.newPage();
    await child.goto("/#" + hash);
    trace.push({ origin: "new " + hash, ...(await home(child)) });
    await child.close();
  }
  await go("settings/data");
  await page.evaluate(() => (location.hash = "analysis/replay"));
  await home(page);
  await page.goBack();
  await expect(page).toHaveURL(/#settings\/data$/);
  await page.goForward();
  await home(page);
  await reload("selection");
  for (const origin of [
    "overview",
    "team",
    "agents",
    "utility-analysis",
    "operator-profiler",
    "economy",
    "briefing",
    "settings/data",
  ]) {
    const warm = await deviceJourney(context, page, base, 1, false, {
      warm: true,
    });
    expect(warm.events).toBe(0);
    expect(await warm.paired()).toBe(true);
    if (origin.includes("/") || origin === "briefing") {
      await go(origin);
      await expect(
        page.locator(origin === "briefing" ? ".ec-paper" : ".device-line"),
      ).toBeVisible();
    } else {
      const tabs = page.locator(".ec-local [role=tab]");
      const index = [
        "overview",
        "team",
        "agents",
        "utility-analysis",
        "operator-profiler",
        "economy",
      ].indexOf(origin);
      await tabs.nth(index).click();
      await expect(tabs.nth(index)).toHaveAttribute("aria-selected", "true");
    }
    if (origin === "briefing") {
      const annotate = page.getByLabel("Annotate finding").first();
      await annotate.click();
      await page.locator(".ec-paper textarea").first().fill("Local draft");
    }
    await reload(origin);
    expect(dialogs).toEqual([]);
    expect(warm.events + warm.exceptions + warm.violations).toBe(0);
  }
  await page.route(
    "**/auth/session",
    (route) => route.fulfill({ status: 401, json: {} }),
    { times: 1 },
  );
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.getByLabel("Access code")).toBeVisible();
  await expect(page.locator(".ec-score,.ec-replay,.ec-target")).toHaveCount(0);
  await expect(page.getByText(/sign in again/i)).toBeVisible();
  await capture("session-ended");
  return trace;
}

export async function verifyMoments(page: Page, capture: Snap) {
  await page.addInitScript(monitor);
  const stats = await deviceJourney(page.context(), page, base, 3);
  const replay = page.locator(".ec-replay"),
    intel = page.locator(".ec-intel"),
    tabs = intel.getByRole("tab");
  const findings = page.locator(
    ".ec-findings[aria-label]:visible .ec-finding-link",
  );
  const dialog = page.getByRole("dialog");
  const trace: any[] = [];
  const jump = async (tag: string, origin: string, finding = false) => {
    const before = await page.evaluate(
      () => (window as any).guard.moments.length,
    );
    const direct = tag === "Match Overview";
    const operator = tag === "Operator Profiler";
    const utility = tag === "Utility Analysis";
    const action = utility
      ? intel.locator(".uc-evidence button")
      : operator
        ? intel.locator(".op-breakdown header button")
        : direct
          ? intel.locator(".ec-branches button").first()
          : finding
            ? dialog.getByText("View Replay", { exact: true })
            : intel
                .locator(".ec-chosen button")
                .filter({ hasText: "View Replay" })
                .first();
    const index =
      utility || operator
        ? Number(await action.getAttribute("data-index")) + 1
        : direct
          ? await page.evaluate(() => {
              const events = (window as any).guard.events.filter(
                (m: any) => m.tick != null,
              );
              return (
                events.sort(
                  (a: any, b: any) =>
                    a.round - b.round ||
                    a.session - b.session ||
                    Number(BigInt(a.tick) - BigInt(b.tick)) ||
                    a.index - b.index,
                )[0].index + 1
              );
            })
          : Number(
              (
                await (
                  finding ? dialog : intel.locator(".ec-chosen").first()
                ).innerText()
              ).match(/Event (\d+)/)?.[1],
            );
    expect(index).toBeGreaterThan(0);
    await action.press("Enter");
    await expect(page).toHaveURL(/#analysis\/replay$/);
    const moment = await page.evaluate(() =>
      (window as any).guard.moments.at(-1),
    );
    expect(
      await page.evaluate(() => (window as any).guard.moments.length),
    ).toBe(before + 1);
    expect(moment.index).toBe(index - 1);
    expect(stats.ids).toContain(moment.sid);
    expect(moment.mapId && moment.eventId && moment.round > 0).toBeTruthy();
    await expect(replay).toHaveAttribute("data-index", String(moment.index));
    expect(await stats.paired()).toBe(true);
    trace.push({ tag, moment });
    const back = page.getByRole("button", { name: /^Return to / }).first();
    await expect(back).toBeVisible();
    await back.press("Enter");
    if (origin !== "analysis/replay")
      await expect(page).toHaveURL(new RegExp("#" + origin + "$"));
    if (finding) {
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(findings.first()).toBeFocused();
      await expect
        .poll(() => page.evaluate(() => !!history.state?.finding))
        .toBe(false);
    } else await expect(action).toBeFocused();
  };
  await expect(findings.first()).toBeVisible();
  for (const [tag, hash] of [
    ["Findings", "analysis/findings"],
    ["Evidence", "analysis/replay"],
    ["Coach Briefing", "briefing"],
  ]) {
    await page.evaluate((h) => (location.hash = h), hash);
    await expect(page).toHaveURL(new RegExp("#" + hash + "$"));
    await expect(page.locator("h1")).toHaveText(
      hash === "briefing"
        ? "Coach Briefing"
        : tag === "Evidence"
          ? "Interactive Replay"
          : "Key Tactical Findings",
    );
    await findings.first().press("Enter");
    await expect(dialog.getByText("Finding Detail")).toBeVisible();
    if (tag === "Evidence")
      await dialog.locator(".ec-examples button:enabled").last().click();
    await jump(tag, hash, true);
  }
  await page.evaluate(() => (location.hash = "analysis/overview"));
  await expect(tabs).toHaveCount(6);
  const labels = [
    "Match Overview",
    "Team Intelligence",
    "Agent Composition",
    "Utility Analysis",
    "Operator Profiler",
    "Economy Analysis",
  ];
  await expect(tabs).toHaveText(labels);
  for (const [name, i] of [
    ["Round history", 0],
    ["Sequence detail", 3],
    ["Operator record", 4],
  ] as const) {
    await tabs.nth(i).click();
    await expect(
      intel.locator(i === 4 ? ".op-card" : ".ec-kicker"),
    ).toBeVisible();
    const mark = intel
      .getByRole("region", { name, exact: true })
      .locator("button[title]")
      .first();
    if (i === 4) {
      const spike = intel.getByRole("button", {
        name: "Spike Intelligence",
        exact: true,
      });
      await expect(spike).toHaveAttribute("aria-pressed", "false");
      const current = await page
        .locator(".ec-match-open")
        .getAttribute("aria-label");
      await spike.click();
      await expect(spike).toHaveAttribute("aria-pressed", "true");
      await expect(tabs).toHaveText(labels);
      await tabs.nth(1).click();
      await tabs.nth(4).click();
      await expect(spike).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".ec-match-open")).toHaveAttribute(
        "aria-label",
        current!,
      );
      await capture("spike");
      await spike.click();
      await expect(intel.locator(".op-breakdown header button")).toBeEnabled();
    }
    if (i === 3) {
      await expect(
        intel.locator(".ec-chosen,.ec-density,[aria-label='Cast history']"),
      ).toHaveCount(0);
      await intel.locator(".uc-chart button").last().press("Enter");
      await expect(intel.locator(".uc-chart button").last()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await intel.locator(".uc-node").first().press("Enter");
    }
    await jump(labels[i], "analysis/overview");
    if (i === 3) {
      await expect(intel.locator(".uc-node[aria-pressed=true]")).toHaveCount(1);
      await expect(intel.locator(".uc-chart button").last()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await intel.getByRole("link", { name: "Video & Highlights" }).click();
      await expect(page).toHaveURL(/#analysis\/vod$/);
      await page.goBack();
    }
    await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
  }
  expect(stats.exceptions + stats.violations).toBe(0);
  return trace;
}

export async function verifyMixed(page: Page, capture: Snap) {
  await page.addInitScript(monitor);
  const stats = await deviceJourney(page.context(), page, base, 1, true);
  const tabs = page.locator(".ec-local [role=tab]");
  const team = tabs.nth(1);
  await team.click();
  await expect(page.locator(".ec-intel .ec-kicker")).toBeVisible();
  await capture("device-team");
  const reads = stats.events;
  await page.locator(".ec-switch-team").click();
  const list = page.locator(".ec-score-list");
  if (await list.isVisible())
    await list.locator("button:enabled").first().click();
  await expect(page.locator(".ec-replay")).toHaveCount(0);
  await expect(tabs).toHaveCount(6);
  await expect(team).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".ec-module")).toHaveAttribute(
    "data-state",
    "unavailable",
  );
  await expect(page.locator(".ec-intel .ec-kicker")).toHaveCount(0);
  await team.scrollIntoViewIfNeeded();
  await capture("VR-17");
  for (let i = 0; i < 6; i++) {
    await tabs.nth(i).click();
    await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".ec-module")).toHaveAttribute(
      "data-state",
      "unavailable",
    );
  }
  await team.click();
  await page.locator(".ec-switch-team").click();
  if (await list.isVisible())
    await list.locator("button:enabled").first().click();
  await expect(page.locator(".ec-replay")).toBeVisible();
  await expect(team).toHaveAttribute("aria-selected", "true");
  expect(stats.events).toBe(reads);
  expect(stats.exceptions + stats.violations).toBe(0);
  return { reads, after: stats.events };
}

async function checkMenu(page: Page, capture: Snap) {
  await page.locator(".outline-open").click();
  const menu = page.getByRole("navigation", { name: "Workspaces" });
  await expect(menu.getByRole("link")).toHaveText([
    "Selection",
    "Analysis",
    "Coach Briefing",
  ]);
  await expect(menu.getByRole("button")).toHaveCount(0);
  await capture("VR-01");
  for (const name of ["Analysis", "Coach Briefing", "Selection"]) {
    if (!(await menu.isVisible())) await page.locator(".outline-open").click();
    await menu.getByRole("link", { name, exact: true }).click();
    await expect(menu).toHaveCount(0);
    await home(page);
  }
}
export async function verifyMenu(page: Page, capture: Snap) {
  await page.addInitScript(monitor);
  await deviceJourney(page.context(), page, base, 1);
  const menu = page.getByRole("navigation", { name: "Workspaces" });
  for (const [name, hash] of [
    ["Coach Briefing", "briefing"],
    ["Analysis", "analysis/replay"],
    ["Selection", "selection"],
  ]) {
    await page.locator(".outline-open").click();
    await menu.getByRole("link", { name, exact: true }).press("Enter");
    await expect(page).toHaveURL(new RegExp("#" + hash + "$"));
    await expect(menu).toHaveCount(0);
  }
  await page.reload();
  await home(page);
  await checkMenu(page, capture);
}

export async function verifyFilter(page: Page, capture: Snap) {
  const stats = await deviceJourney(page.context(), page, base, 3);
  const reads = stats.events;
  const replay = page.locator(".ec-replay");
  const header = page.locator(".ec-match-open");
  const current = await header.getAttribute("aria-label");
  const intel = page.locator(".ec-intel");
  const chooser = intel.getByRole("button", { name: /^Historical map/ });
  const load = page.getByRole("button", { name: "Load selected Replay" });
  const other = async () => {
    await intel.getByRole("tab").nth(1).click();
    await chooser.click();
    const choices = page.getByRole("dialog").getByRole("option");
    const count = await choices.count();
    await page.keyboard.press("Escape");
    for (let i = 0; i < count; i++) {
      await chooser.click();
      await choices.nth(i).click();
      await expect(intel.locator(".ec-kicker")).toBeVisible();
      if (await load.isVisible()) break;
    }
    await expect(load).toBeVisible();
    await expect(replay).toHaveCount(0);
    await expect(header).not.toHaveAttribute("aria-label", current!);
    expect(stats.events).toBe(reads);
  };
  await replay
    .getByRole("button", { name: /^Chronological events/ })
    .first()
    .press("Enter");
  await page
    .getByRole("listbox", { name: "Chronological events" })
    .getByRole("option")
    .nth(2)
    .click();
  await expect(replay).toHaveAttribute("data-index", "1");
  const origin = page
    .locator(".ec-findings[aria-label]:visible .ec-finding-link")
    .first();
  await origin.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Open Analysis").click();
  await other();
  await intel.getByText("Return to finding").click();
  await dialog.getByRole("button", { name: "Return", exact: true }).click();
  await expect(origin).toBeFocused();
  await expect(header).toHaveAttribute("aria-label", current!);
  await expect(replay).toHaveAttribute("data-index", "1");
  await other();
  const chosen = await header.getAttribute("aria-label");
  await load.scrollIntoViewIfNeeded();
  await capture("filtered");
  await load.press("Enter");
  await expect(replay).toBeVisible();
  await expect(header).toHaveAttribute("aria-label", chosen!);
  expect(await stats.paired()).toBe(true);
  expect(stats.events).toBeLessThanOrEqual(reads + 1);
  expect(stats.exceptions + stats.violations).toBe(0);
  return { reads, after: stats.events };
}

// A failed ranking and unavailable art must not remove unranked observations.
export async function verifyOperator(page: Page, capture: Snap) {
  await page.addInitScript(monitor);
  await page.addInitScript(() => {
    const w = window as any;
    w.suppressRank = true;
    window.Worker = class extends Worker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        const send = this.postMessage.bind(this);
        this.postMessage = (m, ...args: any[]) => {
          if (w.suppressRank && m.cmd === "findings" && !m.value?.analysis) {
            queueMicrotask(() =>
              this.dispatchEvent(
                new MessageEvent("message", {
                  data: { id: m.id, stamp: m.stamp, error: "timeout" },
                }),
              ),
            );
            return;
          }
          send(m, args[0]);
        };
      }
    };
  });
  const stats = await deviceJourney(page.context(), page, base, 1);
  const intel = page.locator(".ec-intel"),
    tabs = intel.getByRole("tab"),
    card = intel.locator(".op-card"),
    tiles = card.locator(".op-tiles button"),
    metrics = card.locator(".op-metrics strong");
  await page.evaluate(() => (location.hash = "analysis/overview"));
  await tabs.nth(4).click();
  await expect(card).toBeVisible();
  await expect(card.locator(".op-chooser button")).toHaveCount(5);
  await expect(card.getByText("Retry Findings")).toBeVisible();
  const reads = stats.events;
  const actions = async () =>
    page.evaluate(
      () =>
        (window as any).guard.calls.filter((v: string) => v === "observations")
          .length,
    );
  const before = await actions();
  const change = async (label: string, n: number) => {
    await intel.locator('button[aria-label^="' + label + ' ·"]').click();
    await page.getByRole("dialog").getByRole("option").nth(n).click();
  };
  const all = await tiles.count();
  await change("Side", 1);
  expect(await tiles.count()).toBeLessThan(all);
  const sections = card.locator(".oa-title");
  await expect(card.locator("[data-section]")).toHaveCount(0);
  for (const avatar of await card.locator(".op-chooser button").all()) {
    await avatar.evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await avatar.focus();
    expect(
      await avatar.evaluate((e) => {
        const rect = e.getBoundingClientRect();
        const top = Math.max(
          ...[".ec-score", ".ec-local"].map(
            (s) =>
              document.querySelector(s)?.getBoundingClientRect().bottom ?? 0,
          ),
        );
        return (
          rect.top >= top &&
          e.contains(
            document.elementFromPoint(
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
            ),
          )
        );
      }),
    ).toBe(true);
  }
  await sections.filter({ hasText: "Historical Comparison" }).click();
  await change("Analysis Scope", 2);
  await expect(card.getByText("Retry Historical Comparison")).toBeVisible();
  await card.getByText("Operator Rounds", { exact: true }).click();
  const prior = await metrics.allTextContents();
  await tiles.first().press("Enter");
  expect(await metrics.allTextContents()).toEqual(prior);
  await change("Side", 0);
  await tiles.last().press("Enter");
  await card.locator(".op-breakdown summary").click();
  await card.getByText("Retry portraits").click();
  expect(await actions()).toBe(before);
  await page.evaluate(() => ((window as any).suppressRank = false));
  await card.getByText("Retry Findings").click();
  await expect(
    page.locator(".ec-findings[aria-label] .ec-finding-link").first(),
  ).toBeVisible();
  await expect(card.getByText("Retry Findings")).toHaveCount(0);
  await card.getByText("Retry Historical Comparison").click();
  await expect(card.locator(".oa-table").first()).toBeVisible();
  await expect(card.locator(".op-breakdown details")).toHaveAttribute(
    "open",
    "",
  );
  await expect(tiles.last()).toHaveAttribute("aria-pressed", "true");
  await expect(card.locator(".switch button").last()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const watch = card.locator(".op-breakdown header button");
  await watch.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await watch.focus();
  const read = () =>
    page.evaluate(() => [
      scrollY,
      document.querySelector(".op-rail")?.scrollLeft,
    ]);
  const position = await read();
  const idx = await watch.getAttribute("data-index");
  await watch.press("Enter");
  await expect(page.locator(".ec-replay")).toHaveAttribute("data-index", idx!);
  await page
    .getByRole("button", { name: /^Return to / })
    .first()
    .press("Enter");
  await expect(watch).toBeFocused();
  await expect.poll(read).toEqual(position);
  await expect(card.locator(".op-breakdown details")).toHaveAttribute(
    "open",
    "",
  );
  await expect(
    card.getByRole("button", { name: /Analysis Scope/ }),
  ).toContainText("Historical");
  await expect(tiles.last()).toHaveAttribute("aria-pressed", "true");
  await expect(card.locator(".switch button").last()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const clearance = await intel.evaluate((node) => {
    const score = document.querySelector(".ec-score")!.getBoundingClientRect();
    const mask = getComputedStyle(node, "::before");
    return {
      covered: parseFloat(mask.height) >= score.bottom,
      fixed: mask.position === "fixed",
      opaque: mask.backgroundColor !== "rgba(0, 0, 0, 0)",
    };
  });
  expect(clearance).toEqual({ covered: true, fixed: true, opaque: true });
  await capture("operator-return");
  await tabs.nth(5).click();
  await expect(intel.locator(".ec-kicker")).toBeVisible();
  await expect(intel.locator(".op-card")).toHaveCount(0);
  expect(stats.events).toBe(reads);
  expect(stats.violations + stats.exceptions).toBe(0);
  return { all, before, reads, position, index: Number(idx) };
}
