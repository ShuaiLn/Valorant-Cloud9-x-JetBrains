import {
  lazy,
  Suspense,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Context } from "../findings/List";
import { Choice, Dialog } from "../design-system/controls";
import type { Request, Result, Anchor, Module } from "./advanced";
import type { OperatorView } from "./Operator";
import type { Moment } from "./model";
import { method } from "./similarity";
const Chart = lazy(() => import("../design-system/Chart"));
const scopes = ["Current Map", "Selected Matches", "Historical"];
const titles = {
  tendencies: "Operator Tendencies",
  economy: "Operator Economy",
  insights: "Operator Tactical Insights",
  comparison: "Historical Comparison",
  similar: "Similar Operator Rounds",
};
type Body<K extends Module> = Extract<Result, { kind: K }>["data"];
type Props = {
  query: Omit<Request, "module">;
  current?: number;
  hasEvidence: boolean;
  first?: number;
  view: OperatorView;
  update: (v: Partial<OperatorView>) => void;
  remember: (v: Partial<OperatorView>) => void;
  portrait: (name: string) => ReactNode;
};
type Client = NonNullable<
  NonNullable<React.ContextType<typeof Context>>["client"]
>;
type Page = {
  head?: Result;
  refs: Anchor[];
  offset: number;
  snapshot: string;
  next: number | null;
};
export async function readSection(
  client: Client,
  advanced: Request,
  signal: AbortSignal,
  authorized: () => boolean,
) {
  let head: Result | undefined,
    snapshot: string | undefined,
    offset = 0;
  const refs: Anchor[] = [];
  do {
    signal.throwIfAborted();
    if (!authorized()) throw Error("expired");
    const page: Page = await client.call<Page>(
      "findings",
      { advanced, focus: "operator", offset, snapshot },
      signal,
    );
    signal.throwIfAborted();
    if (
      !authorized() ||
      !page.snapshot ||
      page.offset !== offset ||
      page.refs.length > 100 ||
      (offset
        ? snapshot !== page.snapshot || page.head
        : page.head?.kind !== advanced.module)
    )
      throw Error("stale");
    head ??= page.head;
    snapshot = page.snapshot;
    refs.push(...page.refs);
    if (page.next === null) break;
    if (page.next !== offset + 100 || page.refs.length !== 100)
      throw Error("invalid");
    offset = page.next;
  } while (true);
  return { ...head!, refs };
}
const fmt = (x: number | null | undefined) =>
  x == null ? "—" : String(+x.toFixed(2));
type Rate = { n: number; d: number; excluded: number };
const rate = ({ n, d, excluded }: Rate) =>
  (d ? ((100 * n) / d).toFixed(1) + "%" : "—") +
  " (" +
  n +
  "/" +
  d +
  ")" +
  (excluded ? " · " + excluded + " excluded" : "");
