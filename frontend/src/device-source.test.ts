import { afterEach, expect, test, vi } from "vitest";
import { GridSource, rev } from "./device-source";

const repo = "cloud9esports/stl-hackathon-2026-grid-starter";
const pin = {
  path: "LICENSE.md",
  sha: "30d74d258442c7c65512eafab474568dd706c430",
  size: 4,
};
const valid = new TextEncoder().encode("test");
const paths = [
  pin.path,
  "meta/games.csv",
  "meta/rosters.csv",
  "val/series.csv",
  "val/events_1_grid.jsonl.zst",
];
const unavailable = (status = 503, headers?: HeadersInit) =>
  new Response(null, { status, headers });

function setup() {
  const fetch = vi.fn<typeof globalThis.fetch>();
  vi.stubGlobal("fetch", fetch);
  const ensure = vi.fn<() => void>();
  return { source: new GridSource(ensure), fetch, ensure };
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test.each(paths)(
  "only transient Raw failure falls back for %s",
  async (path) => {
    const { fetch, source } = setup();
    fetch
      .mockResolvedValueOnce(unavailable())
      .mockResolvedValueOnce(new Response(valid));
    expect(await source.file({ ...pin, path })).toEqual(valid);
    const options = {
      credentials: "omit",
      cache: "no-store",
      mode: "cors",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: fetch.mock.calls[0][1]?.signal,
    };
    expect(fetch.mock.calls).toEqual([
      [
        "https://raw.githubusercontent.com/" + repo + "/" + rev + "/" + path,
        options,
      ],
      [
        "https://api.github.com/repos/" + repo + "/git/blobs/" + pin.sha,
        { ...options, headers: { Accept: "application/vnd.github.raw+json" } },
      ],
    ]);
    expect(source.received).toBe(4);
  },
);

test("valid local data precedes Raw and valid Raw stops the search", async () => {
  const { fetch, source } = setup();
  expect(await source.file(pin, valid)).toBe(valid);
  await expect(source.file(pin, new Uint8Array(4))).rejects.toThrow(
    "integrity",
  );
  expect(fetch).not.toHaveBeenCalled();
  fetch.mockResolvedValueOnce(new Response(valid));
  expect(await source.file(pin)).toEqual(valid);
  expect(source.attempts).toBe(1);
});

test.each([401, 403, 404, 429, 451, 500])(
  "HTTP %i is terminal",
  async (status) => {
    const { fetch, source } = setup();
    fetch.mockResolvedValueOnce(unavailable(status));
    await expect(source.file(pin)).rejects.toMatchObject({ status });
    expect(fetch).toHaveBeenCalledTimes(1);
  },
);

test("rate limits and manifest failures never trigger Blob requests", async () => {
  const { fetch, source } = setup();
  fetch
    .mockResolvedValueOnce(unavailable(503, { "Retry-After": "30" }))
    .mockResolvedValueOnce(unavailable(502, { "X-RateLimit-Remaining": "0" }))
    .mockResolvedValueOnce(unavailable());
  await expect(source.file(pin)).rejects.toThrow("quota");
  await expect(source.file(pin)).rejects.toThrow("quota");
  await expect(source.manifest()).rejects.toThrow("source");
  expect(fetch).toHaveBeenCalledTimes(3);
});

test.each([403, 429, 503])(
  "network failure then Blob %i stops",
  async (status) => {
    const { fetch, source } = setup();
    fetch
      .mockRejectedValueOnce(new TypeError("network"))
      .mockResolvedValueOnce(unavailable(status));
    await expect(source.file(pin)).rejects.toMatchObject({ status });
    expect(source.attempts).toBe(2);
  },
);

test.each(["bad", "fake", "extra"])(
  "reject %s bytes from either host",
  async (body) => {
    const { fetch, source } = setup();
    fetch
      .mockResolvedValueOnce(new Response(body))
      .mockResolvedValueOnce(unavailable(502))
      .mockResolvedValueOnce(new Response(body));
    await expect(source.file(pin)).rejects.toThrow("integrity");
    expect(source.attempts).toBe(1);
    await expect(source.file(pin)).rejects.toThrow("integrity");
    expect(source.attempts).toBe(3);
  },
);

test("malformed pins and lost authorization stop before the next request", async () => {
  const { fetch, source, ensure } = setup();
  await expect(source.file({ ...pin, sha: "../other" })).rejects.toThrow(
    "integrity",
  );
  fetch.mockImplementationOnce(async () => {
    ensure.mockImplementation(() => {
      throw Error("expired");
    });
    return unavailable();
  });
  await expect(source.file(pin)).rejects.toThrow("expired");
  expect(fetch).toHaveBeenCalledTimes(1);
});

test.each(["cancelled", "timeout"])(
  "Blob transfer observes original signal on %s",
  async (reason) => {
    const { fetch, source } = setup();
    const clock = new AbortController();
    const deadline = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(clock.signal);
    fetch
      .mockResolvedValueOnce(unavailable(504))
      .mockImplementationOnce(async (_, init) => {
        expect(init?.signal).toBe(fetch.mock.calls[0][1]?.signal);
        if (reason === "timeout") clock.abort();
        else source.abort();
        init?.signal?.throwIfAborted();
        return new Response(valid);
      });
    await expect(source.file(pin)).rejects.toThrow(reason);
    expect(deadline).toHaveBeenCalledExactlyOnceWith(45000);
    expect(source.attempts).toBe(2);
  },
);

test("a failed eighteenth request cannot start another download", async () => {
  const { fetch, source } = setup();
  fetch.mockImplementation(async () => unavailable());
  await expect(source.manifest()).rejects.toThrow("source");
  for (let n = 0; n < 8; n++)
    await expect(source.file(pin)).rejects.toThrow("source");
  await expect(source.file(pin)).rejects.toThrow("quota");
  expect(fetch).toHaveBeenCalledTimes(18);
});

test.each([0, 2])(
  "a broken stream charges partial bytes with %i spare",
  async (spare) => {
    const { fetch, source } = setup();
    const limit = 32 * 1024 * 1024;
    source.received = limit - 4 - spare;
    const partial = new ReadableStream({
      start(c) {
        c.enqueue(valid.slice(0, 2));
      },
      pull(c) {
        c.error(new TypeError("disconnected"));
      },
    });
    fetch
      .mockResolvedValueOnce(new Response(partial))
      .mockResolvedValueOnce(new Response(valid));
    if (spare) {
      expect(await source.file(pin)).toEqual(valid);
      expect(source.received).toBe(limit);
    } else {
      await expect(source.file(pin)).rejects.toThrow("quota");
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(source.received).toBe(limit - 2);
    }
  },
);
