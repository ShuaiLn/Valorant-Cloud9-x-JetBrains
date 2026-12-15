import { useEffect, useState, useRef } from "react";
import { useMemo, useLayoutEffect } from "react";
import {
  nextInput,
  teamOptions,
  resolve,
  sourceId,
  linkedScope,
  norm,
  forRoute,
  type Directory,
  type Query,
  type Game,
} from "./device-scope";
import type { Scope } from "./Explorer";
import { Heatmap, catalog } from "./Heatmap";
import type { Link } from "./Death";
import { get } from "./api";
import { Replay, type ReplayRead } from "./Replay";
import { Feedback } from "./Access";
import { Table } from "./Shell";
import { Economy } from "./RoundEconomy";
import { ScoutingRoom } from "./ScoutingRoom";

type Grant = {
  enabled: boolean;
  until: number;
  cacheUntil: number;
  namespace: string;
  audience: string;
};
type Summary = {
  sid: string;
  version: string;
  frames: number;
  full: number;
  gaps: number;
  stats: Record<string, string>[];
  maps: Game[];
};
type Open = {
  compact?: boolean;
  retained: string[];
  index: Summary;
  usage: number;
  received: number;
  attempts: number;
  reused: boolean;
};
const reasons: Record<string, string> = {
  visitor:
    "This code has no GRID access. An authorized judge or project participant code is required.",
  expired:
    "Authorization expired or disabled. Close this workspace and check access.",
  integrity:
    "File does not match the pinned series. Choose the original compressed file.",
  storage: "Insufficient browser storage. Free space or clear this cache.",
  corrupt: "Cache validation failed. Delete the device cache before retrying.",
  source:
    "Source unavailable. Use a verified local file if the directory is cached.",
  quota:
    "Source limit reached. Wait for the quota reset or import a matching local file.",
  rights: "License revision changed. Review permissions before continuing.",
  invalid: "Unsupported or conflicting historical evidence. No replay loaded.",
};
class Client {
  cacheDeadline = Infinity;
  private worker = new Worker(new URL("./device-worker.ts", import.meta.url), {
    type: "module",
  });
  private next = 0;
  private pending = new Map<
    number,
    { yes: (v: any) => void; no: (e: Error) => void }
  >();
  constructor(progress: (p: number) => void) {
    this.worker.onmessage = (e) => {
      const { id, error, data, pct, cacheDeadline } = e.data;
      if (Number.isFinite(cacheDeadline))
        this.cacheDeadline = Math.min(this.cacheDeadline, cacheDeadline);
      if (pct !== undefined) {
        progress(pct);
        return;
      }
      const item = this.pending.get(id);
      this.pending.delete(id);
      if (error) item?.no(Error(error));
      else item?.yes(data);
    };
    this.worker.onerror = (e) => {
      e.preventDefault();
      this.close();
    };
  }
  cancel() {
    this.worker.postMessage({ cmd: "cancel" });
  }
  close() {
    this.worker.terminate();
    for (const p of this.pending.values()) p.no(Error("cancelled"));
    this.pending.clear();
  }
  call<T>(cmd: string, value: unknown, signal?: AbortSignal) {
    const id = ++this.next;
    return new Promise<T>((yes, no) => {
      if (signal?.aborted) {
        no(Error("cancelled"));
        return;
      }
      this.pending.set(id, { yes, no });
      signal?.addEventListener(
        "abort",
        () => {
          if (this.pending.delete(id)) no(Error("cancelled"));
        },
        { once: true },
      );
      this.worker.postMessage({ cmd, value, id });
    });
  }
  read: ReplayRead = <T,>(path: string, signal: AbortSignal) =>
    this.call<T>("view", path, signal);
}
type Reports = Map<string, Game[]>;
export function useDevice(
  scope: Scope | undefined,
  presets: Record<string, string[]> | undefined,
  route: string,
) {
  const [active, show] = useState(false),
    [confirmed, allow] = useState(false),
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
    expires = useRef(0),
    running = useRef(false),
    cancelled = useRef(false);
  const reset = () => {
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
    get<Grant>("/device/access")
      .then((g) => {
        if (mounted)
          status(g.enabled ? "Consent required" : "Permission restricted");
      })
      .catch(() => {});
    const check = () => {
      if (
        expires.current &&
        Date.now() >=
          Math.min(expires.current, client.current?.cacheDeadline ?? Infinity) *
            1000
      ) {
        reset();
        status("Authorization expired");
      }
    };
    const timer = setInterval(check, 1000);
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", check);
    return () => {
      mounted = false;
      clearInterval(timer);
      window.removeEventListener("pagehide", stop);
      document.removeEventListener("visibilitychange", check);
      client.current?.close();
      client.current = null;
    };
  }, []);
  const options = useMemo(() => (list ? teamOptions(list) : []), [list]);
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
      target.index != null &&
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
  const apply = (q?: Query) => {
    cached.current = new Set(reports.keys());
    if (list?.cached) cached.current.add(list.cached);
    commit(q);
    bound((q?.n ?? 0) * 2);
    focus({});
    tell("");
    if (q?.role)
      void catalog()
        .then((c) => setRoles(c.roles))
        .catch(() =>
          tell("Role catalog unavailable. Role eligibility is unverified."),
        );
  };
  const pick = (value: Partial<Link>) => {
    focus(value);
    tell("");
  };
  const visit = (link: Link) => {
    pick(link);
    location.hash = "match/match-replay";
  };
  const fullReplay = route.startsWith("match/") || route === "economy";
  const command = async (
    cmd: "connect" | "clear" | "open" | "batch" | "search",
    file?: File,
  ) => {
    if (running.current || (!confirmed && cmd !== "clear")) return;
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
      current = client.current ?? new Client(setPercent);
      client.current = current;
      const grant = await get<Grant>("/device/access");
      if (client.current !== current) return;
      if (cmd === "clear") {
        await current.call("clear", grant);
        reset();
        status(grant.enabled ? "Consent required" : "Permission restricted");
        tell("Device cache deleted for this access code.");
        return;
      }
      if (grant.audience === "visitor") throw Error("visitor");
      if (!grant.enabled) throw Error("expired");
      expires.current = Math.min(grant.until, grant.cacheUntil);
      if (cancelled.current) throw Error("cancelled");
      if (cmd === "connect") {
        const directory = await current.call<Directory>("connect", grant);
        while (directory.series.length < directory.total) {
          if (cancelled.current) throw Error("cancelled");
          const more = await current.call<Directory["series"]>(
            "directory",
            directory.series.length,
          );
          if (!more.length) throw Error("invalid");
          directory.series.push(...more);
        }
        if (current === client.current) {
          setList(directory);
          status("Authorized");
        }
        return;
      }
      await current.call("renew", grant);
      const data = new Map(reports);
      let next = assignments,
        used = 0,
        last = "";
      while (!cancelled.current) {
        const id =
          cmd === "open"
            ? sid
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
        save(undefined);
        await current.call("scope", next);
        if (cancelled.current) throw Error("cancelled");
        const opened = await current.call<Open>("open", {
          sid: id,
          file,
          compact: cmd === "open" && !fullReplay,
        });
        if (current !== client.current) return;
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
      if (["visitor", "expired", "401", "rights"].includes(code)) {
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
  const shouldLoad =
    [
      "match/match-replay",
      "match/major-events",
      "match/kill-moments",
      "match/death-analysis",
      "player",
      "economy",
      "agents",
      "opponent",
      "team",
    ].includes(route) ||
    route.startsWith("tactical") ||
    (route === "data" && !reports.has(sid));
  useLayoutEffect(() => {
    if (!list || busy || !client.current) return;
    const c = client.current;
    void c.call("scope", assignments).catch(() => {
      if (c === client.current) stop();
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
    active,
    show,
    confirmed,
    allow,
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
    pick,
    visit,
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
      cancelled.current = true;
      client.current?.cancel();
    },
  };
}
export type Workspace = ReturnType<typeof useDevice>;
export function DeviceAccess({ d }: { d: Workspace }) {
  const {
    active,
    show,
    confirmed,
    allow,
    list,
    busy,
    notice,
    command,
    stop,
    reset,
  } = d;
  return (
    <section className="panel" aria-label="GRID access">
      <h2>GRID Starter · on device</h2>
      <p>
        {d.state} ·{" "}
        {list
          ? list.series.length + " historical series in Team Explorer"
          : "Device data stays in this browser."}
      </p>
      <button
        aria-expanded={active}
        onClick={() => {
          if (active) stop();
          show(!active);
        }}
      >
        {active ? "Close device workspace" : "Open device workspace"}
      </button>
      {active && (
        <>
          <p>
            Authorized judges can download the original GRID files directly for
            project evaluation and use the full replay and tactical analysis
            here. Eligible participants may use them for this project only. No
            public sharing, redistribution or commercial use. Stop on
            withdrawal, disqualification, revocation or February 3, 2027 at 3 PM
            Pacific, whichever comes first.
          </p>
          <p>
            GRID eSports GmbH and Riot Games, Inc. own event files. Other data ©
            2026 Cloud9 Esports, Inc. All rights reserved.{" "}
            <a
              href="https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/af2355877299e99b27e247951415e6fb5a40fc82/LICENSE.md"
              target="_blank"
              rel="noreferrer"
            >
              Read the GRID Starter license
            </a>
            .
          </p>
          <p>
            Private device only. GitHub receives requests for the pinned
            directory and selected files. Tactical references use the public
            Valorant-API catalog and artwork without sending match records. One
            encrypted series is retained for up to 24 hours of use, with a 96
            MiB limit. Switching series replaces the previous index. Up to ten
            series of compact comparison rows remain in worker memory until
            close. This workspace closes after five minutes without renewing
            access.
          </p>
          <label>
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => {
                if (!e.target.checked) reset();
                allow(e.target.checked);
              }}
            />{" "}
            I am an authorized judge or eligible project participant and accept
            these terms.
          </label>

          <div className="record">
            {!list && (
              <button
                disabled={!confirmed || !!busy}
                onClick={() => command("connect")}
              >
                Load GRID directory
              </button>
            )}
            {busy ? (
              <button onClick={d.cancel}>Cancel processing</button>
            ) : (
              <button onClick={() => command("clear")}>
                Delete device cache
              </button>
            )}
          </div>
          {notice && <Feedback>{notice}</Feedback>}
          {busy && <p role="status">Reading verified source · {d.percent}%</p>}
        </>
      )}
    </section>
  );
}
export function DeviceSummary({ d }: { d: Workspace }) {
  if (!d.list) return null;
  const { query, local } = d;
  return (
    <section className="scopebar" aria-label="GRID sample">
      <strong>
        GRID Starter ·{" "}
        {query?.teams
          .map((t) => d.options.find((o) => o.id === t)?.name)
          .join(" / ") || "Cross-provider links"}
      </strong>
      {local && (
        <p>
          {query?.mode} ·{" "}
          {query?.shared ? "Shared intersection" : "Independent samples"} ·{" "}
          {local.unverified} pending · {local.excluded} excluded
        </p>
      )}
      {query?.teams.map((t) => (
        <div key={t}>
          {query.modules.map((k) => {
            const a = d.samples.filter(
              (x) => x.team === sourceId(t) && x.module === k && !x.pending,
            );
            return (
              <small key={k}>
                {d.options.find((o) => o.id === t)?.name} · {k} ·{" "}
                {new Set(a.map((x) => x.sid)).size} of{" "}
                {query.chosen?.[t]?.length || query.n} series · {a.length} maps
              </small>
            );
          })}
        </div>
      ))}
      {!!d.linked?.failed && (
        <p>
          Unverified GRID identity for {d.linked.failed} source sample entries.
          Kept separate because a unique start time, map order and both rosters
          could not be confirmed.
        </p>
      )}
      {local?.more && (
        <button disabled={!!d.busy} onClick={d.expand}>
          Expand GRID search
        </button>
      )}
      {d.samples.length > 0 && (
        <a href="#match/match-replay">Open selected replay</a>
      )}
    </section>
  );
}
export function Device({ d, route }: { d: Workspace; route: string }) {
  const {
    list,
    busy,
    command,
    notice,
    result,
    sid,
    maps,
    map,
    round,
    client,
    visit,
    filters: query,
  } = d;
  if (!list || !d.ids.length)
    return (
      <Feedback>
        GRID Starter · {list ? "No matching series for this module" : d.state}.{" "}
        <a href="#explorer">Review Team Explorer</a>
      </Feedback>
    );
  const series = list.series.find((s) => s.id === sid)!;
  const teams = [...new Set(d.ready.map((a) => a.team))];
  const primary = d.ready.find(
    (a) => a.sid === sid && a.mapId === map?.mapId,
  )?.team;
  const people = map
    ? [...map.participants].sort(
        (a, b) => Number(b.teamId === primary) - Number(a.teamId === primary),
      )
    : [];
  const player = people.find(
    (p) =>
      p.teamId === primary &&
      (!query?.agent || norm(p.agent) === norm(query.agent)) &&
      (!query?.player ||
        norm(p.name) === norm(query.player) ||
        p.id === query.player),
  );
  const quality = route === "data",
    analysis = route === "analysis",
    overview = ["overview", "match", "explorer"].includes(route);
  const shown = !!map && !!result && !!client;
  const processed = d.ids.filter((id) => d.reports.has(id)).length;
  const available = d.ids.filter((id) => d.retained.includes(id)).length;
  const heat =
    route.startsWith("tactical") ||
    ["player", "team", "opponent"].includes(route);
  const initial =
    d.target.sid === sid &&
    d.target.mapId === map?.mapId &&
    d.target.round === round
      ? (d.target as Link)
      : undefined;
  return (
    <section className="panel" aria-label="GRID device workspace">
      <small className="eyebrow">
        GRID Starter · private device · af235587
      </small>
      <h2>
        {analysis
          ? "Selected analysis"
          : quality
            ? "Telemetry quality · GRID"
            : overview
              ? "Selected historical series"
              : "On-device match analysis"}
      </h2>
      {overview && (
        <Table
          label="Selected GRID matches"
          columns={["Series", "Maps and historical results", "Evidence"]}
        >
          {d.ids.map((id) => {
            const s = list.series.find((s) => s.id === id)!;
            return (
              <tr key={id}>
                <td>
                  {s.date.slice(0, 10)} · {s.teams}
                  <small>
                    {s.event} · {id}
                  </small>
                </td>
                <td>
                  {s.maps
                    .filter((m) =>
                      d.assignments.some(
                        (a) => a.sid === id && a.mapId === m.mapId,
                      ),
                    )
                    .map((m) => (
                      <p key={m.mapId}>
                        {m.name} · {m.patch} · {m.score || "Score unavailable"}{" "}
                        · Winner{" "}
                        {m.participants.find((p) => p.teamId === m.winner)
                          ?.team ?? "Unverified"}
                      </p>
                    ))}
                </td>
                <td>
                  <a
                    href="#match/match-replay"
                    onClick={() => d.pick({ sid: id })}
                  >
                    Replay
                  </a>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
      {!overview && (
        <>
          <p>
            {processed} / {d.ids.length} series processed. {available} /{" "}
            {d.ids.length} series indexed in memory. Processing completion does
            not establish field completeness.{" "}
            <a href="#data">Inspect coverage</a>
          </p>
          <div className="fields">
            <label>
              Selected series
              <select
                disabled={!!busy}
                value={sid}
                onChange={(e) => d.pick({ sid: e.target.value })}
              >
                {d.ids.map((id) => {
                  const s = list.series.find((s) => s.id === id)!;
                  return (
                    <option key={id} value={id}>
                      {s.date.slice(0, 10)} · {s.teams} · {id}
                    </option>
                  );
                })}
              </select>
            </label>
            {shown && (
              <>
                <label>
                  Device map
                  <select
                    value={map.mapId}
                    onChange={(e) => d.pick({ sid, mapId: e.target.value })}
                  >
                    {maps.map((m) => (
                      <option key={m.mapId} value={m.mapId}>
                        {m.name} · {m.patch || "Unverified patch"}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Device round
                  <select
                    value={round}
                    onChange={(e) =>
                      d.pick({
                        sid,
                        mapId: map.mapId,
                        round: Number(e.target.value),
                      })
                    }
                  >
                    {map.rounds.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>
          <p className="caption">
            {series.event} · {series.size.toLocaleString("en-US")} compressed
            bytes ·{" "}
            {d.assignments
              .filter((a) => a.sid === sid)
              .map((a) => a.module)
              .filter((v, i, x) => x.indexOf(v) === i)
              .join(" / ")}
          </p>
          {(analysis || quality) && <QualityDevice d={d} />}
          {busy ? (
            <div role="status">
              Processing {busy} · {d.percent}%{" "}
              <progress max="100" value={d.percent} />
              <button onClick={d.cancel}>Cancel processing</button>
            </div>
          ) : (
            <>
              {notice && <Feedback>{notice}</Feedback>}
              <div className="record">
                {(!shown || notice) && (
                  <button onClick={() => command("open")}>
                    {notice ? "Retry on device" : "Load selected series"}
                  </button>
                )}
                {(analysis || d.ids.length > 1) && (
                  <button
                    disabled={processed === d.ids.length}
                    onClick={() => command("batch")}
                  >
                    {processed
                      ? "Resume selected analysis"
                      : "Process selected series"}
                  </button>
                )}
              </div>
              <details>
                <summary>Device storage and recovery</summary>
                <p>
                  Up to 18 requests and 32 MiB per session. One encrypted replay
                  and up to ten compact histories. A replaced replay requires
                  the pinned source again.
                </p>
                <label>
                  Import matching local file
                  <input
                    type="file"
                    accept=".zst"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void command("open", f);
                    }}
                  />
                </label>
              </details>
            </>
          )}
          {shown && !busy && (
            <>
              <p role="status">
                {result.compact
                  ? "Indexed observations reused"
                  : result.reused
                    ? "Verified cache reused"
                    : "Historical series indexed"}{" "}
                · {result.index.frames} events · {result.index.full} with ten
                lanes · {result.index.gaps} gaps over three seconds.
              </p>
              <small>
                Encrypted storage {result.usage.toLocaleString("en-US")} bytes ·{" "}
                {result.received.toLocaleString("en-US")} received ·{" "}
                {result.attempts} requests · {result.index.version.slice(0, 12)}
              </small>
              {!quality && !analysis && (
                <>
                  {route !== "reports" && (
                    <details open={heat}>
                      <summary>Heatmap and round evidence</summary>
                      <Heatmap
                        key={sid + map.mapId}
                        sid={sid}
                        map={map}
                        d={d}
                        team={primary ?? ""}
                        player={query?.player ? player?.id : ""}
                        round={round}
                      />
                      <Table
                        label="Device round evidence"
                        columns={[
                          "Round",
                          "Events",
                          "Ability casts",
                          "Damage events",
                          "Eliminations",
                          "Spike actions",
                        ]}
                      >
                        {result.index.stats
                          .filter((r) => r.mapId === map.mapId)
                          .map((r) => (
                            <tr key={r.round}>
                              <td>
                                <button
                                  onClick={() =>
                                    d.pick({
                                      sid,
                                      mapId: map.mapId,
                                      round: Number(r.round),
                                    })
                                  }
                                >
                                  Round {r.round}
                                </button>
                              </td>
                              {[
                                "events",
                                "Cast",
                                "Damage",
                                "Elimination",
                                "Spike",
                              ].map((k) => (
                                <td key={k}>{r[k] ?? 0}</td>
                              ))}
                            </tr>
                          ))}
                      </Table>
                    </details>
                  )}
                  <ScoutingRoom
                    key={"scout" + sid + map.mapId + route}
                    people={people}
                    teams={teams}
                    initial={query}
                    player={query?.player ? player?.id : ""}
                    route={route}
                    visit={visit}
                    load={(q, other, page, coaching) =>
                      client.call("scout", { sid, q, other, page, coaching })
                    }
                  />
                  {route === "reports" ? (
                    <p>
                      Inspect the same selection in{" "}
                      <a href="#match/death-analysis">Death Analysis</a>,{" "}
                      <a href="#tactical/heatmaps">Heatmaps</a> or{" "}
                      <a href="#economy">Economy</a>.
                    </p>
                  ) : result.compact ? (
                    <p>
                      Compact history ·{" "}
                      <a href="#match/match-replay">Open full replay</a> to
                      restore this series from its pinned source.
                    </p>
                  ) : (
                    <>
                      <Economy
                        key={"econ" + sid + map.mapId}
                        sid={sid}
                        map={{ ...map, participants: people }}
                        player={query?.player ? player?.id : ""}
                        roundNumber={round}
                        visit={visit}
                        load={() =>
                          client.call("economy", { sid, mapId: map.mapId })
                        }
                      />
                      <Replay
                        game={map}
                        participant={query?.player ? player?.id : undefined}
                        key={[sid, map.mapId, round, initial?.index].join("-")}
                        filters={{
                          matchId: sid,
                          module: "device",
                          team: "device",
                        }}
                        mapId={map.mapId}
                        scopeId="device"
                        round={round}
                        rounds={map.rounds}
                        choose={(r) =>
                          d.pick({ sid, mapId: map.mapId, round: r })
                        }
                        read={client.read}
                        visit={visit}
                        initial={initial}
                      />
                    </>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
function QualityDevice({ d }: { d: Workspace }) {
  return (
    <>
      <p>
        GRID Starter · Original event stream. Local use only. Presence counts
        include exact player fields at recorded events. Event recall and
        continuous time coverage remain unverified.
      </p>
      {d.ids.map((id) => {
        const maps = d.reports.get(id);
        return (
          <details key={id} open={id === d.sid}>
            <summary>
              {id} ·{" "}
              {maps
                ? d.retained.includes(id)
                  ? "Processing completed"
                  : "Processed · compact history evicted"
                : d.list?.cached === id
                  ? "Downloaded · verification pending"
                  : d.busy === id
                    ? "Processing"
                    : "Not yet downloaded"}
            </summary>
            {maps
              ?.filter((m) =>
                d.assignments.some((a) => a.sid === id && a.mapId === m.mapId),
              )
              .map((m) => {
                const q = m.quality!;
                return (
                  <article key={m.mapId}>
                    <h3>
                      {m.name} · {m.patch} ·{" "}
                      {q.patchVerified ? "Patch confirmed" : "Patch unverified"}
                    </h3>
                    <p>
                      {q.rounds} rounds · {q.events} events · {q.completeXY}{" "}
                      rounds with at least one complete ten-player XY snapshot ·{" "}
                      {q.conflicts} sequence, pause or clock warnings · {q.gaps}{" "}
                      observation gaps
                    </p>
                    <p>
                      {Object.entries(q.categories)
                        .map(([name, n]) => name + " · " + n)
                        .join(" / ")}
                      . Event totals do not prove exhaustive recall.
                    </p>
                    <p>
                      {Object.entries(q.features)
                        .map(([k, v]) => k + " · " + v)
                        .join(" / ")}
                    </p>
                    <Table
                      label={"GRID field coverage " + m.mapId}
                      columns={[
                        "Field",
                        "Exact / expected lanes",
                        "Missing",
                        "Status",
                      ]}
                    >
                      {Object.entries(q.fields).map(([key, n]) => (
                        <tr key={key}>
                          <td>{key}</td>
                          <td>
                            {n} / {q.expected}
                          </td>
                          <td>{q.expected - n}</td>
                          <td>
                            {!n
                              ? "Missing"
                              : n === q.expected
                                ? "Observed throughout"
                                : "Incomplete"}
                          </td>
                        </tr>
                      ))}
                    </Table>
                    <p>
                      Floor, impact, placement and trajectory unavailable.
                      Calibrated position unverified.{" "}
                      <a
                        href="#tactical/heatmaps"
                        onClick={() => d.pick({ sid: id, mapId: m.mapId })}
                      >
                        Review position sampling
                      </a>
                    </p>
                  </article>
                );
              })}
          </details>
        );
      })}
    </>
  );
}