const stage = [
  "Post-pistol",
  "First half · early",
  "First half · late",
  "Second half · early",
  "Second half · late",
  "Overtime",
];
function Tendencies({
  watch,
  data: d,
  portrait,
}: {
  watch: Watch;
  data: Body<"tendencies">;
  portrait: Props["portrait"];
}) {
  const names = ["Attack", "Defense"];
  return (
    <>
      <p>
        Current map · {d.unknownSide} rounds without a resolved side. A dash
        means incomplete or unavailable evidence.
      </p>
      <div className="oa-grid">
        {[
          "OP rounds",
          "OP kills",
          "First Blood",
          "Damage",
          "Held-round wins",
        ].map((label, i) => {
          const values = d.sides.map(
            (s) =>
              [
                s.h + s.n ? s.h : null,
                s.kills.value,
                s.first.value,
                s.damage.value,
                s.held.d ? s.held.n / s.held.d : null,
              ][i],
          );
          return (
            <div key={label}>
              <strong>{label}</strong>
              {d.sides.map((s, j) => (
                <div key={j} className="oa-bar">
                  <span>{names[j]}</span>
                  <meter
                    aria-label={names[j] + " " + label}
                    hidden={values[j] == null}
                    value={values[j] ?? 0}
                    max={
                      i === 4 ? 1 : Math.max(1, ...values.map((v) => v ?? 0))
                    }
                  />
                  <span>
                    {i === 4
                      ? rate(s.held)
                      : i === 0
                        ? rate({ n: s.h, d: s.h + s.n, excluded: s.unknown })
                        : fmt(values[j]) +
                          " · " +
                          [0, s.kills.known, s.first.known, s.damage.known][i] +
                          "/" +
                          s.total +
                          " known"}
                  </span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <h4>Timing</h4>
      {d.stages ? (
        <>
          <p>
            Post-pistol overlaps regulation. Early covers the first six rounds
            of each half.
          </p>
          <div className="oa-grid">
            {d.stages.map((s, i) => (
              <div key={i}>
                {stage[i]} ·{" "}
                {rate({ n: s.h, d: s.h + s.n, excluded: s.unknown })}
              </div>
            ))}
          </div>
        </>
      ) : (
        <p>Regulation format unverified.</p>
      )}
      {d.positions == null ? (
        <p>
          Position tendencies unavailable. Historical map registration is
          unverified.
        </p>
      ) : (
        d.positions.length > 0 && (
          <>
            <h4>Repeated Operator positions</h4>
            <p>
              Observed with the Operator in the current map and earlier matching
              selections. Each round counts once per zone and phase.
            </p>
            {d.positions.map((v, i) => (
              <div key={i}>
                <p>
                  {v.side} · {v.agent} · {v.phase} · {v.zone} ({v.floor}) ·{" "}
                  {v.refs.length} rounds across {v.series} series
                </p>
                <div className="oa-links">{v.refs.map((j) => watch(j))}</div>
              </div>
            ))}
          </>
        )
      )}
      <h4>Opening contests</h4>
      <div className="oa-grid">
        {[
          ["Opening Kills", fmt(d.kills) + " confirmed OP openers"],
          ["Opening Deaths", fmt(d.deaths) + " holder first deaths"],
          ["Opening Duel Success", rate(d.duels)],
          ["First Blood Conversion", rate(d.conversion)],
          ["First Death Recovery", rate(d.recovery)],
        ].map(([label, value]) => (
          <div key={label}>
            <strong>{label}</strong>
            <div>{value}</div>
          </div>
        ))}
      </div>
      <p>
        Duels include only OP opening wins and holder first deaths. Excluded{" "}
        {d.other} other-weapon wins and {d.unknown} unresolved openers.
        Conversion and recovery use known team outcomes.
      </p>
      {!!d.agents.length && (
        <>
          <h4>By Agent</h4>
          <p>
            Current and earlier selected series · same player, team, map and
            patch
          </p>
          {d.agents.map((a) => (
            <div className="oa-agent" key={a.name}>
              {portrait(a.name)}
              <strong>
                {a.name} · {a.series} series · {a.total} rounds
              </strong>
              {["Possession", "Kills", "First Blood", "Held wins"].map(
                (k, i) => {
                  const v = [a.h, a.kills.value, a.first.value, a.held.n][i];
                  return (
                    <div key={k}>
                      {k} ·{" "}
                      {
                        [
                          rate({ n: a.h, d: a.h + a.n, excluded: a.unknown }),
                          fmt(v),
                          fmt(v),
                          rate(a.held),
                        ][i]
                      }
                      <meter
                        aria-label={a.name + " " + k}
                        hidden={v == null}
                        value={v ?? 0}
                        max={Math.max(
                          1,
                          ...d.agents.map(
                            (s) =>
                              [s.h, s.kills.value, s.first.value, s.held.n][
                                i
                              ] ?? 0,
                          ),
                        )}
                      />
                    </div>
                  );
                },
              )}
            </div>
          ))}
        </>
      )}
    </>
  );
}
function Economy({
  data: d,
  current,
  update,
}: { data: Body<"economy"> } & Pick<Props, "current" | "update">) {
  const selected = d.points.find((p) => p.round === current);
  const choose = (i: number) =>
    update({ round: d.points[i].round, event: undefined, expanded: false });
  return (
    <>
      <div className="oa-grid">
        <div>
          First observed · {d.runs.length ? "R" + d.runs[0].first : "—"}
        </div>
        <div>
          Longest run ·{" "}
          {d.runs.length
            ? Math.max(...d.runs.map((r) => r.last - r.first + 1))
            : "—"}
        </div>
        <div>OP win rate · {rate(d.summary.held)}</div>
        <div>Non-OP win rate · {rate(d.summary.absent)}</div>
      </div>
      <p>
        Confirmed runs ·{" "}
        {d.runs
          .map((r) => "R" + r.first + (r.last > r.first ? "–" + r.last : ""))
          .join(", ") || "None"}{" "}
        · {d.summary.unknown} unresolved rounds outside both rates
      </p>
      <strong>Equipment at freeze end · Credits</strong>
      <p>
        ● Player　◆ Team of five　<span className="op-gold">● OP round</span>
      </p>
      <div className="oa-plot">
        <Suspense fallback={<p>Loading chart…</p>}>
          <Chart
            radar={false}
            line
            max={Math.max(1, ...d.points.map((p) => p.team ?? p.value ?? 0))}
            labels={d.points.map((p) => "R" + p.round)}
            gold={d.points.map((p) => !!p.held)}
            series={[
              { name: "Player", values: d.points.map((p) => p.value) },
              { name: "Team", values: d.points.map((p) => p.team) },
            ]}
            select={choose}
          />
        </Suspense>
      </div>
      <div className="oa-rail">
        {d.points.map((p, i) => (
          <button
            key={p.round}
            className={p.held ? "op-gold" : ""}
            aria-pressed={current === p.round}
            aria-label={
              "Round " +
              p.round +
              " · Player " +
              fmt(p.value) +
              " · Team " +
              fmt(p.team)
            }
            onClick={() => choose(i)}
          >
            R{p.round}
          </button>
        ))}
      </div>
      {selected && (
        <p role="status">
          R{current} · Player {fmt(selected.value)} · Team {fmt(selected.team)}{" "}
          · {selected.actions.join(", ") || "No verified OP event"} ·{" "}
          {selected.retained ? "Retention verified" : "Retention unknown"} ·{" "}
          {selected.actions.includes("Purchase")
            ? "Purchase verified"
            : "Purchase unknown"}
        </p>
      )}
    </>
  );
}
const moment = (r: Anchor) =>
  ({
    ...r,
    time: undefined,
    actor: undefined,
    target: undefined,
    item: undefined,
    xy: undefined,
    gap: false,
  }) as Moment;
type Watch = (ref: number, label?: string) => ReactNode;
function Comparison({
  data: d,
  watch,
}: {
  data: Body<"comparison">;
  watch: Watch;
}) {
  const labels = [
    "OP round share",
    "OP kills",
    "First Blood",
    "Held win rate",
    "OP damage",
  ];
  function table(g: typeof d.current, compare: boolean) {
    return (
      <>
        <p>
          {g.series} series · {g.games} {g.games === 1 ? "map" : "maps"} ·{" "}
          {g.summary.total} rounds · {g.summary.unknown} unresolved custody{" "}
          {g.series < 3 && "· Small sample"}
        </p>
        <div className={compare ? "oa-table" : "oa-table oa-single"}>
          <strong>Measure</strong>
          <strong>{compare || g === d.current ? "Current" : "Group"}</strong>
          {compare && (
            <>
              <strong>Earlier</strong>
              <strong>Change</strong>
            </>
          )}
          {labels.map((label, i) => {
            const isRate = i === 0 || i === 3;
            const cell = (v: (typeof g.values)[number]) => (
              <div>
                {fmt(v.value)}
                {isRate && v.value != null ? "%" : ""}
                <small>
                  {isRate ? v.n / 100 + "/" + v.d + " · " : ""}
                  {v.maps} {v.maps === 1 ? "map" : "maps"} · {v.rounds} rounds
                </small>
              </div>
            );
            const a = d.current.values[i],
              b = g.values[i],
              delta =
                a.value != null && b.value != null ? a.value - b.value : null;
            return (
              <div className="oa-line" key={label}>
                <span>{label}</span>
                {cell(compare ? a : b)}
                {compare && (
                  <>
                    {cell(b)}
                    <span>
                      {delta == null
                        ? "—"
                        : (delta > 0 ? "+" : "") +
                          fmt(delta) +
                          (isRate ? " pp" : "")}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <details>
          <summary>Source rounds · {g.refs.length}</summary>
          <div className="oa-links">{g.refs.map((i) => watch(i))}</div>
        </details>
      </>
    );
  }
  return (
    <>
      <p>Counts per eligible map · pooled rates · pp means percentage points</p>
      {table(d.current, false)}
      {d.groups.map((g, i) => (
        <section key={i}>
          <h4>{g.label}</h4>
          {!g.compatible && (
            <p>
              Separate group · incompatible with current selection. Scoped
              values only.
            </p>
          )}
          {table(g, g.compatible)}
        </section>
      ))}
      {Object.entries(d.excluded).map(([reason, n]) => (
        <span key={reason}>
          {reason} excluded · {n}{" "}
        </span>
      ))}
    </>
  );
}

function Section({
  q,
  props,
  onEmpty,
}: {
  q: Request;
  props: Props;
  onEmpty: () => void;
}) {
  const state = useContext(Context)!;
  const { view, update, remember } = props;
  const [result, set] = useState<Result>();
  const [error, fail] = useState(false);
  const [retry, again] = useState(0);
  const [external, opt] = useState(false);
  const node = useRef<HTMLDivElement>(null);
  const scope = q.scope ?? scopes[0];
  const request = { ...q, ...(external && { external: true }) };
  useEffect(() => {
    const controller = new AbortController();
    set(undefined);
    fail(false);
    if (state.client)
      void readSection(
        state.client,
        request,
        controller.signal,
        state.authorized,
      )
        .then((r) => {
          if (controller.signal.aborted) return;
          if (r.kind === "insights" && !r.data.length) onEmpty();
          else set(r);
        })
        .catch(() => {
          if (!controller.signal.aborted) fail(true);
        });
    else fail(true);
    return () => controller.abort();
  }, [state.client, state.scope, external, retry]);
  useLayoutEffect(() => {
    if (!result || !node.current || !view.returnTo) return;
    const target = Array.from(
      node.current.querySelectorAll<HTMLElement>("[data-return]"),
    ).find((b) => b.dataset.return === view.returnTo?.id);
    if (target) {
      target.closest("details")?.setAttribute("open", "");
      target.focus({ preventScroll: true });
      window.scrollTo(0, view.returnTo.top);
      update({ returnTo: undefined });
    }
  }, [result]);
  const watch: Watch = (i, label) => {
    const ref = result!.refs[i],
      id = JSON.stringify([
        q.module,
        ref.sid,
        ref.mapId,
        ref.round,
        ref.eventId,
        label ?? view.inspect,
      ]);
    return (
      <button
        key={i}
        data-return={id}
        data-index={ref.index}
        disabled={!ref.eventId}
        onClick={(e) => {
          if (!state.authorized() || !ref.eventId) return;
          e.currentTarget.focus({ preventScroll: true });
          const sizes = { ...view.sizes };
          node.current
            ?.closest(".oa-stack")
            ?.querySelectorAll<HTMLElement>("[data-section]")
            .forEach(
              (n) => (sizes[n.dataset.section as Module] = n.offsetHeight),
            );
          remember({ sizes, returnTo: { id, top: window.scrollY } });
          state.jump(moment(ref), ref.team, [ref.player]);
        }}
      >
        {q.module === "tendencies" && "Replay · "}
        {label ?? [ref.date, ref.map, ref.sid, "R" + ref.round].join(" · ")}
        {!ref.eventId && " · Replay unavailable"}
      </button>
    );
  };
  const body = () => {
    if (error)
      return (
        <div role="alert">
          {titles[q.module]} unavailable.{" "}
          <button onClick={() => again((n) => n + 1)}>
            Retry {titles[q.module]}
          </button>
        </div>
      );
    if (!result)
      return (
        <div
          role="status"
          className="oa-skeleton"
          style={
            view.sizes?.[q.module]
              ? { height: view.sizes[q.module]! - 20, maxHeight: "none" }
              : undefined
          }
        >
          Loading {titles[q.module]}…
        </div>
      );
    switch (result.kind) {
      case "tendencies":
        return (
          <Tendencies
            watch={watch}
            data={result.data}
            portrait={props.portrait}
          />
        );
      case "economy":
        return (
          <Economy data={result.data} current={props.current} update={update} />
        );
      case "comparison":
        return (
          <>
            <Comparison data={result.data} watch={watch} />
            {scope !== scopes[0] && (
              <>
                {!result.data.groups.length && (
                  <p>No qualifying comparison maps.</p>
                )}
                <p>
                  Excluded rounds · {result.exclusions.order} later or
                  unresolved · {result.exclusions.identity} other player ·{" "}
                  {result.exclusions.side} other side · {result.exclusions.self}{" "}
                  same series
                </p>
                <p>
                  Exact historical identities only. Broader patch and lineup
                  tiers have no independent qualification.
                </p>
              </>
            )}
          </>
        );
      case "similar": {
        const d = result.data;
        if (!d)
          return (
            <>
              R{props.current} · No confirmed possession.{" "}
              {props.first != null && (
                <button
                  onClick={() =>
                    update({
                      round: props.first,
                      event: undefined,
                      expanded: false,
                    })
                  }
                >
                  Go to R{props.first}
                </button>
              )}
            </>
          );
        const tier = (rows: typeof d.same) =>
          rows.length ? (
            rows.map((c) => {
              const r = result.refs[c.ref];
              return (
                <div className="oa-result" key={c.ref}>
                  <div>
                    <strong>
                      {c.match} · {r.date} · {r.map} · R{r.round}
                    </strong>
                    <div>
                      {c.name} · {c.side} · OP kills {fmt(c.kills)} ·{" "}
                      {c.won == null
                        ? "Outcome unknown"
                        : c.won
                          ? "Win"
                          : "Loss"}
                    </div>
                  </div>
                  <div>
                    Similarity {fmt(c.score)}/100
                    <div>
                      Coverage {c.coverage}/100 · Through {fmt(c.common)} s
                    </div>
                  </div>
                  {watch(c.ref, "Watch Replay")}
                </div>
              );
            })
          ) : (
            <p>
              {d.reason || "No qualifying rounds with comparable evidence."}
            </p>
          );
        return (
          <>
            <strong>R{props.current} · Same team and player</strong>
            <p>
              Experimental · {method} · Unvalidated for relevance or prediction.
              Up to 30 seconds of common observation. Missing weights stay open.
            </p>
            {tier(d.same)}
            <label>
              <input
                type="checkbox"
                checked={external}
                onChange={(e) => {
                  set(undefined);
                  opt(e.target.checked);
                }}
              />{" "}
              Compare other authorized teams for this query
            </label>
            {external && (
              <>
                <h4>Other teams</h4>
                {d.blocked ? (
                  <p>
                    Withheld · independent player similarity validation
                    unavailable.
                  </p>
                ) : (
                  tier(d.other)
                )}
              </>
            )}
          </>
        );
      }
      case "insights": {
        const list = result.data;
        return (
          <>
            {list
              .slice(0, !view.more && list.length > 5 ? 3 : undefined)
              .map((row) => {
                const rounds = row.active
                  .map((i) => "R" + result.refs[i].round)
                  .join(", ");
                const id = JSON.stringify([
                  "operator",
                  row.id,
                  q.team,
                  q.sid,
                  q.mapId,
                  q.player,
                  q.side,
                ]);
                const added = state.draft.items.some((x) => x.id === id);
                const pattern = row.phrase + " · " + row.side;
                const sample =
                  row.active.length +
                  " of " +
                  row.sampleSize +
                  " resolved defensive rounds (" +
                  rounds +
                  ")";
                const risk =
                  "Long opening angles could be contested. Positions are unverified.";
                const response =
                  "Prepare recon, flashes or smoke to check long angles before crossing.";
                return (
                  <section key={row.id}>
                    <strong>{pattern}</strong>
                    <p>
                      {row.anchors.length} supporting rounds · {row.series}{" "}
                      series ·{" "}
                      {row.known == null
                        ? "Opportunity coverage unknown"
                        : row.known +
                          " of " +
                          row.tested +
                          " opportunities resolved"}
                      . {row.series < 2 && "Single series observation."}
                    </p>
                    <button
                      aria-expanded={view.inspect === row.id}
                      onClick={() =>
                        update({
                          inspect: view.inspect === row.id ? undefined : row.id,
                        })
                      }
                    >
                      Inspect evidence
                    </button>
                    {watch(
                      row.active[0],
                      "Replay R" + result.refs[row.active[0]].round,
                    )}
                    {view.inspect === row.id && (
                      <Dialog
                        title={pattern}
                        close={() => update({ inspect: undefined })}
                      >
                        <div className="ec-inspect">
                          <p>
                            {row.anchors.length} supporting rounds across{" "}
                            {row.series} series. Only direct player evidence is
                            included.
                          </p>
                          <p>Reference-v2 score · {fmt(row.score)}</p>
                          <div className="oa-links">
                            {row.anchors.map((i) => watch(i))}
                          </div>
                        </div>
                      </Dialog>
                    )}
                    {row.counter && (
                      <div className="oa-counter">
                        <strong>
                          Observed Pattern · Defensive Operator usage
                        </strong>
                        <p>Supporting Evidence · {sample} on this map</p>
                        <p>Potential Risk · {risk}</p>
                        <p>Suggested Counter · {response}</p>
                        <details>
                          <summary>Related Rounds</summary>
                          <div className="oa-links">
                            {row.anchors.map((i) => watch(i))}
                          </div>
                        </details>
                        <button
                          disabled={added || !state.current?.final}
                          onClick={() =>
                            state.addCounter(
                              id,
                              q.team,
                              [pattern, sample, risk, response].join(" · "),
                              row.anchors.map((i) => moment(result.refs[i])),
                            )
                          }
                        >
                          {added ? "Added to Briefing" : "Add to Briefing"}
                        </button>
                      </div>
                    )}
                  </section>
                );
              })}
            {list.length > 5 && (
              <button onClick={() => update({ more: !view.more })}>
                {view.more ? "Show less" : "View More"}
              </button>
            )}
          </>
        );
      }
    }
  };
  return (
    <div ref={node} data-section={q.module}>
      {q.module === "comparison" && (
        <Choice
          label="Analysis Scope"
          options={Object.fromEntries(scopes.map((v) => [v, v]))}
          value={scope}
          select={(comparison) => update({ comparison })}
        />
      )}
      {result && !result.final && (
        <p>Incomplete selection · provisional evidence only</p>
      )}
      {body()}
    </div>
  );
}
export function Advanced(props: Props) {
  const { query, current, view, update } = props;
  const [empty, hide] = useState(false);
  const open = view.panels ?? [];
  return (
    <div className="oa-stack">
      {(Object.keys(titles) as Module[]).map((module) => {
        if (module === "insights" && (empty || !props.hasEvidence)) return null;
        const expanded = open.includes(module);
        const q = {
          ...query,
          module,
          ...(module === "similar"
            ? { round: current }
            : module === "comparison"
              ? { scope: view.comparison }
              : {}),
        };
        return (
          <section key={module} className="oa-panel">
            <button
              aria-expanded={expanded}
              className="oa-title"
              onClick={() =>
                update({
                  panels: expanded
                    ? open.filter((m) => m !== module)
                    : [...open, module],
                })
              }
            >
              {titles[module]}
              <span aria-hidden>{expanded ? "−" : "+"}</span>
            </button>
            {expanded && (
              <Section
                key={JSON.stringify(q)}
                q={q}
                props={props}
                onEmpty={() => hide(true)}
              />
            )}
          </section>
        );
      })}
    </div>
  );
}
