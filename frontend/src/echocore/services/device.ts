import { sameRun, type Stamp, type Command } from "./transport";
import { useEffect, useState, useRef } from "react";
import { useMemo, useLayoutEffect } from "react";
import {
  nextInput,
  teamOptions,
  resolve,
  linkedScope,
  forRoute,
  type Directory,
  type Query,
  type Game,
  type PublicRoster,
  type localBrands,
} from "../../device-scope";
import type { Scope } from "../selection/state";
import {
  stageDevice,
  preparationSignal,
  type PreparationStage,
  stageWindow,
  type InitialFrame,
  type PreparedSeries,
  type Preparation,
  type Ready,
} from "./preparation";
import { useEvidence } from "../navigation/Evidence";
import { catalog } from "../../heat-plane";
import type { Link } from "../replay/identity";
import { get } from "../../api";
import type { ReplayRead } from "../replay/model";

type Grant = {
  enabled: boolean;
  revision: string;
  material: string | null;
  cutoff: number;
  until: number;
  cacheUntil: number;
  namespace: string;
  audience: string;
};
export function validGrant(g: Grant, now = Date.now() / 1000) {
  return (
    g.enabled === true &&
    ["evaluation", "project"].includes(g.audience) &&
    g.revision === "af2355877299e99b27e247951415e6fb5a40fc82" &&
    /^[a-f0-9]{64}$/.test(g.namespace) &&
    !!g.material &&
    /^[a-f0-9]{64}$/.test(g.material) &&
    g.until > now &&
    g.until <= now + 301 &&
    g.until <= g.cacheUntil &&
    g.cacheUntil <= g.cutoff &&
    g.cutoff <= 1801695600
  );
}
type Open = PreparedSeries;
const reasons: Record<string, string> = {
  access:
    "GitHub denied access to the GRID source. Check your access before retrying.",
  timeout: "The source request timed out. Check your connection and retry.",
  expired:
    "Authorization expired or disabled. Close this workspace and check access.",
  integrity:
    "The GRID file failed verification. Check that the original file is available before retrying.",
  storage: "Insufficient browser storage. Free space or clear this cache.",
  corrupt:
    "Cache validation failed. The device cache was cleared. Review access to retry.",
  purge: "Cache validation failed. Delete the device cache before retrying.",
  source: "GRID data is unavailable. Check your connection and retry.",
  quota:
    "Source limit reached. Wait for the quota reset or import a matching local file.",
  rights: "License revision changed. Review permissions before continuing.",
  invalid: "Unsupported or conflicting historical evidence. No replay loaded.",
};
class Client {
  stage?: (stage: PreparationStage) => void;
  first?: { frame: InitialFrame; until: number };
  activeSid?: string;
  cacheDeadline = Infinity;
  private worker = new Worker(
    new URL("../../device-worker.ts", import.meta.url),
    {
      type: "module",
    },
  );
  private next = 0;
  private generation = 0;
  private revision = "";
  private membership = "";
  private scopeRevision: string | null = null;
  private closed = false;
  get stopped() {
    return this.closed;
  }
  private pending = new Map<
    number,
    {
      touch: () => void;
      stamp: Stamp;
      cmd: Command;
      yes: (v: any) => void;
      no: (e: Error) => void;
    }
  >();
  constructor(progress: (p: number) => void, invalid: (error: string) => void) {
    this.worker.onmessage = (e) => {
      const { id, error, data, pct, cacheDeadline, stamp, until } = e.data;
      const item = this.pending.get(id);
      if (error === "corrupt" || error === "purge") {
        invalid(error);
        return;
      }
      if (!item) return;
      if (
        !sameRun(item.stamp, stamp) ||
        item.stamp.generation !== this.generation
      ) {
        this.pending.delete(id);
        item.no(Error("cancelled"));
        return;
      }
      if (
        e.data.stage &&
        [
          "device.cache",
          "device.decode",
          "device.store",
          "device.open",
        ].includes(e.data.stage)
      ) {
        item.touch();
        this.stage?.(e.data.stage);
        return;
      }
      if (pct !== undefined) {
        item.touch();
        progress(pct);
        return;
      }
      this.pending.delete(id);
      if (error)
        return item.no(Object.assign(Error(error), { status: e.data.status }));
      if (Number.isFinite(cacheDeadline))
        this.cacheDeadline = Math.min(this.cacheDeadline, cacheDeadline);
      if (
        item.cmd !== "clear" &&
        (!Number.isFinite(until) ||
          Date.now() >= 1000 * Math.min(this.cacheDeadline, until))
      )
        return item.no(Error("expired"));
      if (item.cmd === "open" && !data.compact) this.activeSid = data.index.sid;
      item.yes(data);
    };
    const stopped = (e: Event) => {
      e.preventDefault();
      if (this.closed) return;
      this.close("worker");
      invalid("worker");
    };
    this.worker.addEventListener("error", stopped);
    this.worker.addEventListener("messageerror", stopped);
  }
  private abort(id: number, reason = "cancelled") {
    const item = this.pending.get(id);
    if (!item) return;
    this.pending.delete(id);
    this.worker.postMessage({
      cmd: "cancelRun",
      stamp: item.stamp,
      payload: { targetRun: item.stamp.runId },
    });
    item.no(Error(reason));
  }
  cancel() {
    for (const [id, item] of this.pending)
      if (["open", "connect", "directory", "renew"].includes(item.cmd))
        this.abort(id);
  }
  invalidate() {
    this.first = undefined;
    for (const id of this.pending.keys()) this.abort(id);
    this.membership = "";
    this.scopeRevision = null;
    this.generation++;
    this.worker.postMessage({
      cmd: "invalidate",
      generation: this.generation,
      payload: { reason: "stale" },
    });
  }
  close(reason = "cancelled") {
    this.first = undefined;
    this.closed = true;
    this.worker.terminate();
    for (const p of this.pending.values()) p.no(Error(reason));
    this.pending.clear();
  }
  call<T>(cmd: Command, value: unknown, signal?: AbortSignal) {
    if (cmd === "open" || cmd === "clear") this.first = undefined;
    if (this.closed || signal?.aborted)
      return Promise.reject<T>(Error("cancelled"));
    if (cmd === "connect" || cmd === "clear")
      this.revision = (value as Grant).revision;
    if (cmd === "scope") {
      const next = JSON.stringify(value);
      if (next !== this.membership) {
        this.generation++;
        this.membership = next;
        this.scopeRevision = crypto.randomUUID();
      }
    }
    const id = ++this.next;
    const stamp: Stamp = {
      origin: "device",
      runId: crypto.randomUUID(),
      generation: this.generation,
      policyRevision: this.revision,
      scopeRevision: this.scopeRevision,
    };
    return new Promise<T>((yes, no) => {
      const abort = () => this.abort(id);
      let timer: number;
      const touch = () => {
        clearTimeout(timer);
        timer = window.setTimeout(() => this.abort(id, "timeout"), 75000);
      };
      const detach = () => {
        clearTimeout(timer);
        signal?.removeEventListener("abort", abort);
      };
      touch();
      this.pending.set(id, {
        touch,
        cmd,
        stamp,
        yes: (v) => {
          detach();
          yes(v);
        },
        no: (e) => {
          detach();
          no(e);
        },
      });
      signal?.addEventListener("abort", abort, { once: true });
      try {
        this.worker.postMessage({ cmd, value, id, stamp });
      } catch {
        this.pending.delete(id);
        detach();
        no(Error("invalid"));
      }
    });
  }
  read: ReplayRead = <T>(path: string, signal: AbortSignal) => {
    const staged = this.first;
    if (staged?.frame.path === path) {
      this.first = undefined;
      if (
        !this.closed &&
        !signal.aborted &&
        Date.now() < Math.min(staged.until, this.cacheDeadline) * 1000
      )
        return Promise.resolve(staged.frame.page as T);
    }
    return this.call<T>("view", path, signal);
  };
}
type Reports = Map<string, Game[]>;
export function useDevice(
  scope: Scope | undefined,
  presets: Record<string, string[]> | undefined,
  route: string,
  activeMatch?: string,
  catalogRows?: PublicRoster[],
) {
  const approved = useRef<Grant | null>(null);
  const withdrawal = useRef<BroadcastChannel | null>(null);
  const [reference, pause] = useState<Link>();
  const [renewed, renew] = useState(false);
  const [eligible, enable] = useState(false),
    [prompt, ask] = useState(false);
  const [confirmed, allow] = useState(false),
    [list, setList] = useState<Directory>(),
    [query, commit] = useState<Query>(),
    [result, save] = useState<Open>(),
    [reports, record] = useState<Reports>(new Map()),
    [target, focus] = useState<Partial<Link>>({}),
    [busy, working] = useState(""),
    [percent, setPercent] = useState(0),
    [notice, tell] = useState(""),
    [limit, bound] = useState(0),
    [roles, setRoles] = useState<Record<string, string>>({}),
    [state, status] = useState("Access unverified"),
    [retained, retain] = useState<string[]>([]);
  const client = useRef<Client | null>(null),
    switching = useRef<AbortController | null>(null),
    expires = useRef(0),
    running = useRef(false),
    cancelled = useRef(false);
  const reset = () => {
    switching.current?.abort();
    switching.current = null;
    approved.current = null;
    pause(undefined);
    renew(false);
    ask(false);
    cancelled.current = true;
    client.current?.close();
    client.current = null;
    expires.current = 0;
    running.current = false;
    cached.current.clear();
    setRoles({});
    setList(undefined);
    commit(undefined);
    record(new Map());
    retain([]);
    save(undefined);
    focus({});
    working("");
    allow(false);
    tell("");
  };
  const stop = () => {
    reset();
    status("Consent required");
    tell("Device session ended.");
  };
  useEffect(() => {
    let mounted = true;
    get<Grant>("/device/access", AbortSignal.timeout(75000))
      .then((g) => {
        if (!mounted) return;
        const allowed = validGrant(g);
        enable(allowed);
        ask(allowed);
        if (allowed) approved.current = { ...g, material: null };
        status(allowed ? "Consent required" : "Permission restricted");
      })
      .catch(() => {
        if (mounted) status("Access unavailable");
      });
    const check = () => {
      if (
        expires.current &&
        Date.now() >=
          Math.min(expires.current, client.current?.cacheDeadline ?? Infinity) *
            1000
      ) {
        reset();
        status("Authorization expired");
      } else if (
        expires.current &&
        !document.hidden &&
        !running.current &&
        client.current &&
        !client.current.stopped &&
        expires.current * 1000 - Date.now() <= 30000 &&
        approved.current &&
        approved.current.cutoff > expires.current
      ) {
        void command("renew");
      }
    };
    const bus =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel("echocore-device");
    withdrawal.current = bus;
    if (bus)
      bus.onmessage = () => {
        if (approved.current) stop();
      };
    const timer = setInterval(check, 1000);
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", check);
    return () => {
      bus?.close();
      withdrawal.current = null;
      mounted = false;
      clearInterval(timer);
      window.removeEventListener("pagehide", stop);
      document.removeEventListener("visibilitychange", check);
      client.current?.close();
      client.current = null;
    };
  }, []);
  const [brands, setBrands] = useState<ReturnType<typeof localBrands>>({});
  const available = !!list;
  useLayoutEffect(() => {
    setBrands({});
    const reader = client.current;
    if (!available || !reader || !catalogRows?.length) return;
    const control = new AbortController();
    let timer: number;
    const match = async () => {
      const next = await reader.call<ReturnType<typeof localBrands>>(
        "directory",
        { catalog: catalogRows },
        control.signal,
      );
      if (control.signal.aborted || client.current !== reader) return;
      const until = Math.min(...Object.values(next).map((v) => v.until));
      if (!Number.isFinite(until) || until <= Date.now()) return;
      setBrands(next);
      timer = window.setTimeout(
        () => {
          setBrands({});
          void match().catch(() => {});
        },
        Math.min(2147483647, until - Date.now()),
      );
    };
    void match().catch(() => {});
    return () => {
      control.abort();
      clearTimeout(timer);
    };
  }, [catalogRows, available]);
  const options = useMemo(
    () => (list ? teamOptions(list, brands) : []),
    [list, brands],
  );
  const cached = useRef(new Set<string>());
  const calculate = (data: Reports) =>
    list && query && presets
      ? resolve(list, query, presets, data, limit, roles, cached.current)
      : undefined;
  const local = useMemo(
    () => calculate(reports),
    [list, query, presets, reports, limit, roles],
  );
  const linked = useMemo(
    () => (list && scope ? linkedScope(list, scope) : undefined),
    [scope, list],
  );
  const samples = useMemo(
    () => [...(local?.samples ?? []), ...(linked?.samples ?? [])],
    [local, linked],
  );
  const assignments = useMemo(() => {
    const module = forRoute(
      samples,
      route,
      query?.modules ?? scope?.request.modules,
    );
    if (
      route === "match/match-replay" &&
      target.round != null &&
      !module.some((a) => a.sid === target.sid && a.mapId === target.mapId)
    )
      return [
        ...module,
        ...samples.filter(
          (a) => a.sid === target.sid && a.mapId === target.mapId && !a.pending,
        ),
      ];
    return module;
  }, [samples, route, query, scope, target]);
  const ids = [...new Set(assignments.map((a) => a.sid))];
  const sid = ids.includes(target.sid ?? "")
    ? target.sid!
    : (ids.find((id) => !assignments.some((a) => a.sid === id && a.pending)) ??
      ids[0]);
  const ready = assignments.filter((a) => !a.pending);
  const maps =
    result?.index.sid === sid
      ? (result?.index.maps.filter((m) =>
          ready.some((a) => a.sid === sid && a.mapId === m.mapId),
        ) ?? [])
      : [];
  const map =
    maps.find((m) => m.mapId === target.mapId && sid === target.sid) ?? maps[0];
  const round =
    map?.rounds.find(
      (n) =>
        target.sid === sid && target.mapId === map.mapId && n === target.round,
    ) ?? map?.rounds[0];
  const apply = (q?: Query, frame?: InitialFrame) => {
    if (route === "lab" && reference) return;
    switching.current?.abort();
    if (list && !frame) client.current?.invalidate();
    pause(undefined);
    cached.current = new Set(reports.keys());
    if (list?.cached) cached.current.add(list.cached);
    commit(q);
    bound((q?.n ?? 0) * 2);
    focus(
      frame
        ? {
            sid: frame.page.matchId,
            mapId: frame.page.mapId,
            round: frame.page.roundId,
          }
        : {},
    );
    if (frame && client.current) {
      client.current.first = { frame, until: expires.current };
      save(frame.opened);
      retain(frame.opened.retained);
      setList((old) => old && { ...old, cached: frame.page.matchId });
    } else save(undefined);
    tell("");
    if (q?.role || Object.values(q?.cohorts ?? {}).some((c) => c.filters.role))
      void catalog()
        .then((c) => setRoles(c.roles))
        .catch(() =>
          tell("Role catalog unavailable. Role eligibility is unverified."),
        );
  };
  const authorized = () =>
    !!client.current &&
    !!approved.current &&
    Date.now() < Math.min(expires.current, client.current.cacheDeadline) * 1000;
  useLayoutEffect(
    () => () => switching.current?.abort(),
    [route, scope?.id, query],
  );
  async function switchMap(id: string, mapId: string) {
    const reader = client.current;
    if (
      !reader ||
      !authorized() ||
      (running.current && !switching.current) ||
      !ready.some((a) => a.sid === id && a.mapId === mapId)
    )
      return false;
    switching.current?.abort();
    const controller = new AbortController();
    switching.current = controller;
    running.current = true;
    working("switch");
    document.dispatchEvent(new Event("echocore-pause"));
    const { signal } = controller;
    try {
      const opened = await reader.call<Open>(
        "open",
        { sid: id, compact: false },
        signal,
      );
      const game = opened.index.maps.find((m) => m.mapId === mapId);
      if (opened.index.sid !== id || !game) throw Error("Wrong map");
      const frame = await stageWindow(reader, opened, game, signal);
      if (reader !== client.current || signal.aborted || !authorized())
        return false;
      reader.first = { frame, until: expires.current };
      evidence.memory.position = undefined;
      record((old) => new Map(old).set(id, opened.index.maps));
      retain(opened.retained);
      save(opened);
      pick({ sid: id, mapId, round: frame.page.roundId });
      return true;
    } catch {
      if (!signal.aborted && reader === client.current) {
        if (!authorized()) reset();
        else tell("Could not open the requested map. Try again.");
      }
      return false;
    } finally {
      if (switching.current === controller) {
        switching.current = null;
        running.current = false;
        working("");
      }
    }
  }
  function createClient() {
    const current = new Client(setPercent, (error) => {
      if (current !== client.current) return;
      // Keep only the authorized directory and draft for a new connection.
      // A terminated Worker owns no reusable series or analytical index.
      if (error === "worker" && current.stage && authorized()) {
        cached.current.clear();
        record(new Map());
        retain([]);
        save(undefined);
        tell("Device processing stopped. Retry preparation to reconnect.");
        return;
      }
      if (error !== "worker") withdrawal.current?.postMessage("withdraw");
      reset();
      status("Consent required");
      tell(
        error === "worker"
          ? "Device processing stopped. Reopen the directory to restore authorized data."
          : reasons[error],
      );
    });
    return current;
  }
  async function directoryFor(
    reader: Client,
    grant: Grant,
    signal?: AbortSignal,
  ) {
    const directory = await reader.call<Directory>("connect", grant, signal);
    while (directory.series.length < directory.total) {
      if (cancelled.current || reader !== client.current)
        throw Error("cancelled");
      const more = await reader.call<Directory["series"]>(
        "directory",
        directory.series.length,
        signal,
      );
      if (!more.length) throw Error("invalid");
      directory.series.push(...more);
    }
    if (directory.series.length !== directory.total) throw Error("invalid");
    return directory;
  }
  async function prepare(
    request: Query,
    serverIds: string[],
    run: ReturnType<Preparation<Ready>["begin"]>,
  ) {
    const old = client.current;
    if (!list || !old || !presets || !authorized() || running.current)
      throw Error("Unavailable");
    let reconnect = old.stopped;
    const reader = reconnect ? createClient() : old;
    if (reconnect) {
      reader.cacheDeadline = old.cacheDeadline;
      client.current = reader;
    }
    const previous = { current: assignments, universe: samples };
    const data = new Map(reports);
    document.dispatchEvent(new Event("echocore-pause"));
    running.current = true;
    working("prepare");
    reader.stage = run.stage;
    async function access() {
      run.stage("device.grant");
      const grant = await get<Grant>(
        "/device/access",
        preparationSignal(run.signal),
      );
      const consent = approved.current;
      if (
        reader !== client.current ||
        !authorized() ||
        !consent ||
        !validGrant(grant) ||
        grant.namespace !== consent.namespace ||
        grant.revision !== consent.revision ||
        grant.audience !== consent.audience ||
        grant.cutoff !== consent.cutoff
      )
        throw Error("expired");
      return grant;
    }
    // Renew only at a command boundary. A renewal must not extend cache rights.
    const guarded: import("./transport").Reader = {
      async call<T>(cmd: Command, value: unknown, signal?: AbortSignal) {
        run.signal.throwIfAborted();
        if (
          cmd === "open" &&
          expires.current * 1000 - Date.now() <= 75000 &&
          approved.current &&
          approved.current.cutoff > expires.current
        ) {
          const grant = await access();
          await reader!.call("renew", grant, signal);
          run.signal.throwIfAborted();
          if (reader !== client.current || !authorized())
            throw Error("expired");
          expires.current = Math.min(grant.until, grant.cacheUntil);
          run.stage("device.open");
        }
        return reader!.call<T>(cmd, value, signal);
      },
    };
    try {
      if (reconnect) {
        const grant = await access();
        const directory = await directoryFor(reader, grant, run.signal);
        run.signal.throwIfAborted();
        if (client.current !== reader || !authorized()) throw Error("expired");
        if (JSON.stringify(directory.series) !== JSON.stringify(list.series))
          throw Error("Scope changed");
        expires.current = Math.min(grant.until, grant.cacheUntil);
        reconnect = false;
        tell("");
      }
      const roleMap = Object.values(request.cohorts ?? {}).some(
        (c) => c.filters.role,
      )
        ? (await catalog()).roles
        : {};
      run.signal.throwIfAborted();
      const known = new Set(data.keys());
      if (list.cached) known.add(list.cached);
      const frame = await stageDevice(
        guarded,
        run.signal,
        () =>
          resolve(list, request, presets, data, 2 * request.n, roleMap, known)
            .samples,
        data,
        serverIds,
        run,
        // Start Analysis requests findings across every selected membership.
        // Directory summaries alone cannot establish a tactical opportunity.
        () => true,
      );
      if (client.current !== reader || !authorized()) throw Error("expired");
      run.signal.throwIfAborted();
      record(data);
      setRoles(roleMap);
      return frame;
    } catch (error) {
      if (reconnect) reader.close();
      if (
        reader === client.current &&
        error instanceof Error &&
        ["expired", "rights", "401", "403"].includes(error.message)
      )
        stop();
      if (reader === client.current && !reader.stopped && authorized()) {
        // Keep only completed, permission-bound products for a bounded retry.
        if (data.size > reports.size) record(data);
        if (reader.activeSid !== result?.index.sid) save(undefined);
        // Restore the old membership in queue order without holding the error UI open.
        void reader.call("scope", previous).catch((e) => {
          if (reader === client.current && e.message === "expired") stop();
        });
      }
      throw error;
    } finally {
      reader.stage = undefined;
      if (reader === client.current) {
        running.current = false;
        working("");
      }
    }
  }
  const pick = (value: Partial<Link>) => {
    if (
      route === "lab" &&
      reference &&
      (value.sid !== reference.sid ||
        value.mapId !== reference.mapId ||
        value.round !== reference.round)
    )
      return;
    pause(undefined);
    focus(value);
    tell("");
  };
  const evidence = useEvidence(
    route,
    JSON.stringify([scope?.id, query]),
    client.current,
    samples,
    reports,
    target,
    pick,
    reference,
    pause,
    activeMatch,
  );
  const visit = evidence.visit;
  const fullReplay =
    route.startsWith("match/") ||
    route.startsWith("tactical") ||
    [
      "match",
      "overview",
      "team",
      "player",
      "opponent",
      "agents",
      "economy",
    ].includes(route);
  const command = async (
    cmd: "connect" | "renew" | "clear" | "open" | "batch" | "search",
    file?: File,
    destination?: Partial<Link>,
  ) => {
    if (
      route === "lab" &&
      reference &&
      ["open", "search", "batch"].includes(cmd)
    )
      return;
    if (running.current || (!approved.current && cmd !== "clear")) return;
    running.current = true;
    cancelled.current = false;
    if (cmd !== "renew") {
      working(cmd);
      setPercent(0);
      tell("");
    } else {
      working("renew");
      renew(false);
    }
    let current: Client | undefined;
    try {
      if (
        !window.isSecureContext ||
        !window.indexedDB ||
        !window.Worker ||
        !window.CompressionStream ||
        !window.DecompressionStream ||
        !crypto.subtle
      )
        throw Error("browser");
      current = client.current ?? createClient();
      client.current = current;
      const grant = await get<Grant>(
        "/device/access",
        AbortSignal.timeout(75000),
      );
      if (client.current !== current) return;
      if (cmd === "clear") {
        withdrawal.current?.postMessage("withdraw");
        await current.call("clear", grant);
        reset();
        status(grant.enabled ? "Consent required" : "Permission restricted");
        tell("Device cache deleted for this access code.");
        return;
      }
      const consent = approved.current;
      if (
        !consent ||
        !validGrant(grant) ||
        grant.namespace !== consent.namespace ||
        grant.revision !== consent.revision ||
        grant.audience !== consent.audience ||
        grant.cutoff !== consent.cutoff
      )
        throw Error("expired");
      expires.current = Math.min(grant.until, grant.cacheUntil);
      if (cancelled.current) throw Error("cancelled");
      if (cmd === "connect") {
        const directory = await directoryFor(current, grant);
        if (current === client.current) {
          setList(directory);
          status("Authorized");
        }
        return;
      }
      await current.call("renew", grant);
      if (cmd === "renew") {
        if (client.current === current) renew(true);
        return;
      }
      const data = new Map(reports);
      let next = assignments,
        used = 0,
        last = "";
      while (!cancelled.current) {
        const id =
          cmd === "open"
            ? (destination?.sid ?? sid)
            : nextInput(next, data, list?.cached, cmd === "search");
        if (!id) break;
        if (used++ >= 10) {
          tell(
            "Device batch limit reached. Review this batch before continuing. Up to ten compact histories are retained.",
          );
          break;
        }
        if (current !== client.current) return;
        working(id);
        setPercent(0);
        await current.call("scope", next);
        if (cancelled.current) throw Error("cancelled");
        const opened = await current.call<Open>("open", {
          sid: id,
          file,
          compact: cmd === "open" && !fullReplay,
        });
        if (current !== client.current) return;
        if (cancelled.current) throw Error("cancelled");
        if (opened.index.sid !== id) throw Error("invalid");
        if (destination) {
          if (!opened.index.maps.some((m) => m.mapId === destination.mapId))
            throw Error("invalid");
          pick(destination);
        }
        data.set(id, opened.index.maps);
        record(new Map(data));
        if (!opened.compact)
          setList((old) => (old ? { ...old, cached: id } : old));
        retain(opened.retained);
        last = id;
        save(opened);
        next = forRoute(
          [...(calculate(data)?.samples ?? []), ...(linked?.samples ?? [])],
          route,
          query?.modules ?? scope?.request.modules,
        );
        if (cmd === "open") break;
      }
      if (cancelled.current) throw Error("cancelled");
      if (last && cmd !== "open") focus({ sid: last });
    } catch (e) {
      if (current && client.current !== current) return;
      const code = e instanceof Error ? e.message : "";
      if (cmd === "connect") status("Directory unavailable");
      if (cmd === "renew" || ["expired", "401", "rights"].includes(code)) {
        reset();
        status("Permission restricted");
      }
      tell(
        reasons[code] ??
          (code === "cancelled"
            ? "Processing cancelled. Resume from verified data."
            : code === "browser"
              ? "Secure browser storage and compression streams are required."
              : "Could not process the selected source. Check storage or retry."),
      );
    } finally {
      if (!current || current === client.current) {
        working("");
        running.current = false;
      }
    }
  };
  const shouldLoad = fullReplay || (route === "data" && !reports.has(sid));
  useLayoutEffect(() => {
    if (!list || busy || !client.current || client.current.stopped) return;
    const c = client.current;
    void c
      .call("scope", { current: assignments, universe: samples })
      .catch((e) => {
        if (e.message !== "cancelled" && c === client.current) stop();
      });
    if (notice) return;
    if (assignments.some((a) => a.pending)) void command("search");
    else if (
      shouldLoad &&
      sid &&
      (result?.index.sid !== sid || (result?.compact && fullReplay))
    )
      void command("open");
  }, [
    list,
    assignments,
    sid,
    busy,
    notice,
    shouldLoad,
    result,
    local,
    fullReplay,
  ]);
  return {
    eligible,
    prompt,
    confirmed,
    reference,
    renewed,
    exitRehearsal: () => pause(undefined),
    rehearse: (link: Link) => {
      pick(link);
      pause(link);
      location.hash = "analysis/lab";
    },
    decline: () => {
      ask(false);
      approved.current = null;
      status("Consent declined");
    },
    review: async () => {
      if (running.current) return;
      try {
        const g = await get<Grant>(
          "/device/access",
          AbortSignal.timeout(75000),
        );
        if (!validGrant(g)) throw Error();
        enable(true);
        approved.current = { ...g, material: null };
        ask(true);
        tell("");
      } catch {
        status("Access unavailable");
        enable(false);
      }
    },
    accept: () => {
      if (!approved.current) return;
      ask(false);
      allow(true);
      status("Checking authorization");
      void command("connect");
    },
    withdraw: () => {
      withdrawal.current?.postMessage("withdraw");
      reset();
      status("Consent withdrawn");
      void command("clear");
    },
    state,
    list,
    options,
    query,
    filters: query ?? (scope && { custom: [], ...scope.request }),
    local,
    linked,
    samples,
    assignments,
    ids,
    ready,
    apply,
    authorized,
    prepare,
    switchMap,
    pick: (v: Partial<Link>) => {
      if (route === "lab" && reference) return;
      if (v.sid !== sid || v.mapId !== map?.mapId || v.round !== round)
        evidence.memory.position = undefined;
      pick(v);
    },
    visit,
    evidence,
    sid,
    maps,
    map,
    round,
    target,
    reports,
    retained,
    result,
    client: client.current,
    command,
    busy,
    notice,
    percent,
    stop,
    reset,
    expand: () => bound(limit + 2 * (query?.n ?? 1)),
    cancel: () => {
      switching.current?.abort();
      cancelled.current = true;
      client.current?.cancel();
    },
  };
}
export type Workspace = ReturnType<typeof useDevice>;
