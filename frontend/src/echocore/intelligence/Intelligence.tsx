import { replayLabel } from "../replay/identity";
import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Context, FindingLink } from "../findings/List";
import { Choice, Switch } from "../design-system/controls";
import { usePlane } from "../spatial/Atlas";
import { Utility, type UtilityView } from "./Utility";
import { catalog, deviceMap } from "../../heat-plane";
import { resultRow } from "../selection/model";
import { norm } from "../../device-scope";
import { AgentIcon } from "../replay/Board";
import {
  readProjection,
  type Batch,
  type Analysis,
  type Query,
  type Moment,
} from "./model";
import { describe } from "./Details";
import { Performance, percent, Plot } from "./Plots";
import { Related } from "../simulation/Economy";
import { Match, MatchLinks, FormResults } from "./Match";
import { Operator, sideName, type OperatorView } from "./Operator";
import { Ledger } from "./Ledger";
import { RecordedPerformance, type RoundSelection } from "./RoundStrip";
import type { Selection } from "../selection/state";
import { type Route } from "../navigation/routes";

const labels = [
  "Match Overview",
  "Team Intelligence",
  "Agent Composition",
  "Utility Analysis",
  "Operator Profiler",
  "Economy Analysis",
];
const routes: Route[] = [
  "overview",
  "team",
  "agents",
  "tactical/utility-analysis",
  "tactical/operator-profiler",
  "economy",
  "player",
  "match",
  "opponent",
];
function useSticky() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const section = root.current,
      score = document.querySelector<HTMLElement>(".ec-score");
    const nav = section?.querySelector<HTMLElement>(".ec-local");
    if (!section || !nav) return;
    const html = document.documentElement,
      old = html.style.scrollPaddingTop;
    let frame = 0;
    function measure() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bottom = Math.ceil(score?.getBoundingClientRect().bottom ?? 0);
        section!.style.setProperty("--dock", bottom + "px");
        const inset = bottom + nav!.offsetHeight + 10 + "px";
        section!.style.setProperty("--inset", inset);
        html.style.scrollPaddingTop = inset;
      });
    }
    const observer = new ResizeObserver(measure);
    if (score) observer.observe(score);
    observer.observe(nav);
    window.addEventListener("resize", measure);
    document.fonts.addEventListener("loadingdone", measure);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      html.style.scrollPaddingTop = old;
      window.removeEventListener("resize", measure);
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, []);
  return root;
}
function Portrait({
  agent,
  icons,
}: {
  agent: string;
  icons?: Record<string, string>;
}) {
  return (
    <svg viewBox="-18 -18 36 36" width="44" height="44" aria-label={agent}>
      <AgentIcon name={agent} url={icons?.[norm(agent)]} />
    </svg>
  );
}
export default function Intelligence({
  route,
  children,
  selection,
  reference = false,
  summary,
}: {
  route: Route;
  selection?: Selection;
  reference?: boolean;
  summary?: (detail: boolean) => ReactNode;
  children?: (route: Route) => ReactNode;
}) {
  const state = useContext(Context)!;
  const revision = reference ? undefined : state.current?.revision;
  const branch = reference ? undefined : state.branch;
  const targetMatch = selection?.activeMatch ?? state.target;
  const device = selection?.device;
  const available = !reference && state.active;
  const team =
    targetMatch && "team" in targetMatch && typeof targetMatch.team === "string"
      ? targetMatch.team
      : undefined;
  const origin = useRef<string | undefined>(undefined);
  const mapKey = JSON.stringify([
    state.scope,
    reference,
    team,
    targetMatch?.sid,
    targetMatch?.mapId,
  ]);
  // A temporary evidence visit can change the scoreboard without changing the analysis.
  const last = useRef(mapKey);
  useLayoutEffect(() => {
    if (state.highlight) {
      origin.current ??= last.current;
    } else last.current = mapKey;
  }, [mapKey, state.highlight]);
  const memory = selection?.analysisView;
  const savedView =
    memory?.current?.owner === state.scope ? memory.current : undefined;
  const [query, set] = useState<Query>(() =>
    savedView?.game === mapKey ? savedView.query : {},
  );
  const [spike, toggleSpike] = useState(savedView?.spike ?? false);
  const [tab, select] = useState(() =>
    route === "overview" && savedView
      ? savedView.tab
      : Math.max(0, routes.indexOf(route)),
  );
  const routeOwner = useRef(route);
  const performance = useRef<RoundSelection | undefined>(
    savedView?.game === mapKey ? savedView.performance : undefined,
  );
  const outcomes = useRef<RoundSelection | undefined>(
    savedView?.game === mapKey ? savedView.outcomes : undefined,
  );
  const op = useRef<OperatorView | undefined>(
    savedView?.game === mapKey ? savedView.operator : undefined,
  );
  const utility = useRef<UtilityView | undefined>(
    savedView?.game === mapKey ? savedView.utility : undefined,
  );
  const [cleared, notice] = useState(false);
  const priorBranch = useRef<typeof branch>(undefined);
  useLayoutEffect(() => {
    if (state.highlight) return;
    if (utility.current?.game !== mapKey)
      utility.current =
        utility.current?.cameras && savedView
          ? { game: mapKey, window: null, cameras: utility.current.cameras }
          : undefined;
    if (op.current?.game !== mapKey) op.current = undefined;
    if (outcomes.current?.game !== mapKey) outcomes.current = undefined;
    if (performance.current?.game !== mapKey) performance.current = undefined;
    if (memory)
      memory.current = {
        owner: state.scope,
        game: mapKey,
        tab,
        spike,
        query,
        performance: performance.current,
        outcomes: outcomes.current,
        operator: op.current,
        utility: utility.current,
      };
  }, [state.scope, mapKey, tab, spike, query, state.highlight]);
  const [ready, show] = useState(false);
  const [portraits, retryPortraits] = useState(0);
  const [icons, assign] = useState<Record<string, string>>();
  const [data, load] = useState<{
    key: string;
    owner?: string;
    view: string;
    a?: Analysis;
    revision?: string;
    error?: string;
  }>();
  const [style, mode] = useState(false);
  const [point, highlight] = useState<Moment>();
  const [previous, remember] = useState<{ tab: number; top: number }>();
  const [family, filter] = useState<string>();
  const [extra, expand] = useState(false);
  const root = useSticky();
  const [sync, refresh] = useState(0);
  const projection: Query =
    tab === 4
      ? { team: query.team, sid: query.sid, mapId: query.mapId, operator: true }
      : tab === 3
        ? { ...query, utility: true, family: undefined, page: 0 }
        : query;
  const ranking = tab === 4 ? undefined : revision;
  const view = JSON.stringify([state.scope, reference, projection]);
  const key = JSON.stringify([view, ranking, sync]);
  // Retain compatible unranked charts while their linked patterns arrive.
  const a =
    available &&
    data?.view === view &&
    (!data.revision || data.revision === revision)
      ? data.a
      : undefined;
  const panel = useRef<HTMLDivElement>(null);
  function align() {
    const node = root.current,
      nav = node?.querySelector(".ec-local");
    if (!node || !nav) return;
    const top =
      parseFloat(getComputedStyle(node).getPropertyValue("--dock")) || 0;
    window.scrollBy(0, nav.getBoundingClientRect().top - top);
  }
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        show(true);
        io.disconnect();
      }
    });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (state.highlight) return;
    if (origin.current) {
      const restored = origin.current === mapKey;
      origin.current = undefined;
      if (restored) return;
    }
    const requested = routeOwner.current !== route;
    routeOwner.current = route;
    if (branch && priorBranch.current !== branch) {
      priorBranch.current = branch;
      set(branch.query);
      select(branch.tab);
      highlight(branch.moment);
      filter(branch.query.family);
      mode(false);
      show(true);
      requestAnimationFrame(() => {
        align();
        panel.current?.focus({ preventScroll: true });
      });
    } else {
      const { sid, mapId } = targetMatch ?? {};
      if (savedView?.game !== mapKey) {
        notice(tab === 3 && !!query.ability);
        set({ sid, mapId, team });
        if (!savedView) toggleSpike(false);
      }
      if (requested || !savedView) select(Math.max(0, routes.indexOf(route)));
      else if (savedView.game !== mapKey)
        select((t) => (t === 6 || t === 8 ? 1 : t));
      highlight(undefined);
      filter(undefined);
    }
  }, [state.highlight, branch, route, mapKey]);
  useEffect(() => {
    if (
      !ready ||
      !available ||
      !state.client ||
      state.detail ||
      data?.key === key
    )
      return;
    const controller = new AbortController();
    const signal = controller.signal,
      client = state.client;
    const timer = window.setTimeout(
      () => {
        controller.abort();
        load({ key, view, error: "timeout" });
      },
      "analysis" in client ? 120000 : 30000,
    );
    const request = {
      focus: state.focus,
      revision: ranking,
      analysis: projection,
    };
    const read = () =>
      "analysis" in client
        ? client.analysis(request, signal)
        : readProjection(
            request,
            (offset, snapshot) =>
              client.call<Batch & { revision?: string; snapshot?: string }>(
                ranking ? "findings" : "observations",
                { ...request, offset, snapshot },
                signal,
              ),
            signal,
          );
    void read()
      .then((a) => {
        if (!state.authorized()) throw Error("expired");
        if (!signal.aborted)
          load({ a, key, view, revision: ranking, owner: state.scope });
      })
      .catch((e) => {
        if (!signal.aborted)
          load((old) => ({
            key,
            view,
            owner: state.scope,
            error: e instanceof Error ? e.message : "invalid",
            a:
              old?.view === view && !old.revision && state.authorized()
                ? old.a
                : undefined,
          }));
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [ready, available, key, state.client, !!state.detail]);
  useEffect(() => {
    if (ready && available && !icons)
      void catalog()
        .then((c) => assign(c.portraits))
        .catch(() => {});
  }, [ready, available, portraits]);
  const target = tab === 6 || tab === 8 ? 1 : tab === 7 ? 4 : tab;
  const names = labels.map((n, i) =>
    i === target
      ? tab === 6
        ? "Player Intelligence"
        : tab === 7
          ? "Spike Intelligence"
          : tab === 8
            ? "Opponent Intelligence"
            : n
      : n,
  );
  function change(t: number, q: Query = query) {
    select(t === 4 && spike ? 7 : t);
    mode(false);
    highlight(undefined);
    filter(undefined);
    if (
      q !== query ||
      query.ability ||
      query.player ||
      query.family ||
      query.page ||
      (t === 0 && query.side)
    )
      set({
        ...q,
        page: 0,
        player: q === query && t !== 0 && t !== 2 ? q.player : undefined,
        ability: t === 3 ? q.ability : undefined,
        side: t === 0 ? undefined : q.side,
        family: undefined,
      });
    requestAnimationFrame(align);
  }
  const update = (q: Partial<Query>) => {
    notice(false);
    set({
      ...query,
      ability: tab === 3 ? query.ability : undefined,
      ...q,
      page: 0,
    });
    highlight(undefined);
  };
  useLayoutEffect(() => {
    if (
      tab === 3 &&
      a &&
      query.ability &&
      !a.abilities.includes(query.ability)
    ) {
      notice(true);
      set({ ...query, ability: undefined });
      highlight(undefined);
    }
  }, [a, tab, query.ability]);
  const activeRound =
    state.target?.sid === a?.sid && state.target?.mapId === a?.mapId
      ? state.target?.round
      : undefined;
  const relatedPoint =
    point ?? a?.rounds.find((r) => r.round === activeRound)?.anchor;
  const assigned = device?.ready.find(
    (x) =>
      x.sid === (query.sid ?? device.sid) &&
      x.mapId === (query.mapId ?? device.map?.mapId) &&
      (!query.team || query.team === x.team),
  );
  const game =
    assigned &&
    device?.list?.series
      .find((x) => x.id === assigned.sid)
      ?.maps.find((x) => x.mapId === assigned.mapId);
  const sameMap =
    data?.owner === state.scope &&
    data?.a &&
    data.a.sid === (query.sid ?? data.a.sid) &&
    data.a.mapId === (query.mapId ?? data.a.mapId) &&
    (!query.team || data.a.context.team === query.team);
  // Retain the reviewed artwork across same-game projection requests. Only
  // the current checked observations can supply marks or receive picks.
  const source =
    tab === 3 && available ? (a ?? (sameMap ? data?.a : undefined)) : undefined;
  const utilityMap = source
    ? game && assigned?.sid === source.sid && assigned.mapId === source.mapId
      ? deviceMap(game)
      : { name: source.context.map, patch: source.context.patch }
    : undefined;
  const utilityReference = usePlane(utilityMap);
  const roster = available
    ? (a?.roster ??
      (sameMap ? data?.a?.roster : undefined) ??
      game?.participants.filter(
        (p) => p.teamId === assigned?.team && p.id && p.name,
      ))
    : undefined;
  const entryTeam =
    selection?.activeMatch?.team ?? selection?.scope?.request.teams[0];
  const entries = entryTeam
    ? Object.values(selection?.scope?.teams[entryTeam]?.modules ?? {}).flatMap(
        (m) => m.selected,
      )
    : [];
  const entry = entries.find(
    (e) => !selection?.activeMatch || e.id === selection.activeMatch.sid,
  );
  const side =
    entryTeam && entry
      ? (entry.teamIds?.indexOf(entryTeam) ??
        entry.names.indexOf(entryTeam.replace(/^vct:/, "")))
      : -1;
  const namesOnly =
    summary && !available && side >= 0 ? entry?.rosters?.[side] : undefined;
  const [listed, mark] = useState<string>();
  useLayoutEffect(() => mark(undefined), [mapKey]);
  const players =
    roster ??
    [...new Set(namesOnly?.filter(Boolean))].map((name) => ({
      id: JSON.stringify([entryTeam, entry?.id, name]),
      name,
      agent: "",
    }));
  const subject = players.find(
    (p) => p.id === (namesOnly ? listed : query.player),
  );
  const compact = !!subject && [1, 5, 8].includes(tab);
  const [switchError, report] = useState(false);
  const intent = useRef(0);
  useLayoutEffect(() => {
    intent.current++;
    report(false);
  }, [mapKey]);
  async function chooseGame(team: string, sid?: string, mapId?: string) {
    if (!selection) return;
    const current = ++intent.current;
    const deviceTeam = device?.query?.teams.find((t) => t === "device:" + team);
    const target = deviceTeam
      ? device?.ready.find(
          (g) =>
            g.team === team && (!sid || (g.sid === sid && g.mapId === mapId)),
        )
      : Object.values(selection.scope?.teams[team]?.modules ?? {})
          .flatMap((m) =>
            m.selected.flatMap(
              (e) => e.maps?.map((g) => ({ sid: e.id, mapId: g.id })) ?? [],
            ),
          )
          .find((g) => !sid || (g.sid === sid && g.mapId === mapId));
    report(false);
    if (!target) return report(true);
    const ok = await selection.openGame({
      team: deviceTeam ?? team,
      sid: target.sid,
      mapId: target.mapId,
    });
    if (current === intent.current) report(!ok);
  }
  function gameLabel(t: Analysis["maps"][number]) {
    const raw =
      device?.query && device.list?.series.find((s) => s.id === t.sid);
    const local = raw?.maps.find((m) => m.mapId === t.mapId);
    const member = entries.find((e) => e.id === t.sid);
    const map = local
      ? { ...local, id: local.mapId }
      : member?.maps?.find((m) => m.id === t.mapId);
    const row = map && resultRow(map, member?.names);
    const repeated =
      a!.maps.filter((g) => g.sid === t.sid && g.map === t.map).length > 1;
    const ordinal = raw
      ? raw.maps.findIndex((m) => m.mapId === t.mapId) + 1
      : (member?.orderedMapIds ?? member?.maps?.map((m) => m.id) ?? []).indexOf(
          t.mapId,
        ) + 1;
    return [
      raw?.date.slice(0, 10) ?? member?.date ?? t.date,
      row?.label || t.map,
      repeated && ordinal > 0 ? "Game " + ordinal : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function inspect(i: number) {
    const t = a!.trend[i];
    void chooseGame(a!.context.team, t.sid, t.mapId);
  }
  const currentTeam = a?.context.team;
  const other = a?.teams.find(([id]) => id !== currentTeam);
  const scope = a?.context;
  const saved = branch?.back;
  const matchRevision =
    data?.revision === revision && state.current?.final ? revision : undefined;
  const teamIndex = game?.participantIds?.indexOf(currentTeam!) ?? -1;
  function winner(m: NonNullable<typeof game>, id: string) {
    const ids = m.participantIds ?? [
      ...new Set(m.participants.map((p) => p.teamId)),
    ];
    return ids.includes(id) && ids.includes(m.winner) && new Set(ids).size === 2
      ? m.winner === id
      : null;
  }
  const official =
    game && a && assigned?.sid === a.sid && assigned.mapId === a.mapId
      ? {
          won: winner(game, currentTeam!),
          score:
            teamIndex >= 0 &&
            game.scores?.every(
              (v) => v != null && Number.isSafeInteger(v) && v >= 0,
            )
              ? [game.scores[teamIndex], game.scores[1 - teamIndex]].join(" – ")
              : "",
        }
      : undefined;
  const recent = tab === 0 && device?.query && device.list && a && (
    <section aria-label="Recent form">
      <h3>Recent form</h3>
      {a.teams.map(([id, name]) => {
        const selected = new Set(
          device.ready
            .filter((v) => v.team === id)
            .map((v) => JSON.stringify([v.sid, v.mapId])),
        );
        const rows = device.list!.series.flatMap((s) =>
          s.maps
            .filter((m) => selected.has(JSON.stringify([s.id, m.mapId])))
            .map((m) => ({
              date: s.date,
              label: m.name + " · " + (m.names?.join(" vs ") || s.teams),
              won: winner(m, id),
            })),
        );
        return (
          rows.length > 0 && (
            <div key={id}>
              <h4>{name} · Selected maps</h4>
              <FormResults rows={rows} />
            </div>
          )
        );
      })}
    </section>
  );
  return (
    <section
      ref={root}
      className="ec-detailed ec-intel"
      aria-label="Detailed Analysis"
    >
      <h2>Detailed Analysis</h2>

      {tab !== 4 && (
        <div className="ec-players ec-scroll" aria-label="Players">
          {!players.length && (
            <span role="status">
              {available && (!ready || data?.key !== key)
                ? "Loading players…"
                : "No verified roster for this selection."}
            </span>
          )}
          {players.map((p) => (
            <button
              key={p.id}
              data-linked={
                branch?.moment === point && !!point && point.player === p.id
              }
              aria-pressed={subject?.id === p.id}
              onClick={() => {
                if (namesOnly) {
                  mark(listed === p.id ? undefined : p.id);
                  return;
                }
                update({
                  player: p.id === query.player ? undefined : p.id,
                  family: undefined,
                });
                filter(undefined);
                if ([0, 2, 7].includes(tab)) select(1);
              }}
            >
              {p.agent ? (
                <Portrait agent={p.agent} icons={icons} />
              ) : (
                <span className="ec-initial" aria-hidden>
                  {p.name.slice(0, 1)}
                </span>
              )}
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      )}
      <div className="ec-local" data-glass="control">
        <Switch
          tabs
          label="Detailed Analysis"
          items={labels}
          selected={labels[target]}
          name={(v) => v}
          choose={(v) => change(labels.indexOf(v))}
        />
      </div>
      <div role="tabpanel" ref={panel} tabIndex={-1} aria-label={names[target]}>
        {switchError && (
          <p role="alert">
            This game is unavailable. Check the match selector.
          </p>
        )}
        {target === 4 && (
          <button
            className="ec-spike"
            aria-pressed={tab === 7}
            disabled={!a}
            onClick={() => {
              toggleSpike(tab !== 7);
              select(tab === 7 ? 4 : 7);
              highlight(undefined);
            }}
          >
            Spike Intelligence
          </button>
        )}
        {saved && <button onClick={saved}>Return to finding</button>}
        {!reference && state.current?.incomplete && (
          <p role="alert">
            Some tactical observations could not be prepared. Ranking is
            unavailable for this sample.
          </p>
        )}
        {!reference &&
          !state.current?.incomplete &&
          state.current?.rows?.length === 0 && (
            <p role="status">
              {state.current.final
                ? "No eligible tactical findings in this selection."
                : "Partial coverage. No supported tactical findings in the available rounds."}
            </p>
          )}
        {summary && [0, 1, 8].includes(tab) && summary(tab !== 0)}
        {namesOnly && subject && (
          <p>{subject.name} · Individual round evidence unavailable.</p>
        )}
        <div
          className="ec-module"
          role="region"
          aria-label={names[target] + " visualization"}
          data-state={
            !available
              ? "unavailable"
              : data?.key === key && data.error
                ? "error"
                : !a
                  ? sync
                    ? "retrying"
                    : "loading"
                  : !revision || !state.current?.final
                    ? "partial"
                    : "ready"
          }
        >
          {available &&
            data?.key === key &&
            data.error &&
            (["evidence", "expired", "storage"].includes(data.error) ? (
              <p role="status">
                {data.error === "storage"
                  ? "This view exceeds the local evidence limit. Narrow the selection."
                  : data.error === "expired"
                    ? "Access to this evidence expired. Review your selection."
                    : "No eligible observations for this selection."}
              </p>
            ) : (
              <p role="alert">
                Could not load {names[target]}.{" "}
                <button onClick={() => refresh((n) => n + 1)}>
                  Retry module
                </button>
              </p>
            ))}
          {!a ? (
            <div className="ec-module-space">
              <h3>
                {
                  [
                    "Score progression",
                    "Team performance",
                    "Composition changes",
                    "Cast timing",
                    "Operator record",
                    "Economy timeline",
                    "Player performance",
                    "Spike timeline",
                    "Opponent performance",
                  ][tab]
                }
              </h3>
              {tab === 4 && available && data?.key !== key && (
                <div className="op-skeleton" aria-hidden>
                  <div />
                  <div />
                  <div />
                </div>
              )}
              {!available ? (
                <p role="status">
                  Round evidence is unavailable for this selection.
                </p>
              ) : data?.key !== key ? (
                <p role="status">
                  <progress aria-label={names[target]} />{" "}
                  {sync ? "Retrying observations…" : "Loading observations…"}
                </p>
              ) : null}
            </div>
          ) : (
            <>
              <div className="ec-actions">
                <Choice
                  label="Team"
                  value={currentTeam!}
                  options={Object.fromEntries(a.teams)}
                  select={(team) => {
                    const shared = device?.ready.some(
                      (g) =>
                        g.team === team &&
                        g.sid === a.sid &&
                        g.mapId === a.mapId,
                    );
                    void chooseGame(
                      team,
                      shared ? a.sid : undefined,
                      shared ? a.mapId : undefined,
                    );
                  }}
                />
                {(tab === 4 || tab === 3) && (
                  <Choice
                    label="Match"
                    value={a.sid}
                    options={Object.fromEntries(
                      a.maps.map((t) => [
                        t.sid,
                        gameLabel(t).split(" · ")[0] +
                          " · " +
                          (device?.list?.series.find((s) => s.id === t.sid)
                            ?.teams ||
                            entries
                              .find((e) => e.id === t.sid)
                              ?.names?.join(" vs ") ||
                            t.map),
                      ]),
                    )}
                    select={(sid) => {
                      const t = a.maps.find((m) => m.sid === sid)!;
                      void chooseGame(currentTeam!, sid, t.mapId);
                    }}
                  />
                )}
                <Choice
                  label="Historical map"
                  value={String(
                    a.maps.findIndex(
                      (v) => v.sid === a.sid && v.mapId === a.mapId,
                    ),
                  )}
                  options={Object.fromEntries(
                    a.maps.flatMap((t, i) =>
                      (tab !== 4 && tab !== 3) || t.sid === a.sid
                        ? [[i, gameLabel(t)]]
                        : [],
                    ),
                  )}
                  select={(i) => {
                    const t = a.maps[Number(i)];
                    void chooseGame(currentTeam!, t.sid, t.mapId);
                  }}
                />
                {tab !== 0 && (
                  <Choice
                    label="Side"
                    value={query.side ?? ""}
                    options={Object.fromEntries(
                      ["", ...a.sides].map((s) => [
                        s,
                        s ? (tab === 4 ? sideName(s) : s) : "Both sides",
                      ]),
                    )}
                    select={(side) => update({ side })}
                  />
                )}
                {tab === 3 && (
                  <Choice
                    label="Ability"
                    value={query.ability ?? ""}
                    options={Object.fromEntries([
                      ["", "All abilities"],
                      ...a.abilities.map((v) => [v, v]),
                    ])}
                    select={(ability) =>
                      update({ ability: ability || undefined })
                    }
                  />
                )}
                {other && [1, 8].includes(tab) && (
                  <button onClick={() => void chooseGame(other[0])}>
                    Switch to {other[1]}
                  </button>
                )}
              </div>
              {tab !== 4 && (
                <p className="ec-kicker">
                  {scope?.name} · {scope?.date} · {scope?.map} {scope?.patch} ·{" "}
                  {a.rounds.length} rounds
                  {!revision
                    ? " · Ranked findings unavailable"
                    : !state.current?.final
                      ? " · Partial history"
                      : ""}
                </p>
              )}
              {tab !== 4 && subject && (
                <h3>
                  {subject.name} · {subject.agent}
                </h3>
              )}
              {point && tab === 0 && (
                <button onClick={() => state.jump(point, currentTeam!)}>
                  View round {point.round} in Replay
                </button>
              )}
              {point && tab !== 0 && tab !== 3 && tab !== 4 && tab !== 6 && (
                <div className="ec-actions ec-chosen" aria-live="polite">
                  <span>
                    Round {point.round} · Event {point.index + 1} ·{" "}
                    {describe(point)}
                  </span>
                  <button
                    onClick={() =>
                      state.jump(point, currentTeam!, [subject?.id])
                    }
                  >
                    {replayLabel(point)}
                  </button>
                </div>
              )}
              {compact && (
                <>
                  <Performance
                    key={JSON.stringify([
                      mapKey,
                      query.team,
                      query.side,
                      query.player,
                    ])}
                    a={a}
                    compact
                    open={inspect}
                  />
                  <button
                    onClick={() => {
                      remember({ tab, top: scrollY });
                      select(6);
                      requestAnimationFrame(align);
                    }}
                  >
                    More
                  </button>
                </>
              )}
              {tab === 6 && (
                <button
                  onClick={() => {
                    select(previous?.tab ?? 1);
                    remember(undefined);
                    if (previous)
                      requestAnimationFrame(() =>
                        window.scrollTo(0, previous.top),
                      );
                  }}
                >
                  Return to {labels[previous?.tab ?? 1]}
                </button>
              )}
              {[1, 6, 8].includes(tab) && !compact && (
                <>
                  <p>
                    Rounds won · {percent(a.overview.wins)}{" "}
                    {a.comparison.effect != null && " · " + a.comparison.label}
                  </p>
                  {tab !== 6 && (
                    <Switch
                      label="Team measures"
                      items={["Performance", "Style"]}
                      selected={style ? "Style" : "Performance"}
                      name={(v) => v}
                      choose={(v) => mode(v === "Style")}
                    />
                  )}
                  {style && tab !== 6 ? (
                    <details open>
                      <summary>Cast distribution</summary>
                      <Plot
                        labels={["None", "One", "Multiple"]}
                        values={a.overview.bins.map((n) =>
                          a.overview.bins.reduce((x, y) => x + y)
                            ? (100 * n) /
                              a.overview.bins.reduce((x, y) => x + y)
                            : null,
                        )}
                        choose={(i) =>
                          highlight(
                            a.rounds.find(
                              (r) =>
                                r.clean && Math.min(2, r.casts.length) === i,
                            )?.anchor,
                          )
                        }
                      />
                      <p>
                        Clean rounds with zero, one or multiple casts ·{" "}
                        {a.overview.bins.join(" / ")}.{" "}
                        {a.overview.first != null &&
                          "Median first cast " +
                            a.overview.first.toFixed(2) +
                            " s across " +
                            a.overview.timed +
                            " timed rounds."}
                      </p>
                    </details>
                  ) : (
                    <Performance
                      key={JSON.stringify([
                        mapKey,
                        query.team,
                        query.side,
                        query.player,
                      ])}
                      a={a}
                      open={inspect}
                    />
                  )}
                </>
              )}
              {tab === 3 && cleared && (
                <p role="status">
                  Ability selection reset to All abilities for this scope.
                </p>
              )}
              {tab === 3 && (
                <button
                  aria-pressed={!subject}
                  onClick={() => update({ player: undefined })}
                >
                  General
                </button>
              )}
              {tab === 0 ? (
                <Match
                  a={a}
                  key={JSON.stringify([
                    mapKey,
                    a.sid,
                    a.mapId,
                    a.context.team,
                    query.side,
                  ])}
                  game={mapKey}
                  saved={outcomes.current}
                  remember={(next) => {
                    if (state.highlight) return;
                    outcomes.current = next;
                    if (memory?.current?.game === mapKey)
                      memory.current.outcomes = next;
                  }}
                  revision={matchRevision}
                  form={recent}
                  official={official}
                  jump={(m) => state.jump(m, currentTeam!)}
                  select={highlight}
                />
              ) : tab === 3 ? (
                <Utility
                  key={mapKey}
                  game={mapKey}
                  a={a}
                  saved={
                    utility.current?.game === mapKey
                      ? utility.current
                      : undefined
                  }
                  remember={(v) => {
                    if (state.highlight) return;
                    utility.current = v;
                    if (memory?.current?.game === mapKey)
                      memory.current.utility = v;
                  }}
                  reference={utilityReference}
                  map={utilityMap}
                  select={highlight}
                  jump={(m) => state.jump(m, currentTeam!, [m.player])}
                  revision={matchRevision}
                />
              ) : tab === 4 ? (
                <Operator
                  a={a}
                  game={mapKey}
                  key={mapKey}
                  player={query.player}
                  side={query.side}
                  score={
                    official?.score ||
                    (!device?.query
                      ? resultRow(
                          entry?.maps?.find((v) => v.id === a.mapId) ?? {
                            id: a.mapId,
                            name: a.context.map,
                          },
                          entry?.names,
                        ).score
                      : "")
                  }
                  initialRound={point?.round}
                  saved={op.current}
                  remember={(v) => {
                    if (state.highlight) return;
                    op.current = v;
                    if (memory?.current?.game === mapKey)
                      memory.current.operator = v;
                  }}
                  pick={(player) => update({ player, family: undefined })}
                  portrait={(name) => (
                    <Portrait key={portraits} agent={name} icons={icons} />
                  )}
                  retry={() => {
                    assign(undefined);
                    retryPortraits((x) => x + 1);
                  }}
                  findings={
                    state.error ? (
                      <button onClick={state.retry}>Retry Findings</button>
                    ) : !revision ? (
                      <span>Findings unavailable</span>
                    ) : undefined
                  }
                  jump={(m, id) => state.jump(m, currentTeam!, [id])}
                />
              ) : tab === 6 ? (
                a.profile && subject ? (
                  <RecordedPerformance
                    game={mapKey}
                    sid={a.sid}
                    mapId={a.mapId}
                    profile={a.profile}
                    revision={
                      data?.revision === revision && state.current?.final
                        ? revision
                        : undefined
                    }
                    saved={performance.current}
                    remember={(next) => {
                      if (state.highlight) return;
                      performance.current = next;
                      if (memory?.current?.game === mapKey)
                        memory.current.performance = next;
                    }}
                  />
                ) : (
                  <p role="status">
                    Select a player to view recorded performance.
                  </p>
                )
              ) : (
                <Ledger
                  a={a}
                  tab={tab}
                  point={tab === 5 ? relatedPoint : point}
                  select={highlight}
                  jump={(m) => state.jump(m, currentTeam!, [subject?.id])}
                  portrait={(name) => <Portrait agent={name} icons={icons} />}
                />
              )}
              {tab === 2 && (
                <MatchLinks a={a} revision={matchRevision} lineup />
              )}
              {![0, 2, 3, 4, 6].includes(tab) &&
                revision &&
                data?.revision === revision &&
                (a.total > 0 || family) && (
                  <details
                    open
                    className="ec-linked-findings"
                    aria-label={
                      family ? "Same-family findings" : "Linked findings"
                    }
                  >
                    <summary>
                      {family ? "Same-family findings" : "Linked findings"} ·{" "}
                      {a.total}
                    </summary>
                    {family && (
                      <button
                        onClick={() => {
                          update({ family: undefined });
                          filter(undefined);
                        }}
                      >
                        All families
                      </button>
                    )}
                    {a.patterns.map((row) => (
                      <FindingLink key={row.id} row={row} revision={revision} />
                    ))}
                    {!!query.page && (
                      <button
                        onClick={() => set({ ...query, page: query.page! - 1 })}
                      >
                        Previous
                      </button>
                    )}
                    {((query.page ?? 0) + 1) * 8 < a.total && (
                      <button
                        onClick={() =>
                          set({ ...query, page: (query.page ?? 0) + 1 })
                        }
                      >
                        Next
                      </button>
                    )}
                  </details>
                )}
            </>
          )}
        </div>
      </div>
      {a && tab !== 4 && (
        <Related
          revision={revision}
          a={a}
          point={relatedPoint}
          select={highlight}
          jump={(m, team) => state.jump(m, team)}
        />
      )}
      {a && tab === 3 && <a href="#analysis/vod">Video &amp; Highlights</a>}
      <nav className="quick">
        <a href="#analysis/limits">Limitations</a>
      </nav>
      {tab !== 4 && tab !== 3 && (
        <details onToggle={(e) => expand(e.currentTarget.open)}>
          <summary>Source reports</summary>
          {extra &&
            children?.(
              tab === 7 ? "tactical/operator-profiler" : (routes[tab] ?? route),
            )}
        </details>
      )}
    </section>
  );
}
