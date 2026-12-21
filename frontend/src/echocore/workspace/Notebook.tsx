import { Picker } from "../design-system/Picker";
import { sampleSize } from "../../device-scope";
import { useEffect, useState } from "react";
import { useAction } from "../services/activity";
import { Table } from "../design-system/Data";
import { defaults, type Filter, type Report } from "../../scouting";
import type { Participant } from "../../economy";
import type { Link } from "../replay/identity";

type Rate = Report["present"]["wins"];
type Player = Report["profiles"][number];
type Visit = (link: Link) => void;
const display = (v?: number | null) =>
  v == null ? "Unavailable" : v.toFixed(2);
const rate = (r: Rate) =>
  r.text + (r.excluded ? " · " + r.excluded + " excluded" : "");
const axes = [
  "Elimination rounds",
  "Opening involvement",
  "Survival",
  "Assist rounds",
  "Cast rounds",
  "Clutch wins",
];
function Source({
  loc,
  visit,
  label = "Round",
}: {
  loc?: Link;
  visit: Visit;
  label?: string;
}) {
  return loc ? (
    <button onClick={() => visit(loc)}>
      {label} {loc.round}
    </button>
  ) : (
    <span>Unavailable</span>
  );
}
function Sample({
  label,
  q,
  set,
  scopes,
}: {
  label: string;
  q: Filter;
  set: (q: Filter) => void;
  scopes: Report["scopes"];
}) {
  const options = scopes.find((s) => s.id === q.team);
  const pick = (field: keyof Filter, title: string, list: string[] = []) => (
    <label>
      {title}
      <Picker
        value={q[field]}
        choose={(picked, position) => set({ ...q, [field]: picked })}
      >
        <option value="">All</option>
        {list.filter(Boolean).map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </Picker>
    </label>
  );
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="fields">
        <label>
          Team
          <Picker
            value={q.team}
            choose={(picked, position) => set({ ...defaults, team: picked })}
          >
            {scopes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Picker>
        </label>
        <label>
          Latest series
          <Picker
            value={q.n}
            choose={(picked, position) => set({ ...q, n: Number(picked) })}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </Picker>
        </label>
        {pick("exact", "Series", options?.ids)}
        {pick("map", "Map", options?.maps)}
        {pick("side", "Round side", options?.sides)}
        {pick("patch", "Patch", options?.patches)}
        {pick("agent", "Agent", options?.agents)}
        <label>
          Player
          <Picker
            value={q.player}
            choose={(picked, position) => set({ ...q, player: picked })}
          >
            <option value="">All</option>
            {options?.players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Picker>
        </label>
        <label>
          Opponent
          <Picker
            value={q.opponent}
            choose={(picked, position) => set({ ...q, opponent: picked })}
          >
            <option value="">All</option>
            {scopes
              .filter((s) => s.id !== q.team)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </Picker>
        </label>
        {pick("lineup", "Lineup", options?.lineups)}
        {(["from", "to"] as const).map((k) => (
          <label key={k}>
            {k === "from" ? "From" : "Through"}
            <input
              type="date"
              value={q[k]}
              onChange={(e) => set({ ...q, [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
function Form({ s, title }: { s: Report["present"]; title: string }) {
  return (
    <article className="scopebar">
      <h4>{title}</h4>
      <p>
        {s.series} series · {s.n} rounds · {s.dates.join(", ") || "No dates"}
      </p>
      {!s.n && <p>No qualifying rounds in these samples.</p>}
      {s.n > 0 && (
        <>
          <p>
            {s.maps.join(", ")} · patches {s.patches.join(", ") || "Unknown"} ·{" "}
            {s.lineups} lineups
          </p>
          <p>Wins {rate(s.wins)}</p>
          {s.byMap.map((a, i) => (
            <p key={i}>
              {a.map} · {a.patch || "Unknown patch"} · {a.series} series ·{" "}
              {rate(a.wins)}
            </p>
          ))}
          <p>
            Wins in rounds with observed Operator possession {rate(s.operator)}
          </p>
          {s.sides.map((a) => (
            <p key={a.side}>
              {a.side} · {rate(a.wins)}
            </p>
          ))}
          <p>
            Opening wins {rate(s.opening)} · advantage conversion{" "}
            {rate(s.advantage)} · clutch {rate(s.clutch)}
          </p>
          <p>
            Rounds with a recorded cast {rate(s.utility)}. Median first recorded
            cast {display(s.first)} s across {s.timed} timed rounds.
          </p>
          <p>
            Largest share {display(s.topShare)} · cast-count diversity{" "}
            {display(s.diversity)} · normalized entropy for zero, one and
            multiple casts in ordered rounds ({s.bins.join(" / ")}
            ). Site preference, entry speed, spending efficiency and ultimate
            eligibility lack verified coverage.
          </p>
        </>
      )}
    </article>
  );
}
function Radar({ player: p, visit }: { player: Player; visit: Visit }) {
  const point = (i: number, r: number) => [
    150 + Math.sin((i * Math.PI) / 3) * r,
    136 - Math.cos((i * Math.PI) / 3) * r,
  ];
  const dots = (r: number) =>
    axes.map((_, i) => point(i, r).join(",")).join(" ");
  return (
    <article className="scopebar">
      <h4>
        {p.name} · {p.agents.join(", ")}
      </h4>
      <p>
        {p.n} rounds · {p.series} series · {p.k} eliminations / {p.d} deaths /{" "}
        {p.assists} assists · K/D {display(p.kd)} · {p.damage ?? "Unavailable"}{" "}
        recorded damage · {p.damageMissing} events without an amount
      </p>
      {p.preferences.map((a) => (
        <p key={a.agent}>
          {a.agent} · map share {rate(a.share)}
        </p>
      ))}
      <svg
        viewBox="0 0 300 272"
        role="img"
        aria-label={
          p.name + " observed rates. Hollow ends mark unavailable dimensions."
        }
      >
        {[45, 90].map((r) => (
          <polygon key={r} points={dots(r)} fill="none" stroke="var(--muted)" />
        ))}
        {p.axes.map((a, i) => {
          const [x, y] = point(i, 90),
            [vx, vy] = point(i, 90 * (a.value ?? 1)),
            [tx, ty] = point(i, 113);
          return (
            <g key={i}>
              <line
                x1={150}
                y1={136}
                x2={x}
                y2={y}
                stroke="var(--muted)"
                strokeDasharray="2 4"
              />
              {a.value !== null && (
                <line
                  x1={150}
                  y1={136}
                  x2={vx}
                  y2={vy}
                  stroke="var(--series-one)"
                  strokeWidth={4}
                />
              )}
              <circle
                cx={vx}
                cy={vy}
                r={4}
                stroke="var(--series-two)"
                fill={a.value === null ? "none" : "var(--series-two)"}
              />
              <text
                x={tx}
                y={ty + 4}
                fontSize={11}
                fill="currentColor"
                textAnchor="middle"
              >
                {
                  [
                    "Combat",
                    "Opening",
                    "Survival",
                    "Teamwork",
                    "Casts",
                    "Clutch",
                  ][i]
                }
              </text>
            </g>
          );
        })}
      </svg>
      <p>
        Observed frequencies from 0 to 100%. A hollow endpoint means
        unavailable. No role percentile without 30 comparable players and a
        verified historical role.
      </p>
      <Table
        label={p.name + " radar values"}
        columns={["Dimension", "Observed"]}
      >
        {p.axes.map((a, i) => (
          <tr key={i}>
            <td>{axes[i]}</td>
            <td>{rate(a)}</td>
          </tr>
        ))}
        <tr>
          <td>Opening wins when involved</td>
          <td>{rate(p.openingWins)}</td>
        </tr>
        <tr>
          <td>
            Consistency · map standard deviation of eliminations per round
          </td>
          <td>{display(p.consistency)}</td>
        </tr>
      </Table>
      <Table
        label={p.name + " map trend"}
        columns={[
          "Date / patch",
          "Map / agent",
          "Eliminations per round",
          "Wins",
          "Evidence",
        ]}
      >
        {p.trend.map((t, i) => (
          <tr key={i}>
            <td>
              {t.date} · {t.patch}
            </td>
            <td>
              {t.map} · {t.agent}
            </td>
            <td>
              {t.kills}/{t.n}
              <meter
                min={0}
                max={Math.max(1, ...p.trend.map((x) => x.kills / x.n))}
                value={t.kills / t.n}
                aria-label={t.map + " eliminations per round"}
              />
            </td>
            <td>{rate(t.wins)}</td>
            <td>
              <Source loc={t.example} visit={visit} />
            </td>
          </tr>
        ))}
      </Table>
    </article>
  );
}
function Players({ r, visit }: { r: Report; visit: Visit }) {
  const [a, setA] = useState(0),
    [b, setB] = useState(1);
  return (
    <div className="pair">
      {[a, b].map((v, i) => {
        const x = r.profiles[v];
        return (
          <div key={i}>
            <label>
              Player {i + 1}
              <Picker
                value={x ? v : -1}
                choose={(picked, position) => (i ? setB : setA)(Number(picked))}
              >
                <option value={-1}>None</option>
                {r.profiles.map((p, j) => (
                  <option key={p.id} value={j}>
                    {p.name}
                  </option>
                ))}
              </Picker>
            </label>
            {x && <Radar player={x} visit={visit} />}
          </div>
        );
      })}
    </div>
  );
}
function Effectiveness({ r, visit }: { r: Report; visit: Visit }) {
  const u = r.utility;
  return (
    <>
      <h4>Utility · stratified description</h4>
      <p>
        {u.casts} observed casts in {u.rounds} of {r.present.n} team rounds.
        Split by map, patch, lineup, side, participant, phase and ability.
        Quartiles use seconds since freeze end. A follow-up requires continuous
        observation or a round result. Counts describe later team eliminations.
        They do not establish direct effects.
      </p>
      <Table
        label="Utility associations"
        columns={[
          "Participant and stratum",
          "Ability",
          "Casts",
          "Timing quartiles",
          "3 / 5 / 10 s",
          "Round wins per cast",
          "Distinct round wins",
          "Competing casts",
          "Evidence",
        ]}
      >
        {u.abilities.map((a, i) => (
          <tr key={i}>
            <td>
              {a.name} · {a.agent} · {a.map} · {a.patch} · {a.side} · {a.phase}{" "}
              · {a.series} series · {a.castRounds} rounds · vs{" "}
              {a.opposing.join(", ")}
            </td>
            <td>{a.ability}</td>
            <td>{a.casts}</td>
            <td>
              {a.times.map(display).join(" / ")} · {a.timed} timed
            </td>
            <td>
              {a.windows.map((w, j) => (
                <p key={j}>
                  {[3, 5, 10][j]} s · {rate(w)}
                </p>
              ))}
            </td>
            <td>{rate(a.castWins)}</td>
            <td>{rate(a.roundWins)}</td>
            <td>{a.competing}</td>
            <td>
              <Source loc={a.example} visit={visit} />
            </td>
          </tr>
        ))}
      </Table>
      <p>
        Linked multi-player combinations within 2, 3 and 5 seconds ·{" "}
        {u.combos.join(" / ")}. Shared target or site, independent ability
        attribution, charge and placement coverage are unverified. A missing
        link cannot establish waste.
      </p>
      <h4>Strict comparison</h4>
      <p>
        {u.repeatedGroups} of {u.descriptiveGroups} team, lineup, map, patch,
        side, agent and ability groups have recorded casts in at least five
        series. This count precedes decision and control checks.
      </p>
      <p>
        {u.series} series · {u.casts} casts · {u.priorReady} with readiness and
        positive charges recorded at the preceding event · {u.missingContext}{" "}
        lack a complete pre-cast context. Later use cannot define a control.
        Comparisons require 20 complete pairs, five series per arm, 80% coverage
        and balance within 0.10.
      </p>
      {!u.strata.length && (
        <p>
          Withheld. No eligible comparison on this page. Site, strength, buy and
          at-risk evidence must be verified. Match rate and balance are
          unavailable without eligible observations.
        </p>
      )}
      {u.strata.map(({ label, result: s }, i) => (
        <article key={i}>
          <h4>{label}</h4>
          <p>
            {s.exposed} exposures · {s.matched} matched (
            {s.matchRate === null
              ? "unavailable"
              : (s.matchRate * 100).toFixed(1) + "%"}
            ) · {s.eligible} complete pairs · {s.crossed} crossovers ·{" "}
            {s.unused} unused controls · {s.rejected} excluded · {s.incomplete}{" "}
            incomplete.
          </p>
          <p>
            Exposed / control series {s.series.join(" / ")} · rounds{" "}
            {s.rounds.join(" / ")}. Maximum absolute standardized difference
            before / after matching ·{" "}
            {[s.before, s.balance]
              .map((v) =>
                v.length ? Math.max(...v).toFixed(3) : "unavailable",
              )
              .join(" / ")}
            .
          </p>
          {s.estimate ? (
            <p>
              Observed win rates {s.estimate.rates.map(display).join(" / ")} ·
              difference {display(s.estimate.effect)} · 95% series interval{" "}
              {display(s.estimate.lower)} to {display(s.estimate.upper)} · equal
              series weighting {display(s.estimate.equal)} · {s.estimate.draws}{" "}
              valid draws. Association only. No causal conclusion.
            </p>
          ) : (
            <p>
              Difference withheld for insufficient coverage, balance or
              stability.
            </p>
          )}
        </article>
      ))}
      <h4>Wider comparison</h4>
      <p>
        Unavailable pending independent validation on later series. No automatic
        widening.
      </p>
      <h4>Operator · historical equipment evidence</h4>
      <p>
        {r.op} distinct team rounds with possession points. Outcomes{" "}
        {rate(r.opWins)}. Selection, active duration, retention, unrecovered
        loss and intent are unavailable. Each point counts once per source
        observation. Usage requires explicit attribution.
      </p>
      <Table
        label="Operator cohorts"
        columns={[
          "Player",
          "Points / rounds",
          "Uses",
          "Eliminations / damage",
          "Held wins",
          "Use wins",
          "Held survival",
          "Evidence",
        ]}
      >
        {r.profiles.map((p) => (
          <tr key={p.id}>
            <td>
              {p.name} · {p.agents.join(", ")}
            </td>
            <td>
              {p.held} / {p.opRounds}
            </td>
            <td>{p.uses}</td>
            <td>
              {p.opKills} / {p.opDamage}
            </td>
            <td>{rate(p.heldWins)}</td>
            <td>{rate(p.useWins)}</td>
            <td>{rate(p.heldSurvival)}</td>
            <td>
              <Source loc={p.opExample} visit={visit} />
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
function Patterns({ r, visit }: { r: Report; visit: Visit }) {
  return (
    <>
      <p>
        {r.recurring} recurring of {r.patternCount} observed signatures. Three
        non-overlapping occurrences in at least two series are required.
        Candidate rounds share team, starting roster, agent assignments, map,
        patch and side. Missing regions prevent formation and rotation claims.
      </p>
      <Table
        label="Next recorded team action"
        columns={[
          "Trigger",
          "Action within 10 s",
          "Median delay (s)",
          "Trigger evidence",
          "Next action",
        ]}
      >
        {r.responses.map((x) => (
          <tr key={x.trigger}>
            <td>{x.trigger}</td>
            <td>{rate(x.rate)}</td>
            <td>{display(x.median)}</td>
            <td>
              <Source loc={x.example} visit={visit} />
            </td>
            <td>
              <Source loc={x.next} visit={visit} />
            </td>
          </tr>
        ))}
      </Table>
      <p>
        First later cast, elimination or Spike action in continuous coverage.
        Ambiguous timing and incomplete windows are excluded. Several triggers
        may share an action. Each action contributes once to a sequence. Intent,
        pressure and enemy visibility are unknown.
      </p>
      <Table
        label="Pattern explorer"
        columns={[
          "Recorded order",
          "Context",
          "Support",
          "Rounds",
          "Wins",
          "Source",
          "Contrasting evidence",
        ]}
      >
        {r.patterns.map((p, i) => (
          <tr key={i}>
            <td>{p.kind}</td>
            <td>
              {p.map} · {p.patch} · {p.side} · {p.phase}
            </td>
            <td>
              {p.recurring ? "Recurring" : "Example"} · {p.total} in {p.series}{" "}
              series
            </td>
            <td>
              {rate(p.share)} · {p.omitted} outside context
            </td>
            <td>{rate(p.wins)}</td>
            <td>
              <Source loc={p.example} visit={visit} />
            </td>
            <td>
              <Source loc={p.other} visit={visit} label="Other round" />
              {p.loss && <Source loc={p.loss} visit={visit} label="Loss" />}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
function Compositions({ r, visit }: { r: Report; visit: Visit }) {
  const c = r.composition;
  return (
    <>
      <p>
        {c.eligible} complete team maps · {c.excluded} excluded. Pick shares use
        team maps. Non-mirror outcomes exclude rounds where the opponent also
        selected the agent. Alternatives require the same roster, map and patch.
      </p>
      <Table
        label="Agent selection"
        columns={["Agent", "Players", "Map picks", "Non-mirror round wins"]}
      >
        {c.picks.map((a) => (
          <tr key={a.agent}>
            <td>{a.agent}</td>
            <td>{a.players.join(", ")}</td>
            <td>{rate(a.pick)}</td>
            <td>{rate(a.nonMirror)}</td>
          </tr>
        ))}
      </Table>
      <Table
        label="Composition matrix"
        columns={[
          "Context",
          "Lineup",
          "Opponent",
          "Type",
          "Observed round wins",
          "Source",
          "Historical alternatives",
        ]}
      >
        {c.groups.map((g, i) => (
          <tr key={i}>
            <td>
              {g.map} · {g.patch} · {g.n} maps
            </td>
            <td>{g.players.join(", ")}</td>
            <td>{g.vs.join(", ")}</td>
            <td>{g.mirror ? "Mirror" : "Different"}</td>
            <td>{rate(g.wins)}</td>
            <td>
              <Source loc={g.example} visit={visit} />
            </td>
            <td>
              {g.other.length
                ? g.other.map((v, j) => (
                    <p key={j}>
                      {v.agents.join(", ")}{" "}
                      <Source loc={v.example} visit={visit} />
                    </p>
                  ))
                : "No comparable alternative"}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
export function priorities(rows: Report["patterns"], focus: string) {
  const side = (value: string) =>
    /^att/i.test(value)
      ? "Defense"
      : /^def/i.test(value)
        ? "Attack"
        : "General";
  const seen = new Map<string, number>();
  return rows
    .filter((row) => row.recurring && row.eligible > 0)
    .map((row) => ({
      ...row,
      plan: side(row.side),
      id: JSON.stringify([
        row.map,
        row.patch,
        row.side,
        row.kind,
        row.phase,
        row.example,
      ]),
    }))
    .sort(
      (a, b) =>
        a.map.localeCompare(b.map) ||
        Number(b.plan === focus) - Number(a.plan === focus) ||
        b.series - a.series ||
        b.rounds / b.eligible - a.rounds / a.eligible ||
        a.id.localeCompare(b.id),
    )
    .filter((row) => {
      const n = seen.get(row.map) ?? 0;
      seen.set(row.map, n + 1);
      return n < 3;
    });
}

function DeviceBrief({
  r,
  visit,
  full,
}: {
  r: Report;
  visit: Visit;
  full: () => void;
}) {
  const [focus, rank] = useState("General");
  const [detail, toggle] = useState(false);
  if (!r.coaching) return null;
  const rows = priorities(r.coaching.opponentPatterns, focus);
  return (
    <section className="coach" aria-label="Private counter-strategy">
      <h3>Counter-strategy · device only</h3>
      <p>
        Opponent sample · {r.opponent.series} series ·{" "}
        {r.opponent.dates.join(", ")}. Shared rounds · {r.meetings.n}. No
        prediction or external processing.
      </p>
      <p>
        Recorded opening wins · own team {rate(r.present.opening)} · opponent{" "}
        {rate(r.opponent.opening)}. Different samples cannot establish a matchup
        advantage.
      </p>
      <p>
        Own team rounds with observed casts · {rate(r.present.utility)}.
        Operator possession round wins · {rate(r.opWins)}. Possession does not
        demonstrate use or impact.
      </p>
      <div className="record">
        <label>
          Preparation focus
          <Picker value={focus} choose={(picked, position) => rank(picked)}>
            {["General", "Attack", "Defense"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Picker>
        </label>
        <button onClick={() => toggle(!detail)}>
          {detail ? "Brief view" : "Full pattern evidence"}
        </button>
        <button onClick={full}>Team and player findings</button>
      </div>
      {rows.length === 0 && (
        <p>Insufficient recurring opponent evidence for priorities.</p>
      )}
      {rows.map((s) => (
        <article key={s.id}>
          <small className="eyebrow">
            {s.map} / {s.patch} / {s.plan}
          </small>
          <h4>
            {s.kind} · {s.phase}
          </h4>
          <p>
            Opponent on {s.side} · {s.rounds}/{s.eligible} covered rounds across{" "}
            {s.series} series. Excluded · {s.omitted}.
          </p>
          <p>
            Trigger · A repeat of the cited sequence.{" "}
            {s.plan === "Defense"
              ? "Confirm the contact before rotating. Keep a fallback defender if the cue is unclear."
              : s.plan === "Attack"
                ? "Agree on the next call before committing. Reset if the expected response is absent."
                : "Check the next team call. Reassess if the sequence changes."}
          </p>
          <p>
            Risk · Similar actions can reflect different intentions. Review
            resources and timing before changing the plan.
          </p>
          <Source loc={s.example} label="Example" visit={visit} />{" "}
          <Source loc={s.other} label="Contrast" visit={visit} />
          {detail && (
            <>
              <p>
                Observed outcomes · {rate(s.wins)} · occurrence share{" "}
                {rate(s.share)}. Multiple occurrences can share a round.
              </p>
              <Source loc={s.loss} label="Loss" visit={visit} />
            </>
          )}
        </article>
      ))}
      <h4>Changes against earlier series</h4>
      {[
        { title: "Own team", items: r.findings },
        { title: "Opponent", items: r.coaching.opponentFindings },
      ].map((group) => {
        const eligible = group.items.filter(
          (x) => x.effect !== null && x.label !== "Mixed",
        );
        return (
          <div key={group.title}>
            <strong>{group.title}</strong>
            {!eligible.length && (
              <p>
                Insufficient evidence to identify a supported strength or
                weakness.
              </p>
            )}
            {eligible.map((x) => (
              <div className="evidence" key={x.metric}>
                <p>
                  {x.metric} · {x.label} · {rate(x.a)} against {rate(x.b)} ·{" "}
                  {x.left} / {x.right} series. Exploratory only.
                </p>
                <Source loc={x.support} label="Support" visit={visit} />{" "}
                <Source loc={x.against} label="Counterexample" visit={visit} />
              </div>
            ))}
          </div>
        );
      })}
      <p>
        Economy contingency · Check the purchase comparison for this round. If
        the team cannot afford the proposed plan together, review a coordinated
        save. Missing balances prevent a spending recommendation.
      </p>
    </section>
  );
}
const tabs = [
  "Team form",
  "Effectiveness",
  "Patterns",
  "Players",
  "Findings",
  "Compositions",
  "Coach briefing",
];
export type NotebookState = {
  q: Filter;
  other: Filter;
  page: number;
  tab: number;
};
export function ScoutingRoom({
  teams,
  initial,
  player,
  route,
  people,
  load,
  memory,
  visit,
}: {
  teams: string[];
  initial?: import("../../device-scope").Query;
  player?: string;
  route: string;
  people: Participant[];
  memory?: { prior?: NotebookState; remember: (value: NotebookState) => void };
  load: (
    q: Filter,
    other: Filter,
    page: number,
    coaching: boolean,
    signal: AbortSignal,
  ) => Promise<Report>;
  visit: Visit;
}) {
  const ids = [...new Set([...teams, ...people.map((p) => p.teamId)])];
  const preset = {
    ...defaults,
    n: Math.min(sampleSize(initial, ids[0]), 10),
    map: initial?.map_name?.toLowerCase() ?? "",
    patch: initial?.patch ?? "",
    agent:
      people.find(
        (p) => p.agent.toLowerCase() === initial?.agent?.toLowerCase(),
      )?.agent ?? "",
    player: player ?? "",
  };
  const [q, set] = useState(memory?.prior?.q ?? { ...preset, team: ids[0] }),
    [other, opp] = useState(
      memory?.prior?.other ?? {
        ...defaults,
        n: Math.min(sampleSize(initial, ids[1]), 10),
        team: ids[1],
      },
    );
  const [r, save] = useState<Report>(),
    [last, keep] = useState<[Filter, Filter]>(),
    [tab, choose] = useState(
      memory?.prior?.tab ??
        (route === "reports"
          ? 6
          : route === "agents"
            ? 5
            : route === "player"
              ? 3
              : route === "tactical/utility-analysis"
                ? 1
                : 0),
    ),
    [page, move] = useState(memory?.prior?.page ?? 0);
  const action = useAction(JSON.stringify([q, other]));
  const busy = action.busy;
  function run(n: number, next = tab) {
    action.start("Reading device evidence…", async (signal) => {
      const data = await load(q, other, n, next === 6, signal);
      return () => {
        save(data);
        move(n);
        keep([q, other]);
        memory?.remember({ q, other, page: n, tab: next });
      };
    });
  }
  useEffect(() => {
    if (memory?.prior) run(page);
  }, []);
  useEffect(() => {
    if (r && last?.[0] === q && last?.[1] === other)
      memory?.remember({ q, other, page, tab });
  }, [tab]);
  const stale = last?.[0] !== q || last?.[1] !== other;
  const name = (id: string) => r?.scopes.find((t) => t.id === id)?.name;
  const pages = tab === 1 ? r?.abilityCount : tab === 2 ? r?.patternCount : 0;
  return (
    <section aria-label="Device scouting" className="scouting">
      <h3>Scouting notebook</h3>
      <p>
        Use up to ten indexed series from Team Explorer. Each team has its own
        sample. Latest means latest in the indexed sample.
      </p>
      {r && (
        <details>
          <summary>Independent sample filters</summary>
          <button
            disabled={busy}
            onClick={() => {
              set(other);
              opp(q);
            }}
          >
            Swap team and comparison samples
          </button>
          <div className="pair">
            <Sample label="Team sample" q={q} set={set} scopes={r.scopes} />
            <Sample
              label="Comparison sample"
              q={other}
              set={opp}
              scopes={r.scopes}
            />
          </div>
        </details>
      )}
      <button
        disabled={busy || !q.team || !other.team || q.team === other.team}
        onClick={() => run(0)}
      >
        Analyze opened series
      </button>
      {action.status ??
        (r && stale && (
          <p role="status">
            Apply the changed samples to compare two different teams.
          </p>
        ))}
      {r && !stale && (
        <>
          <div className="record">
            {tabs.map((label, i) => (
              <button
                key={label}
                disabled={busy}
                aria-pressed={tab === i}
                onClick={() => {
                  choose(i);
                  if (page || (i === 6 && !r.coaching)) void run(0, i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <h3>
            {name(q.team)} · {tabs[tab]}
          </h3>
          <p>
            {r.present.series} of {q.n} requested series · {r.present.n} rounds
            · {r.present.dates.join(", ")}.{" "}
            {r.present.series < 5 ? "Sparse sample. " : ""}Derived GRID history
            v1. Binary rates show Wilson 95% intervals. Shared rounds are
            dependent. Counts describe observed records only.
          </p>
          {tab === 0 && (
            <>
              <div className="pair">
                <Form title={name(q.team) + " · current"} s={r.present} />
                <Form title={name(other.team) + " · current"} s={r.opponent} />
              </div>
              <div className="pair">
                <Form title={name(q.team) + " · preceding"} s={r.past} />
                <Form
                  title={name(other.team) + " · preceding"}
                  s={r.opponentPast}
                />
              </div>
              <Form
                title="Direct meetings · shared rounds only"
                s={r.meetings}
              />
              <Form
                title="Prior calendar year · disjoint, competitive season unverified"
                s={r.season}
              />
            </>
          )}
          {tab === 1 && <Effectiveness r={r} visit={visit} />}
          {tab === 2 && <Patterns r={r} visit={visit} />}
          {tab === 3 && <Players r={r} visit={visit} />}
          {tab === 4 && (
            <>
              <p>
                Current versus preceding disjoint series. Effects require the
                same context, 20 opportunities, 80% coverage and five series per
                window. Intervals use 1,000 whole-series draws. Exploratory
                descriptions only. No causal or significance claims. Use the
                sample filters to inspect a side or map, or swap teams to review
                each opponent separately. Missing spending, role and positioning
                evidence prevents efficiency and tactical mistake ratings.
              </p>
              <Table
                label="Team and player findings"
                columns={[
                  "Subject",
                  "Current",
                  "Previous",
                  "Assessment",
                  "Effect / interval",
                  "Support",
                  "Counterexample",
                ]}
              >
                {r.findings.map((f, i) => (
                  <tr key={i}>
                    <td>{f.metric}</td>
                    <td>
                      {rate(f.a)} · {f.left} series
                    </td>
                    <td>
                      {rate(f.b)} · {f.right} series
                    </td>
                    <td>{f.label}</td>
                    <td>
                      {display(f.effect)}{" "}
                      {f.interval?.map(display).join(" to ")}
                    </td>
                    <td>
                      <Source loc={f.support} visit={visit} />
                    </td>
                    <td>
                      <Source loc={f.against} visit={visit} />
                    </td>
                  </tr>
                ))}
              </Table>
            </>
          )}
          {tab === 5 && <Compositions r={r} visit={visit} />}
          {tab === 6 && r.coaching && (
            <DeviceBrief
              key={JSON.stringify(last)}
              r={r}
              visit={visit}
              full={() => choose(4)}
            />
          )}
          {!!pages && (
            <div className="record">
              <button disabled={!page || busy} onClick={() => run(page - 1)}>
                Previous results
              </button>
              Page {page + 1} of {Math.ceil(pages / 12)}
              <button
                disabled={(page + 1) * 12 >= pages || busy}
                onClick={() => run(page + 1)}
              >
                Next results
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
