import { chromium, expect, type Page } from "@playwright/test";
import { mkdtempSync, rmSync, realpathSync } from "node:fs";
import { deviceJourney } from "./deviceJourney";

async function damage(
  page: Page,
  kind: "round" | "directory" | "expiry" | "corrupt",
) {
  await page.evaluate(async (kind) => {
    const name = (await indexedDB.databases()).find((d) =>
      d.name?.startsWith("match-room-"),
    )?.name;
    if (!name) throw Error("Missing test vault");
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(name);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(Error("Cannot inspect test vault"));
    });
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("vault", "readwrite");
        const store = tx.objectStore("vault");
        const keys = store.getAllKeys();
        keys.onsuccess = () => {
          if (kind === "round")
            store.delete(
              keys.result.find((k) => String(k).startsWith("round/"))!,
            );
          else if (kind === "directory") store.delete("directory/tree");
          else {
            const entry = store.get("directory/meta/games.csv");
            entry.onsuccess = () => {
              const item = entry.result;
              if (kind === "expiry") item.until = 1;
              else item.body = new ArrayBuffer(1);
              store.put(item);
            };
          }
        };
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(Error("Could not alter test vault"));
      });
    } finally {
      db.close();
    }
  }, kind);
}

export async function verifyLifecycle(baseURL: string) {
  const profile = mkdtempSync(
    "D:/ValorantIntelligenceData/temporary/lifecycle-",
  );
  const launch = () =>
    chromium.launchPersistentContext(profile, {
      channel: "",
      args: [],
      baseURL,
      ignoreHTTPSErrors: true,
      reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
    });
  let context = await launch();
  try {
    const first = await context.newPage();
    await first.addInitScript(() => {
      window.Worker = class extends Worker {
        constructor(url: string | URL, opts?: WorkerOptions) {
          super(url, opts);
          const send = this.postMessage.bind(this);
          this.postMessage = (message, options: any) => {
            if (message.cmd === "connect")
              window.addEventListener(
                "loseWorker",
                () => {
                  this.terminate();
                  this.dispatchEvent(new MessageEvent("messageerror"));
                },
                { once: true },
              );
            send(message, options);
          };
        }
      };
    });
    const stats = await deviceJourney(context, first, baseURL, 1);
    const replay = first.locator(".ec-replay");
    const loaded = first.getByRole("progressbar", { name: "Loading GRID" });
    const recover = async () => {
      let release!: () => void;
      const pending = new Promise<void>((resolve) => {
        release = resolve;
      });
      await context.route(
        "**/device/access",
        async (route) => {
          await pending;
          await route.continue();
        },
        { times: 1 },
      );
      await first.evaluate(() => window.dispatchEvent(new Event("loseWorker")));
      await expect(loaded).toBeVisible();
      await expect(first).toHaveURL(/#analysis\/replay$/);
      expect(
        await loaded
          .locator("span")
          .evaluate((e) => getComputedStyle(e).animationName),
      ).toBe("none");
      expect(await loaded.boundingBox()).toMatchObject({
        x: 0,
        y: 0,
        width: 390,
        height: 4,
      });
      release();
      await expect(loaded).toHaveCount(0);
      await expect(replay).toBeVisible();
      expect(await stats.paired()).toBeTruthy();
      expect(stats.events).toBe(1);
    };
    await recover();
    await damage(first, "round");
    await recover();
    await first.evaluate(() => (location.hash = "briefing"));
    await expect(first).toHaveURL(/#briefing$/);
    await first.reload();
    await expect(first).toHaveURL(/#selection$/);
    await expect(loaded).toHaveCount(0);
    await expect(
      first.getByText("Accept terms and load directory"),
    ).toHaveCount(0);
    await context.close();

    // Reopen a real browser profile with its HttpOnly session and encrypted cache.
    context = await launch();
    const page = await context.newPage();
    let checks = 0;
    await page.route("**/device/access", async (route) => {
      checks++;
      if (checks === 1) {
        await expect(
          page.getByRole("progressbar", { name: "Loading GRID" }),
        ).toBeVisible();
        const response = await route.fetch();
        const grant = await response.json();
        grant.until = Math.min(grant.until, Math.floor(Date.now() / 1000) + 65);
        return route.fulfill({ response, json: grant });
      }
      if (checks === 2) return route.abort();
      return route.continue();
    });
    const warm = await deviceJourney(context, page, baseURL, 1, false, {
      warm: true,
      before: async () => {
        await expect.poll(() => checks).toBeGreaterThanOrEqual(2);
        await page.evaluate(() => window.dispatchEvent(new Event("online")));
        await expect.poll(() => checks).toBeGreaterThanOrEqual(3);
      },
    });
    await expect(page.locator(".ec-replay")).toBeVisible();
    expect(warm.requests).toBe(0);
    await page.reload();
    const bar = page.getByRole("progressbar", { name: "Loading GRID" });
    const notice = page.locator(".grid-notice");
    const selection = async () => {
      await expect(page).toHaveURL(/#selection$/);
      await expect(page.locator(".ec-target.opponent")).toBeVisible();
      await expect(bar).toHaveCount(0);
      await expect(
        page.getByText("Accept terms and load directory"),
      ).toHaveCount(0);
      await expect(notice).toHaveCount(0);
    };
    await selection();
    // Artificially shorten a real grant and interrupt its pre-expiry renewal.
    // The next grant is still issued by the server, under the original session.
    let attempts = 0;
    await page.route(
      "**/device/access",
      async (route) => {
        attempts++;
        if (attempts === 2) return route.abort();
        if (attempts === 3) return route.continue();
        const response = await route.fetch();
        const grant = await response.json();
        grant.until = Math.min(grant.until, Math.floor(Date.now() / 1000) + 4);
        return route.fulfill({ response, json: grant });
      },
      { times: 3 },
    );
    await page.reload();
    await expect.poll(() => attempts).toBe(3);
    await selection();
    await page.route("**/auth/session", (route) => route.abort(), { times: 2 });
    await page.reload();
    await page.getByRole("button", { name: "Reconnect", exact: true }).click();
    await selection();
    await page.addInitScript(() => {
      new MutationObserver(() => {
        if (
          document.body?.innerText.includes(
            "No eligible series in this selection",
          ) ||
          document.querySelector("h1")?.textContent === "Interactive Replay"
        )
          document.documentElement.dataset.invalidReplay = "true";
      }).observe(document, { subtree: true, childList: true });
    });
    for (const hash of [
      "selection",
      "analysis/overview",
      "analysis/replay",
      "briefing",
    ]) {
      await page.evaluate(
        (hash) => history.replaceState(history.state, "", "#" + hash),
        hash,
      );
      await page.reload();
      await selection();
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-invalid-replay",
        "true",
      );
    }
    await page.evaluate(() => (location.hash = "settings/data"));
    await expect(page.locator(".device-line")).toContainText("Authorized");
    for (const hash of [
      "analysis/replay",
      "analysis/findings",
      "analysis/spatial",
      "analysis/heatmap",
      "briefing",
    ]) {
      await page.evaluate((hash) => (location.hash = hash), hash);
      await selection();
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-invalid-replay",
        "true",
      );
    }
    await page.goBack();
    await page.goForward();
    await selection();
    expect(warm.requests).toBe(0);
    await damage(page, "expiry");
    await page.reload();
    await selection();
    expect(warm.requests).toBe(1);
    await damage(page, "corrupt");
    await page.reload();
    await selection();
    // SP-01B 1134. Corruption invalidates only the damaged pinned file.
    expect(warm.requests).toBe(2);
    await damage(page, "directory");
    let blocked = 0;
    await context.route("**/git/trees/*", async (route) => {
      blocked++;
      await route.fulfill({
        status: 503,
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    });
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await expect(notice).toHaveCount(1);
    await expect(notice).toContainText(
      "Reload the directory to browse private matches.",
    );
    await expect(bar).toHaveCount(0);
    const reload = page.getByRole("button", { name: "Reload GRID" });
    let resume!: () => void;
    const waitForReload = new Promise<void>((resolve) => {
      resume = resolve;
    });
    await page.route(
      "**/device/access",
      async (route) => {
        await waitForReload;
        await route.continue();
      },
      { times: 1 },
    );
    await reload.evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
    await expect(reload).toBeDisabled();
    await expect(bar).toBeVisible();
    resume();
    await expect.poll(() => blocked).toBe(4);
    await expect(reload).toBeEnabled();
    await notice.getByText("Dismiss").click();
    await expect(notice).toHaveCount(0);
    await page.locator("#history-button").click();
    await context.unroute("**/git/trees/*");
    await reload.click();
    await expect(reload).toHaveCount(0);
    await page.keyboard.press("Escape");
    await selection();
    expect(warm.requests).toBe(3);
    await page.evaluate(() => (location.hash = "settings/data"));
    await page.route(
      "**/device/access",
      (route) => route.fulfill({ json: { enabled: false } }),
      { times: 1 },
    );
    await page.getByRole("button", { name: "Renew access" }).click();
    await expect(notice).toHaveCount(0);
    await expect(page.getByRole("button", {name:"Check access"})).toBeVisible();
    await expect.poll(() => page.workers().length).toBe(0);
    // Sign out while a fresh directory connection is in flight.
    await page.getByRole("button", {name:"Check access"}).click();
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    await page.route(
      "**/device/access",
      async (route) => {
        await pending;
        await route.abort().catch(() => {});
      },
      { times: 1 },
    );
    await page.getByText("Accept terms and load directory").click();
    await expect(bar).toBeVisible();
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    finish();
    await expect(bar).toHaveCount(0);
    await expect(page.getByLabel("Access code")).toBeVisible();
    expect(
      await page.evaluate(
        () => localStorage.getItem("echocore.grid.consent.v1") === null,
      ),
    ).toBeTruthy();
    expect(
      stats.exceptions + stats.violations + warm.exceptions + warm.violations,
    ).toBe(0);
  } finally {
    await context.close();
    const path = realpathSync(profile);
    if (
      !path.startsWith(
        realpathSync("D:/ValorantIntelligenceData/temporary") + "\\lifecycle-",
      )
    )
      throw Error("Unexpected browser profile location");
    rmSync(path, { recursive: true, force: true, maxRetries: 3 });
  }
}
