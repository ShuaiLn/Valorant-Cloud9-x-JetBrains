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
import { catalog } from "../../heat-plane";
import { norm } from "../../device-scope";
import { AgentIcon } from "../replay/Board";
import {
  unpack,
  type Batch,
  type Analysis,
  type Query,
  type Moment,
} from "./model";
import { describe } from "./Details";
import { Performance, percent, Plot } from "./Plots";
import { Related } from "../simulation/Economy";
import { Ledger } from "./Ledger";
import { fragment, type Route } from "../navigation/routes";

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
function useSticky(active: boolean) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const section = root.current,
      score = document.querySelector<HTMLElement>(".ec-score");
    const nav = section?.querySelector<HTMLElement>(".ec-local");
    if (!section || !nav || !active) return;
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
  }, [active]);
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
}: {
  route: Route;
  children: ReactNode;
}) {
  const state = useContext(Context)!;
  const revision = state.current?.revision;
  const branch = state.branch;
  const origin = useRef<string | undefined>(undefined);
  const mapKey = JSON.stringify([
    revision,
    state.target?.sid,
    state.target?.mapId,
  ]);
  // A temporary evidence visit can change the scoreboard without changing the analysis.
  const last = useRef(mapKey);
  useLayoutEffect(() => {
    if (state.highlight) {
      origin.current ??= last.current;
    } else last.current = mapKey;
  }, [mapKey, state.highlight]);
  const [query, set] = useState<Query>({});
  const [tab, select] = useState(Math.max(0, routes.indexOf(route)));
  const [ready, show] = useState(false);
  useLayoutEffect(() => {
    if (!revision) {
      load(undefined);
      set({});
      highlight(undefined);
      show(false);
      expand(false);
    }
  }, [revision]);
  const [icons, assign] = useState<Record<string, string>>();
  const [data, load] = useState<{ key: string; a?: Analysis }>();
  const [style, mode] = useState(false);
  const [point, highlight] = useState<Moment>();
  const [previous, remember] = useState<{ tab: number; top: number }>();
  const [family, filter] = useState<string>();
  const [extra, expand] = useState(false);
  const root = useSticky(!!revision);
  const [sync, refresh] = useState(0);
  const key = JSON.stringify([revision, query, sync]);
  const a = data?.key === key ? data.a : undefined;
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
    if (!node || !revision) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        show(true);
        io.disconnect();
      }
    });
    io.observe(node);
    return () => io.disconnect();
  }, [revision]);
  useEffect(() => {
    if (!revision) return;
    if (state.highlight) return;
    if (origin.current) {
      const restored = origin.current === mapKey;
      origin.current = undefined;
      if (restored) return;
    }
    if (branch) {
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
      const { sid, mapId } = state.target;
      set({
        sid,
        mapId,
        team:
          "team" in state.target && typeof state.target.team === "string"
            ? state.target.team
            : undefined,
      });
      select(Math.max(0, routes.indexOf(route)));
      highlight(undefined);
      filter(undefined);
    }
  }, [
    state.highlight,
    branch,
    route,
    revision,
    branch ? null : state.target?.sid,
    branch ? null : state.target?.mapId,
    branch || !("team" in state.target) ? null : state.target.team,
  ]);
  useEffect(() => {
    if (
      !ready ||
      !revision ||
      !state.client ||
      state.detail ||
      data?.key === key
    )
      return;
    const signal = new AbortController();
    const client = state.client;
    async function read() {
      if (
        client &&
        "analysis" in client &&
        typeof client.analysis === "function"
      ) {
        return unpack(
          await client.analysis(
            { focus: state.focus, revision, analysis: query },
            signal.signal,
          ),
        );
      }
      const parts: Batch[] = [];
      do {
        signal.signal.throwIfAborted();
        const part = await client!.call<Batch & { revision: string }>(
          "findings",
          {
            focus: state.focus,
            revision,
            analysis: query,
            offset: parts.length,
          },
          signal.signal,
        );
        if (part.revision !== revision) throw Error("expired");
        parts.push(part);
      } while (parts.at(-1)!.next != null);
      return unpack(parts);
    }
    read()
      .then((a) => {
        if (!signal.signal.aborted) load({ a, key });
      })
      .catch(() => {
        if (!signal.signal.aborted) load({ key });
      });
    return () => signal.abort();
  }, [ready, key, state.client, !!state.detail]);
  useEffect(() => {
    if (ready && !icons)
      void catalog()
        .then((c) => assign(c.portraits))
        .catch(() => {});
  }, [ready]);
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
    select(t);
    mode(false);
    highlight(undefined);
    filter(undefined);
    if (q !== query || query.player || query.family || query.page)
      set({ ...q, page: 0, player: undefined, family: undefined });
    requestAnimationFrame(align);
  }
  const update = (q: Partial<Query>) => {
    set({ ...query, ...q, page: 0 });
    highlight(undefined);
  };
  const activeRound =
    state.target?.sid === a?.sid && state.target?.mapId === a?.mapId
      ? state.target?.round
      : undefined;
  const relatedPoint =
    point ?? a?.rounds.find((r) => r.round === activeRound)?.anchor;
  const subject = a?.roster.find((p) => p.id === query.player);
  const compact = !!subject && [1, 5, 8].includes(tab);
  function inspect(i: number) {
    const t = a!.trend[i];
    update({ sid: t.sid, mapId: t.mapId });
  }
  const currentTeam = a?.context.team;
  const other = a?.teams.find(([id]) => id !== currentTeam);
  const scope = a?.context;
  const saved = branch?.back;
  return (
    <section
      ref={root}
      className="ec-detailed ec-intel"
      aria-label="Detailed Analysis"
    >
      <h2>Detailed Analysis</h2>
      {revision ? (
        <>
          {a && (
            <div className="ec-players ec-scroll" aria-label="Players">
              {a.roster.map((p) => (
                <button
                  key={p.id}
                  data-linked={
                    branch?.moment === point && !!point && point.player === p.id
                  }
                  aria-pressed={subject?.id === p.id}
                  data-holder={
                    tab === 4 &&
                    a.rounds.some(
                      (r) =>
                        (!point || point.round === r.round) &&
                        r.facts.some(
                          (f) =>
                            f.family === "operator" &&
                            f.subject === p.id &&
                            f.phrase.includes("held an Operator"),
                        ),
                    )
                  }
                  onClick={() => {
                    update({
                      player: p.id === query.player ? undefined : p.id,
                      family: undefined,
                    });
                    filter(undefined);
                    if ([0, 2, 7].includes(tab)) select(1);
                  }}
                >
                  <Portrait agent={p.agent} icons={icons} />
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
              name={(v) => names[labels.indexOf(v)]}
              choose={(v) => change(labels.indexOf(v))}
            />
          </div>
          <div
            role="tabpanel"
            ref={panel}
            tabIndex={-1}
            aria-label={names[target]}
          >
            {saved && <button onClick={saved}>Return to finding</button>}
            {!a ? (
              data?.key === key ? (
                <p role="alert">
                  Linked analysis unavailable.{" "}
                  <button onClick={() => refresh(sync + 1)}>Retry</button>
                </p>
              ) : (
                <p role="status">Loading observations…</p>
              )
            ) : (
              <>
                <div className="ec-actions">
                  <Choice
                    label="Team"
                    value={currentTeam!}
                    options={Object.fromEntries(a.teams)}
                    select={(team) => change(tab === 6 ? 1 : tab, { team })}
                  />
                  <Choice
                    label="Historical map"
                    value={String(
                      a.maps.findIndex(
                        (v) => v.sid === a.sid && v.mapId === a.mapId,
                      ),
                    )}
                    options={Object.fromEntries(
                      a.maps.map((t, i) => [
                        i,
                        t.date + " · " + t.map + " · " + (i + 1),
                      ]),
                    )}
                    select={(i) => {
                      const t = a.maps[Number(i)];
                      change(tab === 6 ? 1 : tab, {
                        team: currentTeam,
                        sid: t.sid,
                        mapId: t.mapId,
                      });
                    }}
                  />
                  <Choice
                    label="Side"
                    value={query.side ?? ""}
                    options={Object.fromEntries(
                      ["", ...a.sides].map((s) => [s, s || "Both sides"]),
                    )}
                    select={(side) => update({ side })}
                  />
                  {other && [1, 8].includes(tab) && (
                    <button
                      onClick={() =>
                        change(tab === 8 ? 1 : 8, { team: other[0] })
                      }
                    >
                      {tab === 8 ? "Team" : "Opponent"} Intelligence
                    </button>
                  )}
                  {[4, 7].includes(tab) && (
                    <button onClick={() => change(tab === 4 ? 7 : 4)}>
                      {tab === 4 ? "Spike Intelligence" : "Operator Profiler"}
                    </button>
                  )}
                </div>
                <p className="ec-kicker">
                  {scope?.name} · {scope?.date} · {scope?.map} {scope?.patch} ·{" "}
                  {a.rounds.length} rounds
                  {!state.current?.final ? " · Partial history" : ""}
                </p>
                {subject && (
                  <h3>
                    {subject.name} · {subject.agent}
                  </h3>
                )}
                {point && (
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
                      View Replay
                    </button>
                  </div>
                )}
                {compact && (
                  <>
                    <Performance
                      a={a}
                      inspect={highlight}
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
                      {a.comparison.effect != null &&
                        " · " + a.comparison.label}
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
                    {style ? (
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
                      <Performance a={a} inspect={highlight} open={inspect} />
                    )}
                  </>
                )}
                {tab === 3 && (
                  <button
                    aria-pressed={!subject}
                    onClick={() => update({ player: undefined })}
                  >
                    General
                  </button>
                )}
                <Ledger
                  a={a}
                  tab={tab}
                  point={tab === 5 ? relatedPoint : point}
                  select={highlight}
                  jump={(m) => state.jump(m, currentTeam!, [subject?.id])}
                  portrait={(name) => <Portrait agent={name} icons={icons} />}
                />
                {(a.total > 0 || family) && (
                  <details open className="ec-findings">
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
          {a && (
            <Related
              revision={revision}
              a={a}
              point={relatedPoint}
              select={highlight}
              jump={(m, team) => state.jump(m, team)}
            />
          )}
          <nav className="quick">
            <a href="#analysis/vod">Video &amp; Highlights</a>
            <a href="#analysis/limits">Limitations</a>
          </nav>
        </>
      ) : (
        <Choice<string>
          label="Analysis section"
          options={Object.fromEntries(
            routes.map((r, i) => [
              r,
              [
                ...labels,
                "Player Intelligence",
                "Match history",
                "Opponent Intelligence",
              ][i],
            ]),
          )}
          value={route}
          select={(r) => {
            location.hash = fragment(r as Route);
          }}
        />
      )}
      {revision ? (
        <details onToggle={(e) => expand(e.currentTarget.open)}>
          <summary>Source reports</summary>
          {extra && children}
        </details>
      ) : (
        children
      )}
    </section>
  );
}
