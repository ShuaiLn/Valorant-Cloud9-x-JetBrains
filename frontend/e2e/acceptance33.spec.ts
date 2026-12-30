import { test, expect } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";

test("five-series evidence, repeated inspection and coherent map return", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(220000);
  await page.setViewportSize({ width: 1366, height: 768 });
  const started = Date.now();
  const stats = await deviceJourney(context, page, baseURL, 5);
  const links = page
    .locator(".ec-findings[aria-label]:visible")
    .getByRole("link");
  await expect(links).toHaveCount(3, { timeout: 90000 });
  expect(stats.events).toBe(5);
  expect(stats.transfers.size).toBe(5);
  const cold = Date.now() - started;
  const bytes = stats.compressedBytes;
  const replay = page.locator(".ec-replay");
  const tick = await replay.getAttribute("data-index");
  const feedback: number[] = [];
  const detail = page.getByRole("dialog");
  for (const i of Array.from({ length: 22 }, (_, i) => i % 3)) {
    const link = links.nth(i);
    await link.focus();
    const elapsed = await link.evaluate(async (el) => {
      const start = performance.now();
      el.click();
      while (
        !document.querySelector("dialog[open]") &&
        el.getAttribute("aria-busy") !== "true"
      ) {
        if (performance.now() - start > 5000) throw Error("No detail");
        await new Promise(requestAnimationFrame);
      }
      await new Promise(requestAnimationFrame);
      return Math.round(performance.now() - start);
    });
    feedback.push(elapsed);
    await expect(detail.getByText("Finding Detail")).toBeVisible();
    await expect(detail.locator("dd").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(link).toBeFocused({ timeout: 5000 });
    await expect(replay).toHaveAttribute("data-index", tick!);
  }
  expect(stats.compressedBytes).toBe(bytes);
  const p95 = [...feedback].sort((a, b) => a - b)[
    Math.ceil(feedback.length * 0.95) - 1
  ];
  console.log(
    "EC12 cold ms, compressed bytes, detail feedback ms",
    cold,
    bytes,
    "p95",
    p95,
    "max",
    Math.max(...feedback),
  );
  const picker = page.locator(".ec-match-open");
  const groups = page.locator(".ec-score-list section");
  const switches: number[] = [];
  const heaps: number[] = [];
  const browser = await context.browser()!.newBrowserCDPSession();
  const sample = async () => {
    const { targetInfos } = await browser.send("Target.getTargets");
    for (const target of targetInfos.filter(
      (t) =>
        t.type === "worker" &&
        t.url.startsWith(baseURL + "/assets/device-worker-"),
    )) {
      const { sessionId } = await browser.send("Target.attachToTarget", {
        targetId: target.targetId,
      });
      try {
        const measured = new Promise<number>((resolve, reject) => {
          const timer = setTimeout(
            () => reject(Error("Heap sample timeout")),
            3000,
          );
          const receive = (e: { sessionId: string; message: string }) => {
            if (e.sessionId !== sessionId) return;
            const packet = JSON.parse(e.message);
            if (packet.id !== 1) return;
            browser.off("Target.receivedMessageFromTarget", receive);
            clearTimeout(timer);
            resolve(packet.result.usedSize);
          };
          browser.on("Target.receivedMessageFromTarget", receive);
        });
        await browser.send("Target.sendMessageToTarget", {
          sessionId,
          message: JSON.stringify({ id: 1, method: "Runtime.getHeapUsage" }),
        });
        heaps.push(Math.round((await measured) / 1048576));
      } finally {
        await browser.send("Target.detachFromTarget", { sessionId });
      }
    }
  };
  await sample();
  const storage = await page.evaluate(
    async () => (await navigator.storage.estimate()).usage,
  );
  await expect(
    replay.getByRole("button", { name: /^(Play|Pause|Playback speed.*)$/ }),
  ).toHaveCount(2);
  const timing = await replay.evaluate(async (el) => {
    const gaps: number[] = [];
    const ticks = new Set<string | null>();
    let last = await new Promise<number>(requestAnimationFrame);
    for (let i = 0; i < 120; i++) {
      const now = await new Promise<number>(requestAnimationFrame);
      if (i % 20 === 0)
        el.querySelector<HTMLButtonElement>(
          '[aria-label^="Chronological events"]',
        )!.click();
      if (i % 20 === 2)
        el.querySelectorAll<HTMLElement>('[role="option"]')[
          1 + ((((i / 20) | 0) + 1) % 2)
        ].click();
      gaps.push(now - last);
      ticks.add(el.getAttribute("data-index"));
      last = now;
      const index = el.getAttribute("data-index");
      if (
        el.querySelector(".ec-plane")?.getAttribute("data-index") !== index ||
        el.querySelector(".ec-timeline")?.getAttribute("data-index") !==
          index ||
        el.querySelector(".ec-inspector")?.getAttribute("data-index") !== index
      )
        throw Error("Mixed frame");
    }
    gaps.sort((a, b) => a - b);
    return [
      Math.round(1000 / gaps[59]),
      Math.round(gaps[113] * 10) / 10,
      ticks.size,
    ];
  });

  console.log(
    "EC12 median FPS, p95 frame ms, ticks, origin bytes",
    ...timing,
    storage,
  );
  for (const i of [0, 1, 2, 0]) {
    await picker.click();
    await expect(groups).toHaveCount(5);
    const then = Date.now();
    await groups.nth(i).locator("button").first().click();
    await expect(picker).toBeEnabled();
    await expect(
      page.getByRole("button", { name: /^Chronological events/ }),
    ).toBeVisible();
    switches.push(Date.now() - then);
    expect(await stats.paired()).toBeTruthy();
    await picker.click();
    await expect(groups.nth(i).locator("button").first()).toHaveAttribute(
      "aria-current",
      "true",
    );
    await page.keyboard.press("Escape");
    await sample();
  }
  console.log(
    "EC12 switches ms, requests, repeat bytes, worker heap samples MiB",
    switches.join(","),
    stats.events,
    stats.compressedBytes - bytes,
    heaps.join(",") || "unavailable",
  );
  expect(stats.events).toBeLessThanOrEqual(9);
  expect(p95).toBeLessThanOrEqual(100);
  expect(timing[2]).toBeGreaterThan(1);
  await browser.detach();
  // This test has its own fresh, single-code browser profile.
  const vaultCount = async (replace: boolean) =>
    page.evaluate(async (replace) => {
      const stores = (await indexedDB.databases()).filter((x) =>
        x.name?.startsWith("match-room-"),
      );
      if (stores.length !== 1) throw Error("Expected isolated device store");
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open(stores[0].name!);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(Error("Store unavailable"));
      });
      try {
        const tx = db.transaction("vault", replace ? "readwrite" : "readonly");
        const store = tx.objectStore("vault");
        if (replace)
          store.put({
            key: "index",
            until: Math.floor(Date.now() / 1000) + 60,
            body: new ArrayBuffer(1),
            iv: new Uint8Array(12),
          });
        const keys = store.getAllKeys();
        return await new Promise<number>((resolve, reject) => {
          tx.oncomplete = () => {
            if (replace) return resolve(keys.result.length);
            const inventory = keys.result.map(String);
            const required = [
              "tree",
              "LICENSE.md",
              "meta/games.csv",
              "meta/rosters.csv",
              "val/series.csv",
            ];
            // All five original directory records must survive. The transfer
            // ledger and one independently pinned compressed input are separate.
            const raw = inventory.filter((k) => /^raw\/[0-9a-f]{40}$/.test(k));
            if (
              !inventory.includes("directory/transfer-v1") ||
              raw.length !== 1 ||
              required.some((name) => !inventory.includes("directory/" + name))
            )
              return resolve(-1);
            resolve(
              inventory.filter(
                (k) => k !== "directory/transfer-v1" && k !== raw[0],
              ).length,
            );
          };
          tx.onabort = () => reject(Error("Store transaction failed"));
        });
      } finally {
        db.close();
      }
    }, replace);
  expect(await vaultCount(true)).toBeGreaterThan(1);
  await page.reload();
  await expect(page).toHaveURL(/#selection$/);
  await expect.poll(() => vaultCount(false), { timeout: 20000 }).toBe(5);
  await expect(
    page.getByRole("progressbar", { name: "Loading GRID" }),
  ).toHaveCount(0);
  await expect(page.getByText("Accept terms and load directory")).toHaveCount(
    0,
  );
  await expect.poll(() => page.workers().length).toBe(1);
  await expect(replay).toHaveCount(0);
  expect(stats.exceptions + stats.violations).toBe(0);
});
