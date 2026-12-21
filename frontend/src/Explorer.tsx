import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useDevice } from "./Device";
import { type Criteria, type Query } from "./device-scope";
import { get } from "./api";
import { Feedback } from "./Access";
export type Team = {
  id: string;
  name: string;
  source: string;
  count?: number;
  region?: string;
  brandingRevision?: string;
};
export type Directory = {
  nextCursor?: string | null;
  teams: Team[];
  presets: Record<string, string[]>;
  features: string[];
};
export type Entry = {
  start?: string;
  rosters?: string[][];
  mapNames?: string[];
  orderedMapIds?: string[];
  mapIds?: string[];
  games?: string[];
  teamIds?: string[];
  id: string;
  date: string;
  names: string[];
  source: string;
  version: string;
  event?: string;
  evidence: string;
  eligibility: string;
  coverage: {
    features: Record<string, string>;
    sourceAvailability: string;
    processing: string;
    synchronization: string;
    vod: string;
    vodIndex: string;
    conflicts?: string[];
  };
  score?: string;
  participants?: string[];
  maps?: {
    score?: string;
    names?: string[];
    id: string;
    name: string;
    patch?: string;
  }[];
};
export type History = {
  matches: Entry[];
  players: { game: string; name: string; agent?: string; status: string }[];
};
type Sample = {
  selected: Entry[];
  summary: string;
  requested: number;
  reason: string;
  exclusions: (Entry & { reasons: Record<string, string> })[];
  unverified: number;
  nextCandidates: Entry[];
  limits: Record<string, number>;
  used: Record<string, number>;
  canExpand: boolean;
};
export type Scope = {
  id: string;
  parent?: string;
  request: {
    teams: string[];
    modules: string[];
    n: number;
    mode: string;
    shared: boolean;
    cohorts?: Record<string, Criteria>;
    relationship?: "opponent" | "direct" | "independent";
    focus?: string;
    revision?: string;
  };
  teams: Record<
    string,
    {
      newestKnown: Entry | null;
      currentVerified: boolean;
      modules: Record<string, Sample>;
    }
  >;
};
export function useSelection(route: string) {
  const [catalog, save] = useState<Directory>(),
    [scope, setScope] = useState<Scope>(),
    [editor, edit] = useState<string>(),
    [focus, setFocus] = useState("general"),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    const timer = window.setTimeout(() => {
      get<Directory>("/scopes/teams?presets=1", ac.signal)
        .then((d) => save((old) => old ?? d))
        .catch(() => {});
    }, 1200);
    async function directory() {
      const d = await get<Directory>(
        "/selection/directory?limit=100",
        ac.signal,
      );
      while (d.nextCursor) {
        const page = await get<Directory>(
          "/selection/directory?limit=100&cursor=" + d.nextCursor,
          ac.signal,
        );
        d.teams.push(...page.teams);
        d.nextCursor = page.nextCursor;
      }
      return d;
    }
    directory()
      .then((d) => {
        clearTimeout(timer);
        d.teams.sort(
          (a, b) =>
            Number(b.source === "VCT Reference") -
            Number(a.source === "VCT Reference"),
        );
        save(d);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [attempt]);
  const [activeMatch, activate] = useState<{
    team: string;
    sid: string;
    mapId?: string;
    round?: number;
    eventId?: string;
    index?: number;
  }>();
  const device = useDevice(
    scope,
    catalog?.presets,
    route,
    JSON.stringify(activeMatch),
  );
  // A later restore, withdrawal or navigation supersedes any pending selection.
  const pending = useRef<AbortController | null>(null);
  const cancelRead = () => {
    pending.current?.abort();
    pending.current = null;
  };
  useLayoutEffect(() => cancelRead, [route, device.list != null]);
  const beginRead = () => {
    cancelRead();
    pending.current = new AbortController();
    return pending.current.signal;
  };
  return {
    activeMatch,
    activate,
    editor,
    edit,
    focus,
    setFocus,
    beginRead,
    cancelRead,
    device,
    catalog,
    scope,
    setScope: (s: Scope | undefined, q?: Query) => {
      if (route === "lab" && device.reference) return;
      cancelRead();
      device.apply(q);
      setFocus(q?.focus ?? s?.request.focus ?? "general");
      activate(undefined);
      setScope(s);
    },
    failed,
    reload: () => retry((x) => x + 1),
  };
}
export type Selection = ReturnType<typeof useSelection>;
export function entries(scope: Scope) {
  return Array.from(
    new Map(
      Object.values(scope.teams).flatMap((t) =>
        Object.values(t.modules).flatMap((s) =>
          s.selected.map((m) => [m.id, m] as const),
        ),
      ),
    ).values(),
  );
}
const name = (catalog: Directory | undefined, id: string) =>
  catalog?.teams.find((t) => t.id === id)?.name || id;
export function Context({ selection }: { selection: Selection }) {
  const { scope, catalog } = selection;
  if (!scope) return null;
  return (
    <div className="scopebar">
      <div className="pair">
        {scope.request.teams.map((id, i) => {
          const t = scope.teams[id],
            s =
              t.modules[
                scope.request.cohorts?.[id].modules?.[0] ??
                  scope.request.modules[0]
              ];
          return (
            <div key={id}>
              <small>
                {i || scope.request.teams.length === 1
                  ? "Opponent"
                  : "Own team"}{" "}
                ·{" "}
                {scope.request.cohorts?.[id].modules?.[0] ??
                  scope.request.modules[0]}
              </small>
              <strong>{name(catalog, id)}</strong> {s.summary} eligible ·{" "}
              {s.selected.length} selected
              <small>
                {s.selected.length
                  ? s.selected.at(-1)!.date + " – " + s.selected[0].date
                  : s.reason}
              </small>
            </div>
          );
        })}
      </div>
      <details>
        <summary>
          {scope.request.mode} ·{" "}
          {scope.request.shared ? "Shared" : "Independent"}
        </summary>
        <p>
          Frozen sample ·{" "}
          {scope.request.teams
            .map(
              (k) =>
                scope.request.cohorts?.[k].seriesIds?.length ??
                scope.request.cohorts?.[k].recent ??
                scope.request.n,
            )
            .join(" / ")}{" "}
          requested · {scope.request.modules.join(", ")}
        </p>
      </details>
    </div>
  );
}
export function Samples({ selection }: { selection: Selection }) {
  const { scope, catalog } = selection;
  if (!scope) return null;
  return (
    <div className="pair">
      {scope.request.teams.map((id) => {
        const t = scope.teams[id];
        return (
          <section className="panel" key={id}>
            <h2>{name(catalog, id)}</h2>
            <p className="caption">
              {t.currentVerified
                ? "Recent completed records"
                : "Current coverage unverified"}{" "}
              ·{" "}
              {t.newestKnown
                ? t.newestKnown.source + " · newest known " + t.newestKnown.date
                : "No known matches for these filters"}
            </p>
            {Object.keys(t.modules).map((key) => {
              const s = t.modules[key];
              return (
                <article key={key} className="sample">
                  <h3>
                    {key} · {s.summary} eligible
                  </h3>
                  <p>
                    {s.selected.length} selected · {s.reason}
                  </p>
                  {s.selected.map((m) => (
                    <p key={m.id}>
                      <a href={m.evidence} target="_blank" rel="noreferrer">
                        {m.date} · {m.names.join(" vs ")}
                      </a>
                      <small>
                        {m.source} · {m.eligibility} · {m.id}
                      </small>
                    </p>
                  ))}
                  <details open={s.exclusions.length > 0}>
                    <summary>
                      {s.exclusions.length} exclusions or coverage gaps
                    </summary>
                    {s.exclusions.map((m) => (
                      <p key={m.id}>
                        {m.date} · {m.names.join(" vs ")} ·{" "}
                        {Object.entries(m.reasons)
                          .map((x) => x.join(" · "))
                          .join(", ")}
                      </p>
                    ))}
                  </details>
                  <details>
                    <summary>{s.unverified} unchecked · Search limits</summary>
                    <p>
                      {s.nextCandidates
                        .map((m) => m.date + " " + m.names.join(" vs "))
                        .join(", ")}
                    </p>
                    {Object.entries(s.limits).map(([k, n]) => (
                      <small key={k}>
                        {k.replace(/([A-Z])/g, " $1")} · {s.used[k] ?? 0} of {n}
                      </small>
                    ))}
                  </details>
                </article>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
export function Example({ selection }: { selection: Selection }) {
  const [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const teams = ["vct:LOUD", "vct:Team Vitality"];
  const available = teams.every((id) =>
    selection.catalog?.teams.some((t) => t.id === id),
  );
  return (
    <>
      {available && (
        <>
          <hr />
          <small className="eyebrow">Historical sample · VCT Reference</small>
          <h3>LOUD vs Team Vitality</h3>
          <button
            disabled={busy}
            className="primary"
            onClick={async () => {
              wait(true);
              const signal = selection.beginRead();
              try {
                selection.setScope(
                  await get<Scope>("/scopes/resolve", signal, {
                    teams,
                    n: 5,
                    modules: ["Results"],
                  }),
                );
              } catch {
                if (!signal.aborted) fail(true);
              } finally {
                wait(false);
              }
            }}
          >
            {busy ? "Checking coverage…" : "Compare latest five"}
          </button>
        </>
      )}
      {error && (
        <Feedback error>Sample unavailable. Select a different team.</Feedback>
      )}
    </>
  );
}
