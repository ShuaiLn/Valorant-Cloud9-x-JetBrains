import { boundedRequest } from "./envelope";
import {
  activeVault,
  bindVault,
  retireVault,
  retireDenied,
} from "../state/retention";
import {
  receipt,
  consentMatches,
  rememberConsent,
  forgetConsent,
} from "../state/consent";
import { sameRun, type Stamp, type Command } from "./transport";
import { useEffect, useState, useRef } from "react";
import { useMemo, useLayoutEffect } from "react";
import {
  nextInput,
  sourceId,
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
  expired: "Reconnect GRID to continue.",
  integrity:
    "The GRID file failed verification. Check that the original file is available before retrying.",
  storage: "Insufficient browser storage. Free space or clear this cache.",
  corrupt: "Cache validation failed. Reload GRID to restore the directory.",
  purge: "Cache validation failed. Delete the device cache before retrying.",
  source: "GRID data is unavailable. Check your connection and retry.",
  quota:
    "Source limit reached. Wait for the quota reset or import a matching local file.",
  rights: "License revision changed. Review permissions before continuing.",
  invalid: "Unsupported or conflicting historical evidence. No replay loaded.",
};
class Client {
  stage?: (stage: PreparationStage) => void;
  units?: (completed: number, total: number) => void;
  first?: { frame: InitialFrame; until: number };
  activeSid?: string;
  cacheDeadline = Infinity;
  private worker = new Worker(
    new URL("../../device-worker.ts", import.meta.url),
    {
      type: "module",
    },
  );
  private readonly releaseHandlers: () => void;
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
      if (!item) return;
      if (
        !sameRun(item.stamp, stamp) ||
        item.stamp.generation !== this.generation
      ) {
        this.pending.delete(id);
        item.no(Error("cancelled"));
        return;
      }
      if (e.data.units) {
        const { completed, total } = e.data.units;
        if (
          Number.isSafeInteger(completed) &&
          total === 5 &&
          completed >= 1 &&
          completed <= total
        ) {
          item.touch();
          this.units?.(completed, total);
        }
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
      if (error) {
        item.no(Object.assign(Error(error), { status: e.data.status }));
        if (["missing", "expired", "corrupt", "purge"].includes(error))
          invalid(error);
        return;
      }
      if (Number.isFinite(cacheDeadline))
        this.cacheDeadline = Math.min(this.cacheDeadline, cacheDeadline);
      if (
        item.cmd !== "clear" &&
        (!Number.isFinite(until) ||
          Date.now() >= 1000 * Math.min(this.cacheDeadline, until))
      ) {
        item.no(Error("expired"));
        invalid("expired");
        return;
      }
      if (item.cmd === "open" && !data.compact && !data.swap)
        this.activeSid = data.index.sid;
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
    this.releaseHandlers = () => {
      this.worker.onmessage = null;
      this.worker.removeEventListener("error", stopped);
      this.worker.removeEventListener("messageerror", stopped);
    };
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
  localOnly = false;
  interruptReads() {
    this.first = undefined;
    for (const id of this.pending.keys()) this.abort(id);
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
    if (this.closed) return;
    this.closed = true;
    this.releaseHandlers();
    this.worker.terminate();
    for (const p of this.pending.values()) p.no(Error(reason));
    this.pending.clear();
  }
  call<T>(cmd: Command, value: unknown, signal?: AbortSignal) {
    if (cmd === "swap" && !(value as { drop?: boolean }).drop)
      return this.dispatch<T>(cmd, value, signal).then((data) => {
        this.activeSid = (value as { sid: string }).sid;
        return data;
      });
    return this.dispatch<T>(cmd, value, signal);
  }
  private dispatch<T>(cmd: Command, value: unknown, signal?: AbortSignal) {
    if (this.localOnly && (cmd === "connect" || cmd === "open"))
      value = { ...(value as object), localOnly: true };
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
      const deadline = performance.now() + 75000;
      const touch = () => {
        clearTimeout(timer);
        timer = window.setTimeout(
          () => this.abort(id, "timeout"),
          Math.max(0, deadline - performance.now()),
        );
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
        this.worker.postMessage(boundedRequest({ cmd, value, id, stamp }));
      } catch (error) {
        this.pending.delete(id);
        detach();
        no(
          Error(
            error instanceof Error && error.message === "storage"
              ? "storage"
              : "invalid",
          ),
        );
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
  activeMatch: string | undefined,
  catalogRows: PublicRoster[] | undefined,
  binding: string,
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
    [target, focus] = useState<
      Partial<Link> & { team?: string; analysisOnly?: boolean }
    >({}),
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
  const [phase, transition] = useState<
    | "initializing"
    | "suspended"
    | "consent"
    | "loading"
    | "ready"
    | "recovering"
    | "unavailable"
    | "reconnect"
    | "revoked"
    | "idle"
  >("initializing");
  const [progress, measure] = useState<number>();
  const [loadingStage, labelStage] = useState("Checking GRID access");
  const [gridFailure, failGrid] = useState("");
  const [paused, pauseGrid] = useState(false);
  const [recovering, interrupt] = useState(false);
  const reloadOwner = useRef(false);
  const operation = useRef<AbortController | null>(null);
  const selectionVersion = useRef(0);
  const retryAt = useRef(0);
  const repairs = useRef<number[]>([]);
  const checking = useRef(false);
  const renewOwner = useRef<AbortController | null>(null);
  const renewal = useRef<Promise<void> | null>(null);
  const reset = () => {
    repairOwner.current?.abort();
    repairOwner.current = null;
    setRepairing(false);
    setAutomatic(false);
    resume.current = undefined;
    operation.current?.abort();
    operation.current = null;
    renewOwner.current?.abort();
    renewOwner.current = null;
    transition("idle");
    interrupt(false);
    pauseGrid(false);
    failGrid("");
    repairs.current = [];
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
  const purge = () => {
    const tag = activeVault();
    if (tag) withdrawal.current?.postMessage(tag);
    return retireVault(tag);
  };
  const stop = (remote = false) => {
    if (!remote) void purge();
    forgetConsent();
    reset();
    enable(false);
    transition("revoked");
    status("Access revoked");
  };

  // Only acknowledged grants may advance the clock. Network failure leaves
  // the previous grant usable until its actual deadline.
  function refresh(reader: Client, manual = false) {
    if (renewOwner.current) return renewal.current;
    const task = renewGrant(reader, manual);
    renewal.current = task;
    return task;
  }
  async function renewGrant(reader: Client, manual: boolean) {
    if (renewOwner.current || operation.current || running.current) return;
    const owner = new AbortController();
    renewOwner.current = owner;
    try {
      const g = await get<Grant>(
        "/device/access",
        AbortSignal.any([owner.signal, AbortSignal.timeout(20000)]),
      );
      if (owner.signal.aborted || reader !== client.current) return;
      if (!matches(g)) return stop();
      await reader.call("renew", g, owner.signal);
      if (reader !== client.current || owner.signal.aborted) return;
      expires.current = g.until;
      retryAt.current = Date.now() + 15000;
      if (manual) renew(true);
    } catch (error) {
      if (owner.signal.aborted || reader !== client.current) return;
      if (denied(error)) return stop();
      retryAt.current = Date.now() + 20000;
      if (!authorized() || reader.stopped) void lifecycle.current.restore();
    } finally {
      if (renewOwner.current === owner) renewOwner.current = null;
    }
  }

  function matches(g: Grant) {
    const consent = approved.current;
    return (
      validGrant(g) &&
      !!consent &&
      g.namespace === consent.namespace &&
      g.revision === consent.revision &&
      g.audience === consent.audience &&
      g.cutoff === consent.cutoff
    );
  }
  function denied(error: unknown) {
    return (
      error instanceof Error && ["401", "403", "rights"].includes(error.message)
    );
  }

  // One owner across bootstrap, consent, retries and automatic repair.
  // Discard projections when the lease lapses, keeping just the user's intent.
  async function restore(
    mode: "startup" | "accept" | "recover" | "review" | "manual" = "recover",
  ) {
    if (operation.current) return;
    const owner = new AbortController();
    operation.current = owner;
    labelStage("Checking GRID access");
    failGrid("");
    renewOwner.current?.abort();
    renewOwner.current = null;
    const signal = AbortSignal.any([owner.signal, AbortSignal.timeout(75000)]);
    const version = selectionVersion.current;
    const accepted = mode === "accept" || confirmed;
    if (
      query &&
      mode !== "startup" &&
      !resume.current &&
      client.current &&
      result
    ) {
      resume.current = {
        version,
        reader: client.current,
        position: evidence.memory.position,
        top: window.scrollY,
        control: document.activeElement?.getAttribute("aria-label"),
      };
      document.dispatchEvent(new Event("echocore-pause"));
    }
    const previous = approved.current;
    const keepDraftDirectory =
      busy === "prepare" && !query && authorized() && !document.hidden;
    const priorDeadline =
      Math.min(expires.current, client.current?.cacheDeadline ?? Infinity) *
      1000;
    const conceal = keepDraftDirectory
      ? window.setTimeout(
          () => {
            if (operation.current === owner) setList(undefined);
          },
          Math.max(0, priorDeadline - Date.now()),
        )
      : undefined;
    transition(
      mode === "startup" ? "initializing" : accepted ? "recovering" : "loading",
    );
    ask(false);
    measure(undefined);
    tell("");
    status("Checking authorization");
    switching.current?.abort();
    switching.current = null;
    client.current?.close();
    client.current = null;
    expires.current = 0;
    running.current = false;
    cancelled.current = false;
    working("");
    cached.current.clear();
    record(new Map());
    retain([]);
    save(undefined);
    if (!keepDraftDirectory) setList(undefined);
    // A background tab must not keep touching an idle server session.
    if (mode === "recover" && document.hidden) {
      operation.current = null;
      transition("suspended");
      return;
    }
    // A Worker which starts successfully but immediately dies must not
    // initiate a perpetual sequence of fresh connections.
    const now = Date.now();
    repairs.current =
      mode === "recover"
        ? repairs.current.filter((time) => time > now - 60000)
        : [];
    if (repairs.current.length >= 2) {
      if (accepted && query) {
        failGrid("worker");
        interrupt(true);
      }
      clearTimeout(conceal);
      operation.current = null;
      setList(undefined);
      status("Directory unavailable");
      transition("unavailable");
      return;
    }
    if (mode === "recover") repairs.current.push(now);
    let granted = false;
    try {
      let grant: Grant | undefined;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          signal.throwIfAborted();
          if (!grant || grant.until * 1000 <= Date.now() + 30000) {
            grant = await get<Grant>(
              "/device/access",
              AbortSignal.any([signal, AbortSignal.timeout(20000)]),
            );
          }
          signal.throwIfAborted();
          if (!validGrant(grant)) {
            const remembered =
              grant?.enabled === false &&
              consentMatches(await receipt(binding, grant));
            signal.throwIfAborted();
            if (!activeVault() && grant?.enabled === false)
              void retireDenied(grant.namespace);
            if (accepted || previous || remembered) return stop();
            enable(false);
            status("Permission restricted");
            transition(mode === "review" ? "revoked" : "idle");
            return;
          }
          if (previous && !matches(grant)) return stop();
          const id = await receipt(binding, grant);
          signal.throwIfAborted();
          approved.current = { ...grant, material: null };
          enable(true);
          if (!accepted && !consentMatches(id)) {
            ask(true);
            transition("consent");
            status("Consent required");
            return;
          }
          if (accepted) rememberConsent(id);
          granted = true;
          allow(true);
          transition(mode === "recover" ? "recovering" : "loading");
          status("Loading GRID");
          if (
            !window.isSecureContext ||
            !window.indexedDB ||
            !window.Worker ||
            !window.CompressionStream ||
            !window.DecompressionStream
          )
            throw Error("browser");
          await bindVault(grant.namespace, signal);
          signal.throwIfAborted();
          const reader = createClient();
          reader.localOnly = mode === "recover" && !!query;
          client.current = reader;
          labelStage("Checking GRID directory");
          reader.units = (done, total) => {
            if (owner === operation.current && reader === client.current) {
              measure((100 * done) / total);
              labelStage("Verified GRID files - " + done + " of " + total);
            }
          };
          const directory = await directoryFor(reader, grant, signal);
          signal.throwIfAborted();
          measure(undefined);
          labelStage("Validating GRID data");
          const data: Reports = new Map();
          let opened: Open | undefined;
          if (
            mode !== "startup" &&
            query &&
            presets &&
            version === selectionVersion.current
          ) {
            // Rebuild only the committed selection. Resolve filters again
            // against the pinned directory before restoring any series.
            const known = new Set(directory.cached ? [directory.cached] : []);
            const members = () =>
              resolve(directory, query, presets, data, limit, roles, known)
                .samples;
            const frame = await stageDevice(
              reader,
              signal,
              members,
              data,
              [],
              {
                resolve: () => {},
                record: () => measure(undefined),
                stage: () => measure(undefined),
              },
              () => true,
              target.sid ? { ...target, patch: map?.patch } : undefined,
            );
            opened = frame?.opened;
          }
          signal.throwIfAborted();
          if (reader !== client.current || reader.stopped)
            throw Error("worker");
          if (Date.now() >= 1000 * Math.min(grant.until, reader.cacheDeadline))
            throw Error("expired");
          reader.localOnly = false;
          expires.current = grant.until;
          retryAt.current = 0;
          cached.current = new Set(data.keys());
          if (directory.cached) cached.current.add(directory.cached);
          if (version !== selectionVersion.current) {
            data.clear();
            opened = undefined;
            reader.invalidate();
          }
          record(data);
          save(opened);
          retain(opened?.retained ?? []);
          setList(directory);
          status("Authorized");
          if (resume.current?.version === selectionVersion.current) {
            restoreView(resume.current);
          }
          interrupt(false);
          pauseGrid(false);
          transition("ready");
          return;
        } catch (error) {
          if (owner.signal.aborted) return;
          client.current?.close();
          client.current = null;
          measure(undefined);
          if (denied(error)) return stop();
          const code = error instanceof Error ? error.message : "";
          if (
            attempt ||
            signal.aborted ||
            [
              "quota",
              "missing",
              "access",
              "purge",
              "browser",
              "storage",
              "integrity",
            ].includes(code)
          )
            throw error;
        }
      }
    } catch (error) {
      if (owner.signal.aborted) return;
      const reason = error instanceof Error ? error.message : "";
      failGrid(reason);
      if (accepted && query && granted && version === selectionVersion.current)
        interrupt(true);
      setList(undefined);
      status(granted ? "Directory unavailable" : "Access unavailable");
      transition(granted || accepted ? "unavailable" : "reconnect");
    } finally {
      clearTimeout(conceal);
      if (operation.current === owner) operation.current = null;
    }
  }
  const repairOwner = useRef<AbortController | null>(null);
  const [repairing, setRepairing] = useState(false);
  const [automatic, setAutomatic] = useState(false);
  const resume = useRef<
    | {
        version: number;
        reader: Client;
        position: import("../state/replay").Position | undefined;
        top: number;
        control?: string | null;
      }
    | undefined
  >(undefined);
  function restoreView(context: NonNullable<typeof resume.current>) {
    evidence.memory.position = context.position;
    resume.current = undefined;
    requestAnimationFrame(() => {
      if (
        context.version !== selectionVersion.current ||
        resume.current ||
        !authorized()
      )
        return;
      if (context.control && document.activeElement === document.body) {
        const controls = document.querySelectorAll<HTMLElement>(
          '[aria-label="' + CSS.escape(context.control) + '"]',
        );
        if (controls.length === 1) controls[0].focus({ preventScroll: true });
      }
      window.scrollTo(0, context.top);
    });
  }
  async function repair(auto = false) {
    if (
      repairOwner.current ||
      operation.current ||
      !query ||
      !confirmed ||
      !approved.current
    )
      return;
    const context = resume.current;
    const reader = client.current;
    if (
      !reader ||
      reader.stopped ||
      !context ||
      context.reader !== reader ||
      context.version !== selectionVersion.current
    )
      return restore(auto ? "recover" : "manual");
    const owner = new AbortController();
    const signal = AbortSignal.any([owner.signal, AbortSignal.timeout(75000)]);
    repairOwner.current = owner;
    setRepairing(true);
    setAutomatic(auto);
    labelStage("Checking GRID access");
    measure(undefined);
    try {
      const grant = await get<Grant>("/device/access", signal);
      if (reader !== client.current || owner.signal.aborted) return;
      if (!matches(grant)) return stop();
      await reader.call("renew", grant, signal);
      expires.current = grant.until;
      labelStage("Restoring GRID data");
      const checked = await reader.call<{ sid: string; version: string }>(
        "repair",
        { sid, mapId: map?.mapId, round, localOnly: auto },
        signal,
      );
      signal.throwIfAborted();
      if (
        checked.sid !== sid ||
        checked.version !== result?.index.version ||
        !authorized() ||
        reader !== client.current ||
        selectionVersion.current !== context.version
      )
        throw Error("cancelled");
      // A verified operation ends the consecutive failed-connection window.
      repairs.current = [];
      restoreView(context);
      interrupt(false);
      pauseGrid(false);
      failGrid("");
      transition("ready");
    } catch (error) {
      if (owner.signal.aborted || reader !== client.current) return;
      if (denied(error)) return stop();
      const reason = error instanceof Error ? error.message : "";
      if (
        reason === "expired" ||
        reason === "worker" ||
        reader.stopped ||
        (reason === "missing" && !auto)
      ) {
        return restore(auto ? "recover" : "manual");
      }
      failGrid(auto && reason === "missing" ? "" : reason || "unavailable");
      interrupt(true);
    } finally {
      if (repairOwner.current === owner) {
        repairOwner.current = null;
        setRepairing(false);
        setAutomatic(false);
      }
    }
  }
  function lost() {
    if (
      repairOwner.current ||
      operation.current ||
      recovering ||
      resume.current
    )
      return;
    const reader = client.current;
    if (
      !reader ||
      !query ||
      !confirmed ||
      !result ||
      reader.stopped ||
      !authorized()
    )
      return void restore();
    document.dispatchEvent(new Event("echocore-pause"));
    switching.current?.abort();
    reader.interruptReads();
    resume.current = {
      version: selectionVersion.current,
      reader,
      position: evidence.memory.position,
      top: window.scrollY,
      control: document.activeElement?.getAttribute("aria-label"),
    };
    interrupt(true);
    pauseGrid(false);
    failGrid("");
    void repair(true);
  }
  const lifecycle = useRef({ restore, check, lost });
  useLayoutEffect(() => {
    lifecycle.current = { restore, check, lost };
  });
  const lastProbe = useRef(0);
  function check(force = false) {
    if (approved.current && approved.current.cutoff * 1000 <= Date.now())
      return stop();
    if (operation.current || repairOwner.current) return;
    if (recovering) {
      if (
        expires.current &&
        Date.now() >= expires.current * 1000 &&
        client.current
      )
        void refresh(client.current);
      return;
    }
    if (
      force &&
      (phase === "unavailable" ||
        phase === "reconnect" ||
        phase === "suspended")
    ) {
      void restore();
      return;
    }
    const reader = client.current;
    if (!reader || !approved.current || !expires.current) return;
    if (!authorized()) {
      void restore();
      return;
    }
    if (
      document.hidden ||
      running.current ||
      renewOwner.current ||
      checking.current
    )
      return;
    const now = Date.now();
    if (
      (force || now >= retryAt.current) &&
      expires.current * 1000 - now <= 90000 &&
      approved.current.cutoff > expires.current
    ) {
      void refresh(reader);
    } else if (force || now - lastProbe.current >= 30000) {
      lastProbe.current = now;
      checking.current = true;
      const version = selectionVersion.current;
      const timeout = AbortSignal.timeout(12000);
      void reader
        .call<boolean>("health", { deep: force }, timeout)
        .then((ok) => {
          if (
            !ok &&
            reader === client.current &&
            version === selectionVersion.current &&
            !running.current
          )
            lifecycle.current.lost();
        })
        .catch((e) => {
          if (
            reader === client.current &&
            version === selectionVersion.current &&
            !running.current &&
            (e.message !== "cancelled" || timeout.aborted || reader.stopped)
          )
            void lifecycle.current.restore();
        })
        .finally(() => {
          checking.current = false;
        });
    }
  }
  useEffect(() => {
    const bus =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel("echocore-device");
    withdrawal.current = bus;
    if (bus)
      bus.onmessage = (event) => {
        if (event.data && event.data === activeVault()) stop(true);
      };
    const resume = () => {
      if (!document.hidden) lifecycle.current.check(true);
    };
    const timer = setInterval(() => lifecycle.current.check(), 1000);
    window.addEventListener("online", resume);
    document.addEventListener("visibilitychange", resume);
    void restore("startup");
    const dispose = () => {
      repairOwner.current?.abort();
      operation.current?.abort();
      renewOwner.current?.abort();
      client.current?.close();
      client.current = null;
    };
    window.addEventListener("pagehide", dispose);
    return () => {
      bus?.close();
      withdrawal.current = null;
      clearInterval(timer);
      window.removeEventListener("online", resume);
      window.removeEventListener("pagehide", dispose);
      document.removeEventListener("visibilitychange", resume);
      dispose();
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
  const sid = target.sid
    ? target.sid
    : (ids.find((id) => !assignments.some((a) => a.sid === id && a.pending)) ??
      ids[0]);
  const ready = assignments.filter((a) => !a.pending);
  const maps =
    result?.index.sid === sid
      ? (result?.index.maps.filter((m) =>
          ready.some((a) => a.sid === sid && a.mapId === m.mapId),
        ) ?? [])
      : [];
  const map = target.mapId
    ? maps.find((m) => m.mapId === target.mapId && sid === target.sid)
    : maps[0];
  const round =
    map?.rounds.find(
      (n) =>
        target.sid === sid && target.mapId === map.mapId && n === target.round,
    ) ?? map?.rounds[0];
  const apply = (q?: Query, frame?: InitialFrame) => {
    if (route === "lab" && reference) return;
    switching.current?.abort();
    selectionVersion.current++;
    resume.current = undefined;
    repairOwner.current?.abort();
    interrupt(false);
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
      repairs.current = [];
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
  async function switchMap(
    id: string,
    mapId: string,
    intent?: AbortSignal,
    team?: string,
  ) {
    const reader = client.current;
    if (
      !reader ||
      !authorized() ||
      recovering ||
      repairOwner.current ||
      operation.current ||
      (running.current && !switching.current) ||
      !ready.some(
        (a) => a.sid === id && a.mapId === mapId && (!team || team === a.team),
      )
    )
      return false;
    switching.current?.abort();
    const controller = new AbortController();
    switching.current = controller;
    running.current = true;
    working("switch");
    document.dispatchEvent(new Event("echocore-pause"));
    const signal = intent
      ? AbortSignal.any([controller.signal, intent])
      : controller.signal;
    const revision = selectionVersion.current;
    const expected = list?.series
      .find((s) => s.id === id)
      ?.maps.find((m) => m.mapId === mapId);
    try {
      const opened = await reader.call<Open>(
        "open",
        { sid: id, compact: false, defer: true },
        signal,
      );
      const game = opened.index.maps.find((m) => m.mapId === mapId);
      if (
        opened.index.sid !== id ||
        !game ||
        !expected ||
        expected.patch !== game.patch ||
        expected.name !== game.name ||
        selectionVersion.current !== revision ||
        signal.aborted ||
        !authorized()
      )
        throw Error("Wrong map");
      const frame = await stageWindow(reader, opened, game, signal);
      if (
        reader !== client.current ||
        signal.aborted ||
        !authorized() ||
        selectionVersion.current !== revision ||
        switching.current !== controller
      )
        return false;
      reader.first = { frame, until: expires.current };
      evidence.memory.position = undefined;
      record((old) => new Map(old).set(id, opened.index.maps));
      retain(opened.retained);
      save(opened);
      pick({ sid: id, mapId, round: frame.page.roundId, team });
      return true;
    } catch {
      if (!signal.aborted && reader === client.current) {
        if (!authorized()) void lifecycle.current.restore();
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
    const current = new Client(
      (pct) => {
        if (client.current !== current) return;
        if (operation.current || repairOwner.current) {
          labelStage("Processing GRID events");
          measure(pct);
        } else setPercent(pct);
      },
      (error) => {
        if (current !== client.current || operation.current) return;
        if (["missing", "corrupt"].includes(error))
          return lifecycle.current.lost();
        if (error === "purge") {
          stop();
          tell(reasons.purge);
          return;
        }
        void lifecycle.current.restore();
      },
    );
    return current;
  }
  async function directoryFor(
    reader: Client,
    grant: Grant,
    signal?: AbortSignal,
  ) {
    const receiptKey = "echocore.allowance." + (await receipt(binding, grant));
    let existingBudget = false;
    try {
      existingBudget = sessionStorage.getItem(receiptKey) === "1";
    } catch {
      /* Vault state remains authoritative. */
    }
    const directory = await reader.call<Directory>(
      "connect",
      { ...grant, existingBudget },
      signal,
    );
    try {
      sessionStorage.setItem(receiptKey, "1");
    } catch {
      /* Restricted storage. */
    }
    if (
      !Number.isSafeInteger(directory.total) ||
      directory.total <= 0 ||
      !directory.series.length
    )
      throw Error("missing");
    while (directory.series.length < directory.total) {
      if (operation.current && client.current === reader) {
        labelStage(
          "Loading GRID series - " +
            directory.series.length +
            " of " +
            directory.total,
        );
        measure((100 * directory.series.length) / directory.total);
      }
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
    preferred?: { team: string; sid: string; mapId?: string },
  ) {
    const reader = client.current;
    if (
      !list ||
      !reader ||
      reader.stopped ||
      !presets ||
      !authorized() ||
      running.current ||
      operation.current
    )
      throw Error("Unavailable");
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
      if (reader !== client.current || !authorized() || !consent)
        throw Error("expired");
      if (!matches(grant)) throw Error("rights");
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
      if (renewOwner.current) await renewal.current;
      run.signal.throwIfAborted();
      if (reader !== client.current || !authorized()) throw Error("expired");
      const roleMap = Object.values(request.cohorts ?? {}).some(
        (c) => c.filters.role,
      )
        ? (await catalog()).roles
        : {};
      run.signal.throwIfAborted();
      const known = new Set(data.keys());
      if (list.cached) known.add(list.cached);
      const chosen =
        preferred &&
        list.series
          .find((s) => s.id === preferred.sid)
          ?.maps.find((m) => m.mapId === preferred.mapId);
      if (
        preferred &&
        (!request.teams.includes(preferred.team) ||
          (preferred.mapId &&
            (!chosen ||
              !Object.hasOwn(chosen.sides, sourceId(preferred.team)))))
      )
        throw Error("Selection changed");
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
        preferred && { ...preferred, patch: chosen?.patch },
      );
      if (client.current !== reader || !authorized()) throw Error("expired");
      run.signal.throwIfAborted();
      record(data);
      setRoles(roleMap);
      return frame;
    } catch (error) {
      if (
        reader === client.current &&
        error instanceof Error &&
        ["rights", "401", "403"].includes(error.message)
      )
        stop();
      if (reader === client.current && !authorized())
        void lifecycle.current.restore();
      if (reader === client.current && !reader.stopped && authorized()) {
        // Keep only completed, permission-bound products for a bounded retry.
        if (data.size > reports.size) record(data);
        // Restore the old membership in queue order without holding the error UI open.
        void reader.call("scope", previous).catch((e) => {
          if (reader === client.current && e.message === "expired")
            void lifecycle.current.restore();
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
  const pick = (
    value: Partial<Link> & { team?: string; analysisOnly?: boolean },
  ) => {
    if (
      route === "lab" &&
      reference &&
      (value.sid !== reference.sid ||
        value.mapId !== reference.mapId ||
        value.round !== reference.round)
    )
      return;
    pause(undefined);
    const team =
      value.team ?? (value.sid === target.sid ? target.team : undefined);
    const sameSample =
      team &&
      samples.some(
        (a) =>
          !a.pending &&
          a.team === team &&
          a.sid === value.sid &&
          a.mapId === value.mapId,
      );
    focus({ ...value, team: sameSample ? team : undefined });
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
      "findings",
      "overview",
      "team",
      "player",
      "opponent",
      "agents",
      "economy",
    ].includes(route);
  async function withdraw() {
    // Settings also offers deletion before the first Worker is connected.
    // In that case only a fresh, session-bound response identifies the vault.
    const removal = activeVault()
      ? purge()
      : approved.current
        ? retireDenied(approved.current.namespace)
        : get<Grant>("/device/access", AbortSignal.timeout(20000))
            .then((grant) => retireDenied(grant.namespace))
            .catch(() => false);
    forgetConsent();
    reset();
    status("Consent withdrawn");
    const removed = await removal;
    if (client.current || approved.current) return;
    status("Consent required");
    tell(
      removed
        ? "Device cache deleted for this access code."
        : "Device cleanup pending. Reconnect and retry.",
    );
  }

  const command = async (
    cmd: "renew" | "clear" | "open" | "batch" | "search",
    file?: File,
    destination?: Partial<Link>,
  ) => {
    if (
      route === "lab" &&
      reference &&
      ["open", "search", "batch"].includes(cmd)
    )
      return;
    if (running.current || operation.current) return;
    if (cmd === "renew") {
      if (client.current) await refresh(client.current, true);
      return;
    }
    if (cmd === "clear") return void withdraw();
    if (!approved.current || !list) return;
    running.current = true;
    cancelled.current = false;
    working(cmd);
    setPercent(0);
    tell("");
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
      if (renewOwner.current) await renewal.current;
      if (client.current !== current) return;
      if (!authorized()) throw Error("expired");
      if (expires.current * 1000 - Date.now() <= 75000) {
        const grant = await get<Grant>(
          "/device/access",
          AbortSignal.timeout(20000),
        );
        if (client.current !== current) return;
        if (!matches(grant)) throw Error("rights");
        if (cancelled.current) throw Error("cancelled");
        await current.call("renew", grant);
        if (client.current !== current) return;
        expires.current = grant.until;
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
        // A replay visit changes the foreground only. Preserve the independent
        // sample universe that owns Findings, briefings and their return handles.
        await current.call(
          "scope",
          cmd === "open" ? { current: next, universe: samples } : next,
        );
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
      if (denied(e)) return stop();
      if (code === "expired") return void lifecycle.current.restore();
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
  // A historical filter can use a checked compact partition. Only an
  // explicit replay request should evict the resident full series.
  const shouldLoad =
    (fullReplay && !target.analysisOnly) ||
    (route === "data" && !reports.has(sid));
  useLayoutEffect(() => {
    if (
      !list ||
      recovering ||
      busy ||
      operation.current ||
      !client.current ||
      client.current.stopped
    )
      return;
    const c = client.current;
    void c
      .call("scope", { current: assignments, universe: samples })
      .catch((e) => {
        if (c !== client.current || e.message === "cancelled") return;
        if (e.message === "timeout" || c.stopped)
          void lifecycle.current.restore();
        else tell("Could not apply the selected scope. Try again.");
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
    recovering,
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
    phase,
    loading:
      repairing || ["initializing", "recovering", "loading"].includes(phase),
    progress,
    loadingStage,
    gridFailure,
    recovery: recovering && !!query && confirmed,
    automatic,
    paused,
    pauseGrid,
    async reloadData() {
      if (
        reloadOwner.current ||
        operation.current ||
        !confirmed ||
        !query ||
        !recovering
      )
        return;
      reloadOwner.current = true;
      try {
        await repair();
      } finally {
        reloadOwner.current = false;
      }
    },
    abandon() {
      repairOwner.current?.abort();
      repairOwner.current = null;
      setRepairing(false);
      setAutomatic(false);
      resume.current = undefined;
      operation.current?.abort();
      operation.current = null;
      client.current?.invalidate();
      selectionVersion.current++;
      switching.current?.abort();
      commit(undefined);
      save(undefined);
      record(new Map());
      focus({});
      interrupt(false);
      pauseGrid(false);
      if (confirmed && !list) void restore("startup");
    },
    reload: () => void restore("manual"),
    decline: () => {
      ask(false);
      approved.current = null;
      transition("idle");
      status("Consent declined");
    },
    review: () => void restore("review"),
    accept: () => {
      if (approved.current && !operation.current) {
        allow(true);
        void restore("accept");
      }
    },
    withdraw,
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
    evidenceCutoff:()=>Math.min(expires.current,client.current?.cacheDeadline??0)*1000,
    prepare,
    switchMap,
    pick: (v: Parameters<typeof pick>[0]) => {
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
    client: list && !recovering ? client.current : null,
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
