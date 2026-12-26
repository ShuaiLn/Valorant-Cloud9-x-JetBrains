import type { Analysis, Moment } from "../intelligence/model";
import { Context, FindingLink } from "../findings/List";
import { sum, efficiency } from "./history";
import { useContext, useState } from "react";
import "./simulation.css";
const credit = (v?: number | null) =>
  v == null ? "Unknown" : v.toLocaleString("en-US");
type Props = { a: Analysis; point?: Moment; select: (m?: Moment) => void };
function curves(a: Analysis) {
  return a.rounds.map((r) => ({
    ...r,
    own: [
      sum(r.history?.opening ?? []),
      sum(r.balances.map((b) => b[0])),
      sum(r.balances.map((b) => b[1])),
    ],
    other: [
      r.history?.otherStart,
      r.history?.otherMoney,
      r.history?.otherValue,
    ],
  }));
}
export function Economy({ a, point, select }: Props) {
  const [metric, choose] = useState(1);
  const rows = curves(a),
    current = rows.find((r) => r.round === point?.round) ?? rows[0];
  if (!current) return null;
  const covered = rows.filter(
    (r) => r.own[metric] != null || r.other[metric] != null,
  ).length;
  const missing = rows.filter((r) => r.history?.spend == null).length;
  const max = Math.max(
    1,
    ...rows.flatMap((r) => [r.own[metric] ?? 0, r.other[metric] ?? 0]),
  );
  const ratios = efficiency(
    rows.map((r) => ({
      kills: r.teamKills,
      spend: r.history?.spend ?? null,
      value: r.own[2],
    })),
  );
  const labels = ["Opening credits", "Freeze-end credits", "Equipment value"];
  const x = (i: number) => (100 * (i + 0.5)) / rows.length;
  const y = (v: number) => 92 - (84 * v) / max;
  return (
    <section className="ec-economics">
      <h3>Economy timeline</h3>
      <div className="ec-line">
        {labels.map((label, i) => (
          <button
            key={label}
            aria-pressed={metric === i}
            onClick={() => choose(i)}
          >
            {label}
          </button>
        ))}
      </div>
      {missing === rows.length && (
        <p>
          <strong>Economy classification unavailable</strong> · {missing} of{" "}
          {rows.length} rounds lack verified spending records. Balances alone
          cannot establish a buy category.
        </p>
      )}
      {missing > 0 && missing < rows.length && (
        <p>
          {missing} of {rows.length} rounds lack verified spending records.
        </p>
      )}
      {covered > 0 ? (
        <p>
          <b style={{ color: "var(--ec-team-a)" }}>━ {a.context.name}</b> ·{" "}
          <b style={{ color: "var(--ec-team-b)" }}>┄ Opponent</b> · Team totals
          in credits · 0 to {credit(max)}
        </p>
      ) : (
        <p role="status">{labels[metric]} unavailable for both teams.</p>
      )}
      <div className="ec-scroll">
        <div className="ec-curve" style={{ minWidth: rows.length * 32 }}>
          {!!covered && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[8, 50, 92].map((v) => (
                <path key={v} d={"M0 " + v + "H100"} stroke="var(--ec-rule)" />
              ))}
              {(["other", "own"] as const).map((k) => (
                <g
                  key={k}
                  stroke={k === "own" ? "var(--ec-team-a)" : "var(--ec-team-b)"}
                >
                  {rows.map((r, i) => {
                    const prev = rows[i - 1]?.[k][metric],
                      v = r[k][metric];
                    return v == null ? null : (
                      <g key={i}>
                        {prev != null && r.round === rows[i - 1].round + 1 && (
                          <line
                            x1={x(i - 1)}
                            x2={x(i)}
                            y1={y(prev)}
                            y2={y(v)}
                            strokeWidth={2}
                            strokeDasharray={k === "other" ? "5 4" : undefined}
                          />
                        )}
                        <line
                          x1={x(i)}
                          x2={x(i)}
                          y1={y(v)}
                          y2={y(v) + 0.1}
                          strokeWidth={6}
                          strokeLinecap="round"
                        />
                      </g>
                    );
                  })}
                </g>
              ))}
            </svg>
          )}
          {rows.map((r) => (
            <button
              key={r.round}
              disabled={!r.anchor}
              aria-label={
                "Round " +
                r.round +
                ", " +
                credit(r.own[metric]) +
                " against " +
                credit(r.other[metric])
              }
              aria-pressed={current === r}
              onFocus={() => select(r.anchor)}
              onClick={() => select(r.anchor)}
            >
              {r.round}
            </button>
          ))}
        </div>
      </div>
      <h3>
        Scenario Comparison · Round {current.round} ·{" "}
        {current.won == null ? "Unknown result" : current.won ? "Win" : "Loss"}
      </h3>
      <table>
        <thead>
          <tr>
            <th>Observed</th>
            <th>{a.context.name}</th>
            <th>Opponent</th>
          </tr>
        </thead>
        <tbody>
          {labels.map((v, i) => (
            <tr key={v}>
              <th>{v}</th>
              <td>{credit(current.own[i])}</td>
              <td>{credit(current.other[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <details>
        <summary>Equipment Changes</summary>
        {current.members.map((m, i) => (
          <p key={m.id}>
            <strong>{m.name}</strong> · Credits{" "}
            {credit(current.history?.opening[i])} →{" "}
            {credit(current.balances[i]?.[0])} · Equipment{" "}
            {credit(current.balances[i]?.[1])}
            <br />
            {current.history?.openingEquipment[i]?.join(", ") ??
              "Opening inventory unknown"}{" "}
            →{" "}
            {current.history?.equipment[i]?.join(", ") ??
              "Inventory incomplete"}
            {current.history?.changes
              ?.filter((c) => c[0] === m.id)
              .map(([, action, item, price], j) => (
                <span key={j}>
                  {" "}
                  · {action} {item}
                  {price != null && " (" + credit(price) + " credits)"}
                </span>
              ))}
          </p>
        ))}
      </details>
      {current.history?.spend != null && (
        <p>Verified net spending · {credit(current.history.spend)} credits</p>
      )}
      {ratios.loadout.value != null && (
        <p>
          Loadout Value Efficiency · {ratios.loadout.value.toFixed(3)} kills per
          1,000 credits across {ratios.loadout.n} rounds
        </p>
      )}
      {ratios.actual.value != null && (
        <p>
          Actual Buy Efficiency · {ratios.actual.value.toFixed(2)} credits per
          kill across {ratios.actual.n} rounds
        </p>
      )}
      <p>
        Balances and inventory changes cannot establish spending without
        complete receipts. Compare earlier situations in Similar Round
        Retrieval.
      </p>
    </section>
  );
}
export function Related({
  a,
  point,
  select,
  jump,
  revision,
}: { revision?: string; jump: (m: Moment, team: string) => void } & Props) {
  const r = a.rounds.find((v) => v.round === point?.round) ?? a.rounds[0];
  const state = useContext(Context);
  if (!r) return null;
  const response = (family: string) =>
    family === "utility"
      ? "Review spacing around the cast. If the same utility is unavailable, compare a delayed regroup."
      : family === "economy"
        ? "Compare retained equipment before planning a buy. If payer evidence is missing, keep the budget open."
        : "Review supporting positions before the event. If the pattern breaks, compare rounds with a different first contact.";
  const candidates = a.patterns.filter(
    (p) => p.total != null && p.known != null && p.known >= 2,
  );
  return (
    <div className="ec-related">
      <h3>Counter-Strategy</h3>
      {!revision ? (
        <p>Ranked findings are unavailable.</p>
      ) : candidates.length ? (
        candidates.slice(0, 3).map((p) => (
          <div key={p.id}>
            <FindingLink row={p} revision={revision} />
            <small>
              {p.known} of {p.total} eligible units · selected scope
            </small>
            <p>{response(p.family)} Preparation hypothesis only.</p>
            {state && (
              <button
                onClick={() => state.add(p, response(p.family))}
                disabled={state.draft.items.some(
                  (x) => x.id === p.id && x.hypothesis,
                )}
              >
                Include counter-strategy
              </button>
            )}
          </div>
        ))
      ) : (
        <p>No supported recurrence in these linked findings.</p>
      )}
      <h3>Similar Round Retrieval</h3>
      <label>
        First elimination{" "}
        <select
          value={r.round}
          onChange={(e) =>
            select(a.rounds.find((v) => v.round === +e.target.value)?.anchor)
          }
        >
          {a.rounds.map((v) => (
            <option key={v.round} disabled={!v.anchor} value={v.round}>
              Round {v.round}
            </option>
          ))}
        </select>
      </label>
      <p>
        Earlier series on the same map only. Strict comparison requires verified
        clocks, layout and rules. Exploratory scores describe observed
        similarity, without a prediction.
      </p>
      <details>
        <summary>How comparisons work</summary>
        <p>
          At the first elimination, map and patch contribute up to 20 and 15
          points. Score margin contributes 15, living-player difference 20,
          freeze-end loadout difference 15, roster overlap 10 and agent overlap
          5. Missing inputs earn no points. Outcomes are shown after ranking. Up
          to two rounds per earlier series and five per tier.
        </p>
      </details>
      {!r.history?.prefix ? (
        <p>Incomplete reference · no supported first elimination.</p>
      ) : !r.similar.length ? (
        <p>No earlier match with at least 70% observed weight.</p>
      ) : (
        r.similar.map((v) => {
          const id = JSON.stringify([
            r.anchor?.eventId,
            v.sid,
            v.mapId,
            v.eventId,
          ]);
          const moment = {
            ...v,
            time: v.time.slice(11, 23),
            gap: false,
            seconds: undefined,
            actor: undefined,
            player: undefined,
            target: undefined,
            item: undefined,
            xy: undefined,
          };
          const tier = [
            "",
            "Same roster and opponent",
            "Same roster",
            "Other roster",
            "Other team",
          ][v.tier];
          const text =
            "Round " +
            r.round +
            " · " +
            v.name +
            " · " +
            v.date +
            " · Round " +
            v.round +
            " · " +
            tier +
            " · " +
            v.side +
            " · " +
            (v.patch || "Unknown patch") +
            " · " +
            v.score.toFixed(1) +
            "/100 similarity · " +
            v.support +
            "% observed · Loadout difference " +
            credit(v.value) +
            " · Subsequent result " +
            (v.outcome == null ? "unknown" : v.outcome ? "win" : "loss");
          return (
            <p key={v.eventId}>
              <button onClick={() => jump(moment, v.team)}>
                {v.name} · {v.date} · Round {v.round}
              </button>{" "}
              Exploratory · {tier} · {v.side} · {v.patch || "Unknown patch"} ·{" "}
              {v.score.toFixed(1)}/100 · {v.support}% observed · Loadout
              difference {credit(v.value)} · Subsequent result{" "}
              {v.outcome == null ? "unknown" : v.outcome ? "win" : "loss"}
              {state && (
                <button
                  disabled={state.draft.items.some((x) => x.id === id)}
                  onClick={() =>
                    state.edit((d) =>
                      d.items.some((x) => x.id === id)
                        ? d
                        : {
                            ...d,
                            dirty: true,
                            items: [
                              ...d.items,
                              {
                                id,
                                manual: true,
                                comparison: { moment, team: v.team, text },
                              },
                            ],
                          },
                    )
                  }
                >
                  Include comparison
                </button>
              )}
            </p>
          );
        })
      )}
    </div>
  );
}
