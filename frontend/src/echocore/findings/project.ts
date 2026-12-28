import { boundedRequest, eventRequests } from "../services/envelope";
import { readProjection, type Query, type Batch } from "../intelligence/model";
import { validDigest } from "./merge";
import { get } from "../../api";
import type { Link } from "../replay/identity";
import type { Selection } from "../selection/state";
import type { Jump as Preview } from "./List";
type Member = { module: string; team: string };
type Game = {
  sid: string;
  mapId: string;
  name: string;
  rounds: number[];
  members: Record<string, Member>;
  version: string;
};
type Manifest = {
  scopeId: string;
  binding: string;
  until: number;
  maps: Game[];
  final: boolean;
};
type Window = {
  scopeId: string;
  matchId: string;
  mapId: string;
  roundId: number;
  mask: string;
  start: number;
  total: number;
  participants: unknown[];
  events: { eventId: string }[];
  sourceVersions: string[];
};
export class ProjectReader {
  private worker?: Worker;
  private manifest?: Manifest;
  private preparing?: Manifest;
  private completed = new Set<string>();
  private controller = new AbortController();
  private pending: Promise<unknown> = Promise.resolve();
  private timer?: number;
  constructor(
    private scope: string,
    private expire: (reason: string) => void,
  ) {}
  close() {
    clearTimeout(this.timer);
    this.controller.abort();
    this.worker?.terminate();
    this.manifest = this.preparing = undefined;
    this.completed.clear();
  }
  get cutoff() {
    return (this.manifest?.until ?? 0) * 1000;
  }
  get valid() {
    return (
      !this.controller.signal.aborted &&
      (!this.manifest || Date.now() < this.manifest.until * 1000)
    );
  }
  private fail(error: unknown) {
    if (
      this.controller.signal.aborted ||
      (error instanceof DOMException && error.name === "AbortError")
    )
      return;
    const code = error instanceof Error ? error.message : "invalid";
    if (
      (!this.manifest && !this.preparing) ||
      ["expired", "401", "403", "404", "409", "worker", "timeout"].includes(
        code,
      )
    ) {
      this.close();
      this.expire(code);
    }
  }
  private send<T>(payload: object) {
    const worker = this.worker!,
      signal = this.controller.signal;
    return new Promise<T>((resolve, reject) => {
      signal.throwIfAborted();
      const timer = window.setTimeout(() => fail("timeout"), 30000);
      const stop = () => fail("cancelled");
      function clear() {
        clearTimeout(timer);
        signal.removeEventListener("abort", stop);
        worker.onmessage = worker.onerror = null;
        worker.removeEventListener("messageerror", stopped);
      }
      function fail(reason: string) {
        clear();
        reject(Error(reason));
      }
      signal.addEventListener("abort", stop, { once: true });
      worker.onmessage = ({ data }) => {
        if (data?.failed) return fail(data.failed);
        if (!data || ("game" in payload ? data.ok !== true : !data.result))
          return fail("invalid");
        clear();
        resolve(data.result);
      };
      function stopped(event: Event) {
        event.preventDefault();
        fail("worker");
      }
      worker.addEventListener("messageerror", stopped);
      worker.onerror = stopped;
      try {
        worker.postMessage(boundedRequest(payload));
      } catch (error) {
        fail(
          error instanceof Error && error.message === "storage"
            ? "storage"
            : "worker",
        );
      }
    });
  }
  private async validate() {
    const value = await get<Manifest>(
      "/analysis/" + this.scope + "/finding-inputs",
      AbortSignal.any([this.controller.signal, AbortSignal.timeout(30000)]),
    );
    if (
      value.scopeId !== this.scope ||
      !validDigest(value.binding) ||
      !Array.isArray(value.maps) ||
      typeof value.final !== "boolean" ||
      !Number.isFinite(value.until) ||
      Date.now() >= value.until * 1000 ||
      (this.manifest && this.manifest.binding !== value.binding) ||
      (this.preparing &&
        (this.preparing.binding !== value.binding ||
          this.preparing.until * 1000 <= Date.now()))
    )
      throw Error("expired");
    if (this.manifest)
      this.manifest.until = Math.min(this.manifest.until, value.until);
    return value;
  }
  private async load() {
    const manifest = await this.validate();
    if (!this.worker) {
      this.preparing = manifest;
      this.worker = new Worker(
        new URL("./project-worker.ts", import.meta.url),
        {
          type: "module",
        },
      );
      this.timer = window.setTimeout(
        () => {
          this.close();
          this.expire("expired");
        },
        Math.min(2147483647, manifest.until * 1000 - Date.now()),
      );
    }
    manifest.until = Math.min(manifest.until, this.preparing!.until);
    manifest.final = manifest.final && this.preparing!.final;
    this.preparing = manifest;
    for (const game of manifest.maps) {
      const member = Object.values(game.members)[0];
      for (const round of game.rounds) {
        const cursor = JSON.stringify([game.sid, game.mapId, round]);
        if (this.completed.has(cursor)) continue;
        const events: Window["events"] = [];
        let page: Window;
        let binding: string | undefined;
        do {
          page = await this.window(
            game,
            member,
            round,
            events.length,
            this.controller.signal,
          );
          const next = JSON.stringify([
            page.mask,
            page.total,
            page.participants,
          ]);
          if (binding && binding !== next) throw Error("expired");
          binding = next;
          if (!page.events.length) {
            manifest.final = false;
            break;
          }
          events.push(...page.events);
          if (events.length > 30000) throw Error("storage");
        } while (events.length < page.total);
        if (events.length && events.length === page.total) {
          for (const packet of eventRequests(
            {
              game: { ...game, participants: page.participants },
              round,
              until: manifest.until,
            },
            events,
          ))
            await this.send(packet);
          this.completed.add(cursor);
        }
      }
    }
    this.manifest = manifest;
    this.preparing = undefined;
    this.completed.clear();
  }
  private async window(
    game: Game,
    member: Member,
    round: number,
    start: number,
    signal: AbortSignal,
  ) {
    const params = new URLSearchParams({
      ...member,
      scopeId: this.scope,
      mapId: game.mapId,
      roundId: String(round),
      start: String(start),
    });
    const page = await get<Window>(
      "/matches/" +
        encodeURIComponent(game.sid) +
        "/replay/windows?" +
        params.toString().replaceAll("+", "%20"),
      AbortSignal.any([signal, AbortSignal.timeout(30000)]),
    );
    if (
      page.scopeId !== this.scope ||
      page.matchId !== game.sid ||
      page.mapId !== game.mapId ||
      page.roundId !== round ||
      page.start !== start ||
      !Number.isSafeInteger(page.total) ||
      page.total < 0 ||
      !Array.isArray(page.events) ||
      start + page.events.length > page.total ||
      page.sourceVersions[1] !== game.version
    )
      throw Error("expired");
    return page;
  }
  // A single logical read of a paged projection. Revalidate at both ends.
  // Individual Worker replies still check the binding, grant cutoff and byte cap.
  analysis(
    request: { analysis: Query; revision?: string; focus: string },
    signal: AbortSignal,
  ) {
    const run = this.pending.then(async () => {
      signal.throwIfAborted();
      if (!this.manifest) await this.load();
      const live = await this.validate();
      const query = { ...request.analysis };
      const game = this.manifest!.maps.find(
        (m) => m.sid === query.sid && m.mapId === query.mapId,
      );
      if (game && query.team && !Object.hasOwn(game.members, query.team)) {
        const id = Object.keys(game.members).find(
          (id) => game.members[id].team === query.team,
        );
        if (!id) throw Error("evidence");
        query.team = id;
      }
      const result = await readProjection(
        { analysis: query, revision: request.revision },
        (offset, snapshot) =>
          this.send<Batch & { revision?: string; snapshot?: string }>({
            request: {
              ...request,
              analysis: query,
              observations: !request.revision,
              offset,
              snapshot,
            },
            binding: live.binding,
            until: live.until,
            final: this.manifest!.final,
          }),
        signal,
      );
      await this.validate();
      return result;
    });
    this.pending = run.catch((e) => this.fail(e));
    return run;
  }
  call<T>(
    _cmd: "findings",
    request: unknown,
    signal?: AbortSignal,
  ): Promise<T> {
    const run = this.pending.then(async () => {
      signal?.throwIfAborted();
      if (!this.manifest) await this.load();
      const live = await this.validate();
      signal?.throwIfAborted();
      const result = await this.send<T>({
        request,
        binding: live.binding,
        until: live.until,
        final: this.manifest!.final,
      });
      signal?.throwIfAborted();
      await this.validate();
      signal?.throwIfAborted();
      return result;
    });
    this.pending = run.catch((e) => this.fail(e));
    return run;
  }
  visit(selection: Selection, link: Link, finding: Preview) {
    const game = this.manifest?.maps.find(
      (g) => g.sid === link.sid && g.mapId === link.mapId,
    );
    if (!game) return;
    selection.device.evidence.visitServer(
      link,
      {
        map: game.name,
        apply: (x) => {
          const target = this.manifest?.maps.find(
            (g) => g.sid === x.sid && g.mapId === x.mapId,
          );
          if (target)
            selection.activate({
              ...x,
              team: (
                target.members[finding.team] ?? Object.values(target.members)[0]
              ).team,
            });
        },
        restore: () => selection.activate(selection.activeMatch),
        check: async (signal, selected = link) => {
          const link = selected;
          await this.validate();
          const target = this.manifest?.maps.find(
            (g) => g.sid === link.sid && g.mapId === link.mapId,
          );
          if (!target) throw Error("expired");
          const page = await this.window(
            target,
            target.members[finding.team] ?? Object.values(target.members)[0],
            link.round,
            link.index!,
            signal,
          );
          if (!link.eventId || page.events[0]?.eventId !== link.eventId)
            throw Error("expired");
          return link;
        },
      },
      finding,
    );
  }
}
