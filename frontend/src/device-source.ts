const repo = "cloud9esports/stl-hackathon-2026-grid-starter";
export const rev = "af2355877299e99b27e247951415e6fb5a40fc82";
const git = "https://api.github.com/repos/" + repo + "/git/";
const raw = "https://raw.githubusercontent.com/" + repo + "/" + rev + "/";
const limit = 32 * 1024 * 1024;
export type FileRef = { path: string; sha: string; size: number };

export class SourceFailure extends Error {
  readonly transient: boolean;
  constructor(
    readonly status: number,
    limited: boolean,
  ) {
    super(
      limited ? "quota" : [401, 403].includes(status) ? "access" : "source",
    );
    this.transient = !limited && [502, 503, 504].includes(status);
  }
}

// Only transport errors from fetch or a body read can trigger failover.
class NetworkFailure extends Error {}
function network(error: unknown): never {
  if (
    error instanceof TypeError ||
    (error instanceof DOMException && error.name === "NetworkError")
  )
    throw new NetworkFailure("source");
  throw error;
}

async function verify(f: FileRef, data: Uint8Array) {
  if (data.length !== f.size) throw Error("integrity");
  const header = new TextEncoder().encode("blob " + data.length + "\0");
  const all = new Uint8Array(header.length + data.length);
  all.set(header);
  all.set(data, header.length);
  const digest = await crypto.subtle.digest("SHA-1", all);
  const sha = Array.from(new Uint8Array(digest), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
  if (sha !== f.sha) throw Error("integrity");
}

export type Spending = { attempts: number; received: number };
export type Reserve = (max: number) => Promise<{
  spending: Spending;
  settle: (actual: number) => Promise<Spending>;
}>;
// Charge the full hold first. A terminated reader cannot refund unseen bytes.
export function reserve(previous: Spending, max: number): Spending {
  if (
    !Number.isSafeInteger(previous.attempts) ||
    previous.attempts < 0 ||
    !Number.isSafeInteger(previous.received) ||
    previous.received < 0 ||
    !Number.isSafeInteger(max) ||
    max < 0 ||
    previous.attempts >= 18 ||
    previous.received + max > limit
  )
    throw Error("quota");
  return { attempts: previous.attempts + 1, received: previous.received + max };
}

export class GridSource {
  attempts = 0;
  received = 0;
  private transfer?: AbortController;
  constructor(
    private ensure: () => void,
    private hold?: Reserve,
  ) {}

  abort() {
    this.transfer?.abort();
  }

  manifest() {
    return this.remote(git + "trees/" + rev + "?recursive=1", 3 * 1024 * 1024);
  }

  async file(f: FileRef, local?: Uint8Array) {
    this.ensure();
    if (
      !Number.isSafeInteger(f.size) ||
      f.size < 0 ||
      f.size > 8 * 1024 * 1024 ||
      typeof f.sha !== "string" ||
      !/^[0-9a-f]{40}$/.test(f.sha)
    )
      throw Error("integrity");
    const data = local ?? (await this.remote(raw + f.path, f.size, f.sha));
    this.ensure();
    await verify(f, data);
    this.ensure();
    return data;
  }

  private async remote(url: string, max: number, sha?: string) {
    const controller = new AbortController();
    this.transfer = controller;
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(45000),
    ]);
    try {
      try {
        return await this.download(url, max, signal);
      } catch (error) {
        const transient =
          error instanceof NetworkFailure ||
          (error instanceof SourceFailure && error.transient);
        if (!sha || !transient) throw error;
        return await this.download(git + "blobs/" + sha, max, signal, {
          Accept: "application/vnd.github.raw+json",
        });
      }
    } catch (error) {
      this.ensure();
      if (controller.signal.aborted) throw Error("cancelled");
      if (signal.aborted) throw Error("timeout");
      throw error;
    } finally {
      this.transfer = undefined;
    }
  }

  private async download(
    url: string,
    max: number,
    signal: AbortSignal,
    headers?: HeadersInit,
  ) {
    this.ensure();
    signal.throwIfAborted();
    const prior = { attempts: this.attempts, received: this.received };
    const ticket = await this.hold?.(max);
    const held = ticket?.spending ?? reserve(prior, max);
    this.attempts = held.attempts;
    this.received = held.received - max;
    const start = this.received;
    try {
      this.ensure();
      signal.throwIfAborted();
      const response = await fetch(url, {
        mode: "cors",
        redirect: "error",
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        signal,
        headers,
      }).catch(network);
      if (!response.ok || !response.body) {
        await response.body?.cancel().catch(() => {});
        throw new SourceFailure(
          response.status,
          response.status === 429 ||
            response.headers.has("retry-after") ||
            response.headers.get("x-ratelimit-remaining") === "0",
        );
      }
      const reader = response.body.getReader();
      const out = new Uint8Array(max);
      let size = 0;
      try {
        while (true) {
          this.ensure();
          signal.throwIfAborted();
          const { value, done } = await reader.read().catch(network);
          if (done) break;
          this.received += value.length;
          if (this.received > limit) throw Error("quota");
          if (size + value.length > max) throw Error("integrity");
          out.set(value, size);
          size += value.length;
        }
      } finally {
        await reader.cancel().catch(() => {});
      }
      return out.slice(0, size);
    } finally {
      if (ticket) {
        const committed = await ticket.settle(this.received - start);
        this.attempts = committed.attempts;
        this.received = committed.received;
      }
    }
  }
}
