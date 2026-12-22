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
  private controller = new AbortController();
  private pending: Promise<unknown> = Promise.resolve();
  private timer?: number;
  constructor(
    private scope: string,
    private expire: () => void,
  ) {}
  close() {
    clearTimeout(this.timer);
    this.controller.abort();
    this.worker?.terminate();
    this.manifest = undefined;
  }
  private send<T>(payload: object) {
    const worker = this.worker!,
      signal = this.controller.signal;
    return new Promise<T>((resolve, reject) => {
      signal.throwIfAborted();
      const stop = () => reject(Error("cancelled"));
      signal.addEventListener("abort", stop, { once: true });
      worker.onmessage = ({ data }) => {
        signal.removeEventListener("abort", stop);
        if (data.failed) reject(Error("invalid"));
        else resolve(data.result);
      };
      worker.onerror = () => {
        signal.removeEventListener("abort", stop);
        reject(Error("invalid"));
      };
      worker.postMessage(payload);
    });
  }
  private async validate() {
    const value = await get<Manifest>(
      "/analysis/" + this.scope + "/finding-inputs",
      this.controller.signal,
    );
    if (
      value.scopeId !== this.scope ||
      !value.until ||
      Date.now() >= value.until * 1000 ||
      (this.manifest && this.manifest.binding !== value.binding)
    )
      throw Error("expired");
    return value;
  }
  private async load() {
    const manifest = await this.validate();
    this.worker = new Worker(new URL("./project-worker.ts", import.meta.url), {
      type: "module",
    });
    this.timer = window.setTimeout(
      () => {
        this.close();
        this.expire();
      },
      Math.min(2147483647, manifest.until * 1000 - Date.now()),
    );
    for (const game of manifest.maps) {
      const member = Object.values(game.members)[0];
      for (const round of game.rounds) {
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
        if (events.length && events.length === page.total)
          await this.send({
            game: { ...game, participants: page.participants },
            events,
            round,
            until: manifest.until,
          });
      }
    }
    this.manifest = manifest;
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
      signal,
    );
    if (
      page.scopeId !== this.scope ||
      page.matchId !== game.sid ||
      page.mapId !== game.mapId ||
      page.roundId !== round ||
      page.start !== start ||
      page.sourceVersions[1] !== game.version
    )
      throw Error("expired");
    return page;
  }
  // A single logical read of a paged projection. Revalidate at both ends.
  // Individual Worker replies still check the binding, grant cutoff and byte cap.
  analysis(request: Record<string, unknown>, signal: AbortSignal) {
    const run = this.pending.then(async () => {
      signal.throwIfAborted();
      const live = await this.validate();
      if (!this.manifest) throw Error("expired");
      const parts: import("../intelligence/model").Batch[] = [];
      do {
        signal.throwIfAborted();
        const part = await this.send<
          import("../intelligence/model").Batch & { revision: string }
        >({
          request: { ...request, offset: parts.length },
          binding: live.binding,
          until: live.until,
          final: this.manifest.final,
        });
        if (part.revision !== request.revision) throw Error("expired");
        parts.push(part);
      } while (parts.at(-1)!.next != null);
      await this.validate();
      return parts;
    });
    this.pending = run.catch(() => {
      if (!signal.aborted) {
        this.close();
        this.expire();
      }
    });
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
      return this.send<T>({
        request,
        binding: live.binding,
        until: live.until,
        final: this.manifest!.final,
      });
    });
    this.pending = run.catch(() => {
      if (!signal?.aborted) {
        this.close();
        this.expire();
      }
    });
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
