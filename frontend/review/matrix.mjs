import { sheets, states } from "./book.ts";
import assert from "node:assert/strict";

export async function extra({
  p,
  size,
  width,
  height,
  touch,
  pass,
  errors,
  records,
  stats,
  snap,
  action,
  select,
}) {
  const show = async (id, state = "ready") => {
    await p.evaluate(
      (pair) =>
        window.dispatchEvent(new CustomEvent("drawing", { detail: pair })),
      [id, state],
    );
    await p
      .locator("main[data-sheet=" + id + "][data-state=" + state + "]")
      .waitFor({ state: "attached" });
  };
  for (const id of sheets)
    for (const state of states.slice(1)) {
      await show(id, state);
      const bad = await p.evaluate((state) => {
        const e = document.querySelector("main"),
          modal = document.querySelector("dialog");
        const expected = {
          loading: "[aria-busy=true]",
          error: "[role=alert] button",
          interactive: "dialog[open]",
          denied: ".empty button",
          empty: ".empty button",
          partial: ".cue button",
        };
        if (!document.querySelector(expected[state])) return "missing state";
        if (
          state === "denied" &&
          e.querySelector("table,.paper,.stage,.row,.score,input")
        )
          return "stale";
        if (
          modal &&
          (!modal.contains(document.activeElement) ||
            modal.getBoundingClientRect().right > innerWidth + 1 ||
            modal.scrollWidth > modal.clientWidth + 1)
        )
          return "overlay";
        if (document.documentElement.scrollWidth > innerWidth) return "width";
        if (
          /\b(?:Match Room|TODO|TBD|placeholder|undefined|NaN)\b|[\u3400-\u9fff]/i.test(
            document.body.innerText,
          )
        )
          return "language";
        if (
          document.querySelector("[data-flat]") &&
          [...document.querySelectorAll("body *")].some(
            (e) => getComputedStyle(e).backdropFilter !== "none",
          )
        )
          return "glass";
        return null;
      }, state);
      records.push([size, id, state, bad || "PASS"]);
      if (bad) errors.push([size, id, state, bad]);
      if (
        id === "replay" ||
        (id === "event" && state === "interactive") ||
        (id === "briefing" && state === "partial")
      )
        await snap(id + "-" + state);
    }
  await show("briefing");
  const notes = p.locator("textarea");
  await notes.fill("Check the rotation.");
  const link = p.locator(".paper .row").first();
  await action(link);
  await p.locator("main[data-sheet=detail]").waitFor();
  await action(p.locator("[data-return]"));
  await notes.waitFor();
  assert.equal(await notes.inputValue(), "Check the rotation.");
  if (!touch) assert(await link.evaluate((e) => document.activeElement === e));
  await show("replay");
  const range = p.locator("input[type=range]");
  await range.focus();
  await p.keyboard.press("ArrowRight");
  const tick = await range.inputValue();
  await p.locator(".transport button").last().click();
  await snap("expanded");
  await action(p.getByRole("button", { name: "What-If", exact: true }));
  await p.locator("main[data-sheet=edit]").waitFor();
  assert.equal(await range.count(), 0);
  const delay = p.locator("input[type=number]");
  await delay.fill("5");
  if (touch) {
    await p.setViewportSize({ width: height, height: width });
    assert.equal(await delay.inputValue(), "5");
    await p.setViewportSize({ width, height });
  }
  await action(p.locator("[data-action=secondary]"));
  await range.waitFor();
  assert.equal(await range.inputValue(), tick);
  await show("event");
  const opener = p.locator("[data-inspect]");
  await action(opener);
  await p.locator("dialog").waitFor();
  await p.keyboard.press("Escape");
  await p.locator("dialog").waitFor({ state: "detached" });
  if (!touch)
    assert(await opener.evaluate((e) => document.activeElement === e));
  await show("replay", "error");
  await action(p.locator("[role=alert] button"));
  await p.locator("main[data-state=ready]").waitFor();
  const requests = [];
  p.on("request", (r) => requests.push(r.resourceType()));
  const timing = await p.evaluate(async () => {
    const frames = [],
      start = performance.now();
    let prior = start;
    for (let k = 0; k < 24; k++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const time = performance.now();
      frames.push(time - prior);
      prior = time;
      scrollTo(0, k * 11);
    }
    return {
      frames: frames.length,
      p95: frames.sort((a, b) => a - b)[22],
      duration: performance.now() - start,
    };
  });
  const stamp = await range.inputValue();
  const node = await range.elementHandle();
  await select.selectOption("system");
  await p.emulateMedia({ colorScheme: "light" });
  await p.waitForFunction(
    () => document.documentElement.dataset.theme === "light",
  );
  await select.selectOption("dark");
  await p.emulateMedia({ colorScheme: "dark" });
  await p.emulateMedia({ colorScheme: "light" });
  assert.equal(await p.locator("html").getAttribute("data-theme"), "dark");
  assert.equal(await range.inputValue(), stamp);
  assert(await node.evaluate((e) => e.isConnected));
  assert.equal(requests.length, 0);
  const stored = await p.evaluate(() => Object.keys(localStorage));
  assert.deepEqual(stored, ["appearance"]);
  if (pass === "final") {
    assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
    await p.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await show("briefing");
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push([size, "200% text overflow"]);
  }
  stats.push({ size, touch, requests: requests.length, ...timing });
}
