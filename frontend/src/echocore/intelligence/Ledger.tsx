import { Utility } from "./Utility";
import { Lineups } from "./Match";
import { replayLabel } from "../replay/identity";
import { Economy } from "../simulation/Economy";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Analysis, Moment } from "./model";
import { describe } from "./Details";
import { percent } from "./Plots";

// Paint the current counts first. Never show links from the previous scope
// while mounting a long evidence table, even on rapid filter reversals.
function HistoryRows({
  source,
  rows,
}: {
  source: Analysis;
  rows: ReactNode[];
}) {
  const owner = useMemo(() => Symbol(), [source]);
  const [ready, setReady] = useState({ owner, count: 32 });
  const count = owner === ready.owner ? ready.count : 32;
  const pending = count < rows.length;
  useEffect(() => {
    if (!pending) return;
    const frame = requestAnimationFrame(() =>
      setReady({ owner, count: count + 64 }),
    );
    return () => cancelAnimationFrame(frame);
  }, [owner, count, pending]);
  return <tbody aria-busy={pending}>{rows.slice(0, count)}</tbody>;
}

export function Ledger({
  a,
  tab,
  select,
  point,
  jump,
  portrait,
}: {
  a: Analysis;
  tab: number;
  select: (m?: Moment) => void;
  point?: Moment;
  jump: (m: Moment) => void;
  portrait: (agent: string) => ReactNode;
}) {
  const rounds = a.rounds;
  const markers = (m?: Moment) =>
    m && (
      <button
        title={describe(m)}
        aria-pressed={point?.eventId === m.eventId && point.round === m.round}
        onClick={() => select(m)}
      >
        {m.time ?? "Event " + (m.index + 1)}
      </button>
    );
  function table(
    title: string,
    headers: string[],
    body: ReactNode[][],
    history = false,
  ) {
    if (!body.length) return null;
    const rows = body.map((cells, i) => (
      <tr key={i}>
        {cells.map((cell, j) => (
          <td key={j}>{cell ?? "—"}</td>
        ))}
      </tr>
    ));
    return (
      <details open>
        <summary>
          {title} · {body.length}
        </summary>
        <div
          className="ec-grid-scroll"
          tabIndex={0}
          role="region"
          aria-label={title}
        >
          <table>
            <thead>
              <tr>
                {headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            {history ? (
              <HistoryRows source={a} rows={rows} />
            ) : (
              <tbody>{rows}</tbody>
            )}
          </table>
        </div>
      </details>
    );
  }
  function events(title: string, families: string[]) {
    return table(
      title,
      ["Round", "Observed", "Event", "Linked moments"],
      rounds.flatMap((r) =>
        r.facts
          .filter((f) => families.includes(f.family))
          .map((f) => [
            r.round,
            f.phrase + " " + f.phase,
            markers(f.event),
            f.related.map((m, i) => (
              <span key={i}>
                {markers(m)} {m && describe(m)}{" "}
                {m?.seconds != null &&
                  f.event?.seconds != null &&
                  " · Δ " + (m.seconds - f.event.seconds).toFixed(2) + " s"}
              </span>
            )),
          ]),
      ),
    );
  }
  const inspect = point && (
    <p className="ec-chosen">
      Round {point.round} · {describe(point)}{" "}
      <button onClick={() => jump(point)}>{replayLabel(point)}</button>
    </p>
  );
  if (tab === 3) return <Utility a={a} select={select} jump={jump} />;
  if (tab === 7) {
    const rows = rounds.flatMap((r) =>
      r.actions.map((v) => [
        r.round,
        v.label,
        v.phase,
        v.event?.actor,
        markers(v.event),
      ]),
    );
    return (
      <>
        {rows.length ? (
          table(
            "Spike timeline",
            ["Round", "Action", "Phase", "Player", "Event"],
            rows,
          )
        ) : (
          <p>No verified objective actions.</p>
        )}
        {events("Post-plant and retake", ["postplant", "retake"])}
        {inspect}
      </>
    );
  }
  if (tab === 5) {
    return (
      <>
        <Economy a={a} select={select} point={point} />
        {inspect}
      </>
    );
  }

  const { groups } = a;
  const picks = groups.picks
    .slice()
    .sort((x, y) => y.pick.w - x.pick.w || x.agent.localeCompare(y.agent));
  return (
    <>
      {[1, 8].includes(tab) &&
        events("Position and transitions", [
          "position",
          "rotation",
          "convergence",
          "hold",
        ])}
      {inspect}
      {tab === 2 && <Lineups a={a} portrait={portrait} />}
      {picks.length ? (
        <details open>
          <summary>Common agents · {groups.eligible} maps</summary>
          <p>
            Same roster, map and patch. Picks per map · round wins against
            lineups without the agent.
          </p>
          <ol className="ec-picks">
            {picks.map((p) => (
              <li key={p.agent}>
                {portrait(p.agent)}
                <strong>{p.agent}</strong>
                <span>Picked {percent(p.pick)}</span>
                <span>Non-mirror {percent(p.nonMirror)}</span>
              </li>
            ))}
          </ol>
        </details>
      ) : (
        <p>No complete comparable lineup sample.</p>
      )}
      {tab === 2 &&
        table(
          "Earlier compositions",
          ["Date", "Lineup", "Agents"],
          a.alternatives.map((v) => [
            v.date,
            v.retained ? "Retained" : "Changed",
            v.agents.join(" · "),
          ]),
        )}
    </>
  );
}
