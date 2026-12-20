import { Cash } from "./CreditOptions";
import { useContext, useState, useEffect } from "react";
import type { Workspace } from "./Device";
import {
  budget,
  trial,
  pct,
  pp,
  type Edge,
  type Overview,
  type Routes,
  type Study,
} from "./practice-data";
import {
  Practice,
  initial,
  type Draft,
  Change,
  ModelNote,
  useStudy,
} from "./Practice";

function Timeline({
  d,
  meta,
  device,
}: {
  d: Study;
  meta: Overview;
  device?: Workspace;
}) {
  const { draft: s, change } = useContext(Practice);
  const r = d.row,
    p = d.pattern,
    u = r.utility;
  const event = r.events.find((e) => e.id === s.highlight) ?? r.events[0];
  const [map, filter] = useState("");
  const [q, query] = useState("");
  const visible = meta.catalog.filter(
    (x) =>
      (!map || x.map === map) && x.team.toLowerCase().includes(q.toLowerCase()),
  );
  const go = (ref: number, highlight = "") => change({ ref, highlight });
  const reference = meta.catalog[r.ref];
  return (
    <>
      <h3>Round Swing · development replay</h3>
      <div className="fields">
        <label>
          Map filter
          <select value={map} onChange={(e) => filter(e.target.value)}>
            <option value="">All maps</option>
            {[...new Set(meta.catalog.map((c) => c.map))].sort().map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Find first team
          <input value={q} onChange={(e) => query(e.target.value)} />
        </label>
        <label>
          Recorded round · {visible.length} matches
          <select value={r.ref} onChange={(e) => go(+e.target.value)}>
            {(!visible.includes(reference)
              ? [reference, ...visible]
              : visible
            ).map((x) => (
              <option key={x.ref} value={x.ref}>
                {x.ref + 1} · {x.team} · {x.map} R{x.number}
                {x.casts ? " · sequence" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>
        {new Date(r.events[0].tick).toISOString().slice(0, 10)} · {r.map}{" "}
        {r.patch} · {r.teams[0].team} vs {r.teams[1].team} · Round {r.number} ·
        Series {r.sid}
      </p>
      <div className="record">
        {r.events.map((v, i) => (
          <button
            key={v.id}
            aria-pressed={event === v}
            onClick={() => go(r.ref, v.id)}
          >
            {i + 1} · {pp(v.delta)}
          </button>
        ))}
      </div>
      <article className="result">
        <strong>{r.teams[0].team} · Round win estimate </strong>
        <Change event={event} />
        <p>
          {new Date(event.tick).toISOString()} · {event.kind} · {event.id}
        </p>
        <p>
          Before · score margin {event.margin}, living difference {event.alive},
          loadout difference {event.value}. Observed change in loadout
          difference {event.valueChange}.
        </p>
        {device?.ready?.some((x) => x.sid === r.sid && x.mapId === r.game) && (
          <button
            onClick={() => {
              go(r.ref, event.id);
              device.visit({
                sid: r.sid,
                mapId: r.game,
                round: r.number,
                eventId: event.id,
              });
            }}
          >
            Review event in Match Center
          </button>
        )}
      </article>
      <ModelNote />
      <details>
        <summary>Comparable earlier scenarios · first paired event</summary>
        <p>
          Map required. Weighted points out of 100 for map 20, patch 15, prior
          margin 15, living difference 20, loadout difference 15, roster 10 and
          agents 5. Missing evidence earns no points. At least 70 points of
          coverage, two examples per series. Earlier completed series only.
          Similarity is descriptive.
        </p>
        {!d.neighbors.length && <p>No qualifying earlier rounds.</p>}
        {d.neighbors.map((t) => (
          <section key={t.label}>
            <h4>
              {t.label} · {t.eligible} candidates in {t.series} series
            </h4>
            {t.examples.map((v) => (
              <p key={v.ref}>
                <button onClick={() => go(v.ref)}>
                  Review #{v.ref + 1} · {v.score.toFixed(1)} points
                </button>{" "}
                {v.coverage} covered · ended{" "}
                {new Date(v.end).toISOString().slice(0, 10)} ·{" "}
                {Object.entries(v.parts)
                  .map(([k, x]) => k + " " + x.toFixed(1))
                  .join(", ")}
                . Missing {v.missing.join(", ") || "none"}.
              </p>
            ))}
          </section>
        ))}
      </details>
      <details>
        <summary>Teams, composition and recurring patterns</summary>
        <p>
          {r.exposure} appearances of {r.map} across {meta.stats.eligible}{" "}
          eligible matches, including 13 reserved outcomes. Team summaries
          exclude sealed tests and may include later maps. Match forecast
          withheld. Only 794 fitted-study matches, below the original 1,000
          floor.
        </p>
        {r.teams.map((t) => (
          <article key={t.team}>
            <strong>{t.team}</strong> · {t.history.wins}/{t.history.n} maps won
            · {t.agents.join(" / ") || "Agent lineup unavailable"}
            <p>Roster IDs · {t.ids.join(", ")}</p>
            <p>
              Same lineup in this game · {t.style.covered} indexed rounds.{" "}
              {t.style.first}/{t.style.actions} first covered eliminations by
              this team. Median cast count {t.style.median ?? "unavailable"}{" "}
              across {t.style.sequences} complete sequences.
            </p>
          </article>
        ))}
        <p>
          Shared agents ·{" "}
          {r.teams.every((t) => t.agents.length === 5)
            ? r.teams[0].agents
                .filter((a) => r.teams[1].agents.includes(a))
                .join(", ") || "None"
            : "Unavailable"}
        </p>
        <p>
          Experimental pre-map estimate for {r.teams[0].team} ·{" "}
          {r.mapEstimate == null ? "Unavailable" : pct(r.mapEstimate)}.
          Experimental recovery after a loss ·{" "}
          {r.recovery
            ? r.recovery.team + " " + pct(r.recovery.chance)
            : "Unavailable"}
          . These estimates use separate earlier feature cuts. Subgroup
          calibration and transfer remain uncertain.
        </p>
        <p>
          Same map and patch · {p.multi}/{p.n} indexed rounds had a repeated
          actor across covered eliminations. {p.swing}/{p.n} first covered
          changes reached 10 percentage points in either direction.
        </p>
      </details>
      <details>
        <summary>Ranked moments · top 20 of {meta.stats.events}</summary>
        <p>
          Retrospective points add absolute estimated change in percentage
          points, two per additional covered elimination by that actor and up to
          five for loadout difference movement in thousands. Event ID breaks
          ties. No VOD offset assumed.
        </p>
        {meta.rank.map((v) => (
          <p key={v.id}>
            <button onClick={() => go(v.ref, v.id)}>
              #{v.ref + 1} · {v.points.toFixed(1)} points
            </button>{" "}
            {pp(v.delta)} · {v.multi} eliminations · loadout Δ {v.valueChange} ·{" "}
            {v.id}
          </p>
        ))}
      </details>
      <details>
        <summary>Ability sequences and timing</summary>
        <p>
          Same map and patch · {p.total} casts in complete ordered records. Top
          usage counts with median time from first recorded use.
        </p>
        {p.frequencies.map(([k, v, ms]) => (
          <span key={k} className="badge">
            {k} · {v} · {(ms / 1000).toFixed(2)} s{" "}
          </span>
        ))}
        {u ? (
          <>
            <p>
              After {u.first}, compare historical suffixes across both teams.
              Unknown charges and availability stay unknown. These references
              make no claim about legal casts, effects or landing.
            </p>
            {u.recent && (
              <p>
                Most recent indexed sequence · round {u.recent.number} ·{" "}
                {u.recent.proposal.join(" → ") || "Empty"}
              </p>
            )}
            <p>
              {u.prior
                ? "Opening-aware copy · round " +
                  u.prior +
                  " · " +
                  (u.proposal.join(" → ") || "Empty")
                : "No earlier complete sequence."}
            </p>
            <details>
              <summary>Observed sequence · {u.recorded.length} casts</summary>
              {u.recorded.map((c, i) => {
                const prev = u.recorded[i - 1];
                return (
                  <p key={c.id}>
                    {(c.ms / 1000).toFixed(2)} s · {c.ability} ·{" "}
                    {c.team || "Unknown team"} ·{" "}
                    {c.agent || "Agent unconfirmed at cast"} · {c.player}{" "}
                    {prev &&
                    c.team &&
                    prev.team === c.team &&
                    prev.player !== c.player &&
                    c.ms - prev.ms <= 3000
                      ? " · teammate within 3 s"
                      : ""}{" "}
                    · {c.id}
                  </p>
                );
              })}
            </details>
          </>
        ) : (
          <p>Tied, missing or unsupported cast sequence.</p>
        )}
        <p>
          Independent chronological reference check · {meta.audit.n} suffixes in{" "}
          {meta.audit.series} separate series. Last complete round vs
          opening-aware copy · normalized edit error{" "}
          {meta.audit.last[1].toFixed(4)} vs {meta.audit.copy[1].toFixed(4)},
          ordered F1 {meta.audit.last[2].toFixed(4)} vs{" "}
          {meta.audit.copy[2].toFixed(4)}, exact {pct(meta.audit.last[0])} vs{" "}
          {pct(meta.audit.copy[0])}. Series bootstrap 95% interval for
          opening-aware error{" "}
          {meta.audit.range.map((n) => n.toFixed(4)).join("–")}. Sparse series
          and missing events limit transfer.
        </p>
        <p>
          Development suffix error on 982 rounds · copying .76425, model .78028,
          first order .90487. All exact 0%. Separate next-ability test on 45,900
          pairs · 17.55% vs 15.41% baseline. Observing each new token changes
          the task.
        </p>
      </details>
    </>
  );
}

function compare(routes: Routes, s: Draft) {
  const a = routes.edges[0],
    b = routes.edges[s.route] ?? a;
  const base = trial(a.draws, 0, s.deadline, s.charges);
  const edited = trial(b.draws, s.offset, s.deadline, s.charges);
  return { a, b, base, edited };
}
function RouteLab({
  data,
  meta,
  group,
}: {
  data: Routes;
  meta: Overview;
  group: number;
}) {
  const { draft: s, change } = useContext(Practice);
  const { a, b, base, edited } = compare(data, s);
  const [elapsed, time] = useState(0);
  const [playing, play] = useState(false);
  const valid =
    s.charges > 0 && s.charges <= 2 && s.offset >= 0 && s.offset <= 20;
  useEffect(() => {
    if (!playing) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) {
      play(false);
      return;
    }
    const id = window.setInterval(
      () => time((t) => Math.min(40, t + 0.25)),
      250,
    );
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (elapsed >= 40) play(false);
  }, [elapsed]);
  const f = b.event.forecast;
  const pair = (e: Edge, label: string) => (
    <article>
      <strong>
        {label} · {data.source} → {e.target}
      </strong>
      <p>
        {e.count}/{data.total} observed exits · {e.rounds} rounds · median entry
        interval {e.median.toFixed(2)} s.
      </p>
      <p>
        {e.example.name} · series {e.example.sid}, round {e.example.number} ·{" "}
        {e.example.tags.join(", ") || "No rule matched"}
      </p>
      <small>
        Recorded interval {e.event.seconds.toFixed(2)} s · {e.event.start} →{" "}
        {e.event.end}
        {e.example.plant && " · Plant " + e.example.plant}
      </small>
    </article>
  );
  return (
    <>
      <h3>Observed routes · Level 2</h3>
      <p>
        Native cells span 1,000 source units on each axis. A link joins recorded
        cell entries in one life. Elapsed intervals include dwell and sample
        delay. No claims about unobserved cells, obstacles, floors or legal
        paths.
      </p>
      <div className="fields">
        <label>
          Route context
          <select
            value={group}
            onChange={(e) =>
              change({ group: +e.target.value, source: "", route: 1 })
            }
          >
            {meta.groups.map((g) => (
              <option value={g.id} key={g.id}>
                {g.map} {g.patch} · {g.side} · {g.n} team-rounds
              </option>
            ))}
          </select>
        </label>
        <label>
          From cell
          <select
            value={data.source}
            onChange={(e) => change({ source: e.target.value, route: 1 })}
          >
            {data.starts.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Alternative connection
          <select
            value={data.edges.indexOf(b)}
            onChange={(e) => change({ route: +e.target.value })}
          >
            {data.edges.map((e, i) => (
              <option key={e.target} value={i}>
                {e.target} · {e.count} exits
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="panes">
        {pair(a, "Most recorded")}
        {pair(b, "Selected")}
      </div>
      <details>
        <summary>Observed team patterns and tactical frequencies</summary>
        <p>
          Experimental rules · no expert accuracy study. A hold needs a
          two-second span in a cell. A rotation proxy visits at least three
          cells in one life. Convergence requires two teammates entering the
          same cell within two seconds. Attacking movement needs an attacker
          crossing. Plants require a completion event. Multiple tags can
          overlap. Missing tags do not establish absence.
        </p>
        {data.teams.map((t) => (
          <p key={t.team}>
            {t.team} · {t.n} observed team-rounds · {t.players} player-rounds ·{" "}
            {t.holds} holders · {t.moves} movers across three cells.{" "}
            {Object.entries(t.tags)
              .map(([k, v]) => k + " " + v + "/" + t.n)
              .join(" · ")}
          </p>
        ))}
        <p>
          Empirical counts only. No calibrated tactical probabilities, inferred
          intent or five-player synchronization.
        </p>
      </details>
      <details>
        <summary>Experimental movement estimates · endpoint errors</summary>
        {f ? (
          <>
            <p>
              Example life · {b.event.player} · first eligible past-only
              velocity anchor {f.event} · ({f.origin.join(", ")}). The anchor
              can precede the crossing. Damped velocity only.
            </p>
            <p>
              {f.estimates
                .map(([h, x, y]) => h + " s (" + x + ", " + y + ")")
                .join(" · ")}
            </p>
          </>
        ) : (
          <p>No eligible anchor attached to this example.</p>
        )}
        <p>
          Transfer diagnostic · 4,631 life segments across 170 rounds, three
          series. Mean endpoint error in source units for damped velocity /
          persistence / linear extrapolation. Lower is better. Observed
          endpoints within 250 ms only.
        </p>
        {Object.entries(meta.checks.horizons).map(([h, v]) => (
          <p key={h}>
            {h} s · {v.n} endpoints in {v.rounds} rounds ·{" "}
            {v.means
              .slice(1, 4)
              .map((x) => x.toFixed(2))
              .join(" / ")}{" "}
            · damped mean displacement error {v.means[4].toFixed(2)}
          </p>
        ))}
      </details>
      <h3>Hypothetical cue and coverage</h3>
      <p>
        256 paired draws, seed 7105. Resample the recorded entry intervals
        equally with replacement. The baseline starts immediately. The
        alternative waits for the offset. Reserve one manual charge at arrival.
        The cue is on time by the deadline and coordinated within one second of
        it. These counts describe the timing assumption only.
      </p>
      <div className="fields">
        {(
          [
            ["offset", "Route delay (s)", 20],
            ["deadline", "Coordination cue (s)", 40],
            ["charges", "Manual charges", 2],
            ["x", "Placement X (m)", 20],
            ["y", "Placement Y (m)", 20],
          ] as const
        ).map(([key, label, max]) => (
          <label key={key}>
            {label}
            <input
              type="range"
              value={s[key]}
              min="0"
              max={max}
              step={key === "charges" ? 1 : 0.25}
              onChange={(e) => change({ [key]: Number(e.target.value) })}
            />{" "}
            {s[key]}
          </label>
        ))}
      </div>
      {base && edited ? (
        <p role="status">
          On time {base.onTime} → {edited.onTime} of 256. Coordinated{" "}
          {base.coordinated} → {edited.coordinated}. One second later the
          alternative meets {edited.later} deadlines. Change{" "}
          {edited.later - edited.onTime}.
        </p>
      ) : (
        <p role="status">
          {!valid
            ? "No charge available. Exercise withheld."
            : "At least two supported intervals per connection are required for paired sampling."}
        </p>
      )}
      <p>
        Dark Cover schematic · nominal 4.1 m radius for 15 s. The 20 m square is
        an independent practice plane. You specify the center and start delay.
        This diagram shows no historical or predicted landing.
      </p>
      <svg
        role="img"
        aria-label="Manual coverage on a practice grid"
        viewBox="0 0 200 200"
        width="230"
        height="230"
      >
        <rect
          x={1}
          y={1}
          width={198}
          height={198}
          stroke="currentColor"
          fill="none"
        />
        {[50, 100, 150].map((x) => (
          <path
            key={x}
            d={"M" + x + " 0v200 M0 " + x + "h200"}
            stroke="currentColor"
            opacity=".3"
          />
        ))}
        {valid && elapsed >= s.offset && elapsed < s.offset + 15 && (
          <circle
            cx={s.x * 10}
            cy={s.y * 10}
            r={41}
            fill="currentColor"
            fillOpacity=".24"
            stroke="currentColor"
          />
        )}
        <circle cx={s.x * 10} cy={s.y * 10} r={3} fill="currentColor" />
      </svg>
      <div className="record">
        <button
          onClick={() => {
            if (elapsed >= 40) time(0);
            play(!playing);
          }}
        >
          {playing ? "Pause schematic" : "Play schematic"}
        </button>
        <label>
          Schematic time
          <input
            type="range"
            min={0}
            max={40}
            step={0.25}
            value={elapsed}
            onChange={(e) => {
              play(false);
              time(+e.target.value);
            }}
          />
          {elapsed.toFixed(2)} s
        </label>
      </div>
      <small>
        Use the slider with reduced motion. Coverage beyond the boundary is
        clipped. No assumed visibility or outcome effect.
      </small>
    </>
  );
}

function Brief({
  d,
  routes,
  meta,
  group,
}: {
  d: Study;
  routes: Routes;
  meta: Overview;
  group: number;
}) {
  const { draft: s } = useContext(Practice);
  const r = d.row,
    e = r.events.find((v) => v.id === s.highlight) ?? r.events[0],
    { a, b, base, edited } = compare(routes, s),
    cash = budget(s.cart);
  const g = meta.groups.find((x) => x.id === group)!;
  return (
    <article>
      <h3>Local coaching brief · current Lab selection</h3>
      <p>
        Observed · {r.teams[0].team} vs {r.teams[1].team} on {r.map} {r.patch},
        series {r.sid} round {r.number}. {d.pattern.multi}/{d.pattern.n} matched
        rounds contain repeat eliminations. Review earlier comparables{" "}
        {d.neighbors
          .flatMap((x) => x.examples.slice(0, 1).map((c) => "#" + (c.ref + 1)))
          .join(", ") || "when available"}
        .
      </p>
      <p>
        Experimental AI · {e.id} · <Change event={e} /> for {r.teams[0].team}.
        Review the player counts before attributing the change. Causation is
        unknown.
      </p>
      <p>
        Separate historical comparison · {g.map} {g.patch} {g.side} ·{" "}
        {routes.source} → {a.target} vs {b.target}. Median observed intervals{" "}
        {a.median.toFixed(2)} vs {b.median.toFixed(2)} s. Rule tags for series{" "}
        {b.example.sid} R{b.example.number} ·{" "}
        {b.example.tags.join(", ") || "None"} · {b.event.end}.
      </p>
      <p>
        Hypothetical · delay {s.offset} s, deadline {s.deadline} s, {s.charges}{" "}
        charges.{" "}
        {base && edited
          ? "On time " +
            base.onTime +
            " → " +
            edited.onTime +
            " of 256 paired historical timing draws. Compare a one-second relaxation (" +
            edited.later +
            " on time)."
          : "No paired estimate. Review support and charges."}
      </p>
      <p>
        Independent basket · patch {s.cart.patch} ·{" "}
        {cash.picked.map((o) => o.name).join(", ") || "Empty"} ·{" "}
        {cash.left == null ? "Budget unavailable" : cash.left + " credits left"}
        {cash.next &&
          " · continuing half win/loss balances " +
            cash.next.win +
            " / " +
            cash.next.loss}
        . No extra income assumed.
      </p>
      <p>
        These examples have independent contexts. No causal or tactical win
        estimate. Session only. Historical export and paid generation disabled.{" "}
        <a href="#lab">Edit in What-If Lab</a>
      </p>
    </article>
  );
}

function LocalView({
  brief,
  device,
  refresh,
}: {
  brief: boolean;
  device?: Workspace;
  refresh: () => void;
}) {
  const { draft: s, change } = useContext(Practice);
  const meta = useStudy<Overview>({ view: "overview" });
  const ref =
    s.ref >= 0
      ? s.ref
      : (meta?.catalog
          .slice()
          .reverse()
          .find((x) => x.casts)?.ref ?? 0);
  const group =
    s.group >= 0
      ? s.group
      : (meta?.groups.reduce((a, b) => (b.n > a.n ? b : a)).id ?? 0);
  const d = useStudy<Study>(meta ? { view: "round", ref } : null);
  const routes = useStudy<Routes>(
    meta ? { view: "routes", ref: group, source: s.source || null } : null,
  );
  if (meta === null || d === null || routes === null)
    return (
      <p>
        Local participant permission, current signed evidence and an active view
        are required. <button onClick={refresh}>Refresh study</button>
      </p>
    );
  if (!meta) return <p role="status">Checking research access…</p>;
  if (brief)
    return d && routes ? (
      <Brief d={d} routes={routes} meta={meta} group={group} />
    ) : (
      <p>Loading brief…</p>
    );
  return (
    <>
      <h2>Local replay study</h2>
      <p>
        Private participant research · {meta.stats.events} paired events across{" "}
        {meta.stats.rounds} rounds from {meta.stats.series} development series
        after {new Date(meta.trained).toISOString().slice(0, 10)}. Separate from
        Team Explorer, saved exercises and sealed tests. Estimates are
        experimental. This sample informed model selection. It cannot provide
        new independent performance evidence.
      </p>
      {d ? (
        <Timeline d={d} meta={meta} device={device} />
      ) : (
        <p>Loading round…</p>
      )}
      {routes ? (
        <RouteLab data={routes} meta={meta} group={group} />
      ) : (
        <p>Loading connections…</p>
      )}
      <details>
        <summary>Model comparison and feasibility</summary>
        <p>
          Round outcomes · log loss .47425 vs .50197 alive-only, Brier .15681,
          calibration error .00694. Reported 4.05 µs per row. Recovery accuracy
          60.73% vs 61.12% frequency, with improved probability loss. Opening
          cash variant 63.40%.
        </p>
        <p>
          Map accuracy 62.16% across 296 test maps. Calibration error .04749
          overall and .1803 on 25 previously seen-lineup maps. Match accuracy
          57.38% across 122 tests. Match Brier .23237 vs .23172 simpler.
          Symmetric adjustment and the more complex sequence model failed
          development comparisons.
        </p>
        <p>
          Richer geometry, joint motion, independently validated tactical
          prediction, encounter and terminal simulation remain unsupported. No
          landing target. Index cost {meta.stats.cpu.toFixed(2)} CPU seconds,{" "}
          {(meta.stats.peak / 1048576).toFixed(1)} MiB peak.
        </p>
      </details>
      <p>
        <a href="#reports">Read current coaching brief</a> ·{" "}
        <button onClick={() => change(initial)}>Reset local comparison</button>
      </p>
    </>
  );
}
export function PracticePanel({
  brief = false,
  device,
}: {
  brief?: boolean;
  device?: Workspace;
}) {
  const { local, draft, change } = useContext(Practice);
  const [rev, reload] = useState(0);
  if (brief && !local) return null;
  return (
    <section
      className="practical lab panel"
      aria-label={brief ? "Local briefing" : "Practical comparisons"}
    >
      {local && (
        <LocalView
          key={rev}
          brief={brief}
          device={device}
          refresh={() => reload(rev + 1)}
        />
      )}
      {!brief && <Cash value={draft.cart} set={(cart) => change({ cart })} />}
    </section>
  );
}
