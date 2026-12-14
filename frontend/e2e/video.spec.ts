import { test, expect } from "@playwright/test";
import { enter, reflow } from "./journey";

test("independent playback, chapter integrity and return", async ({ page }) => {
  const live = ["1", "player"].includes(process.env.MATCH_LIVE_VIDEO ?? "");
  if (!live)
    await page.route("https://www.youtube.com/iframe_api", (r) => r.abort());
  await enter(page, "/#vod");
  const videos = page.locator(".videos");
  await expect(
    videos.getByText("Full broadcast", { exact: true }),
  ).toBeVisible();
  await expect(videos.getByText(/No verified timing/)).toBeVisible();
  if (live) {
    console.log(
      "Metadata",
      await videos.locator(".caption").first().textContent(),
    );
    if (process.env.MATCH_VIDEO_MAP === "1") {
      await videos.getByText(/Map 1 · Haven/).press("Enter");
      await expect(videos.locator(".frame iframe")).toHaveAttribute(
        "src",
        /gL_6uSn8qU4/,
      );
    }
    const reported = new Set<number>();
    page.on("response", (r) => {
      if (
        new URL(r.url()).hostname.endsWith(".googlevideo.com") &&
        !reported.has(r.status())
      ) {
        reported.add(r.status());
        console.log("Player stream HTTP status", r.status());
      }
    });
    await expect(videos.locator(".frame iframe")).toBeVisible();
    const status = videos.locator(".frame + p");
    await expect(status).not.toHaveText(/Loading/, { timeout: 25000 });
    console.log("Player", await status.textContent());
    await expect(status).toHaveText("Player ready");
    {
      page.on("console", (msg) => {
        if (/^Player event (error|state) -?\d+$/.test(msg.text()))
          console.log(msg.text());
      });
      await page.evaluate(() => {
        const p = (window as any).YT.get("match-room-video");
        p.addEventListener("onError", (event: { data: number }) =>
          console.log("Player event error " + event.data),
        );
        p.addEventListener("onStateChange", (event: { data: number }) =>
          console.log("Player event state " + event.data),
        );
      });
      const frame = page.frameLocator(".frame iframe");
      await frame.locator("body").click({ position: { x: 300, y: 170 } });
      await expect(status).toHaveText("Playing", { timeout: 20000 });
      await page.locator(".brand select").selectOption("light");
      await expect(status).toHaveText("Playing");
      await videos.locator(".frame iframe").scrollIntoViewIfNeeded();
      await expect
        .poll(
          () =>
            page.evaluate(() =>
              (window as any).YT.get("match-room-video").getCurrentTime(),
            ),
          { timeout: 18000 },
        )
        .toBeGreaterThan(5);
      console.log("Live playback clock advanced");
      await expect(status).toHaveText("Playing");
      console.log(
        "Official player reported PLAYING before and after theme change",
      );
      // A transport check only. This position has no assigned match event.
      const point = process.env.MATCH_VIDEO_SEEK === "60" ? 60 : 1;
      await page.evaluate((point) => {
        const p = (window as any).YT.get("match-room-video");
        p.seekTo(point, true);
      }, point);
      const playhead = () =>
        page.evaluate(
          () =>
            (window as any).YT.get(
              "match-room-video",
            ).getCurrentTime() as number,
        );
      await expect
        .poll(async () => Math.abs((await playhead()) - point), {
          timeout: 15000,
        })
        .toBeLessThan(1.5);
      await expect(status).toHaveText("Playing", { timeout: 15000 });
      const at = await playhead();
      await page.locator(".brand select").selectOption("dark");
      await videos.locator(".frame iframe").scrollIntoViewIfNeeded();
      await expect.poll(playhead, { timeout: 25000 }).toBeGreaterThan(at + 0.5);
      console.log("Seek to", point, "observed s", at, await playhead());
    }
  }
  await videos.getByText(/Map 5/).press("Enter");
  await expect(
    videos.getByRole("link", { name: /Watch Map 5/ }),
  ).toHaveAttribute("href", /JrI3I2ouo5A/);
  await videos.getByText("Add to highlights").press("Enter");
  await reflow(page);
  await expect(videos.getByText(/YouTube · Map 5/)).toBeVisible();
  await videos
    .getByLabel("Optional corrective link")
    .fill("https://example.org/watch?v=paXOFTp3Hx0");
  await videos.getByText("Check link").press("Enter");
  await expect(videos.getByRole("alert")).toBeVisible();
  await videos.getByText("Return to analytics").press("Enter");
  await page.getByText("Compare latest five").press("Enter");
  await expect(page.locator(".formcard")).toHaveCount(2);
  if (!live) {
    await page.evaluate(() => {
      location.hash = "vod";
    });
    await expect(
      videos.getByText("Unavailable", { exact: true }).first(),
    ).toBeVisible();
    await videos.getByLabel("Recording for").selectOption("vct-378829");
    await expect(videos.getByText(/YouTube · Map 5/)).toBeVisible();
    await videos.getByText("Return to analytics").press("Enter");
    await expect(page.locator(".formcard")).toHaveCount(2);
  }
});

test("published chapter controls use the exact provider offset", async ({
  page,
}) => {
  await page.route("**/matches/*/vods/discover", (r) =>
    r.fulfill({
      json: {
        message: "Contract fixture",
        status: "Available",
        index: "Partial",
        videos: [
          {
            id: "00000000000",
            number: 1,
            map: "Haven",
            embed: true,
            chapters: [
              { map: "Haven", round: 1, kill: "example", seconds: 104 },
            ],
          },
          {
            id: "11111111111",
            number: 2,
            map: "Sunset",
            embed: false,
            chapters: [],
          },
        ],
      },
    }),
  );
  await page.route("https://www.youtube.com/embed/**", (r) => r.abort());
  await page.route("https://www.youtube.com/iframe_api", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: "window.YT={Player:class{constructor(el,opts){this.events=opts.events;this.events.onReady()}destroy(){}seekTo(n){window.offset=n;this.events.onError({data:5})}}};window.onYouTubeIframeAPIReady();",
    }),
  );
  await enter(page, "/#vod");
  await expect(page.getByText("Player ready")).toBeVisible();
  await page.getByRole("button", { name: /Round 1 · Kill/ }).press("Enter");
  await expect
    .poll(() => page.evaluate(() => (window as any).offset))
    .toBe(104);
  await expect(
    page.getByRole("link", { name: "Open at 104 s" }),
  ).toHaveAttribute("href", /t=104s$/);
  await expect(page.getByText(/Embedded playback unavailable/)).toBeVisible();
  await page.getByRole("button", { name: "Map 2 · Sunset" }).press("Enter");
  await expect(
    page.getByText(/Embedding disabled by the publisher/),
  ).toBeVisible();
  await expect(page.locator(".frame iframe")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Watch Map 2/ })).toHaveAttribute(
    "href",
    /11111111111$/,
  );
  await page.getByText("Return to analytics").press("Enter");
  await expect(page.getByText("Compare latest five")).toBeVisible();
});
