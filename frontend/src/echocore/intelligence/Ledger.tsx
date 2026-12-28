import { replayLabel } from "../replay/identity";
import { Economy } from "../simulation/Economy";
import type { ReactNode } from "react";
import type { Analysis, Moment } from "./model";
import { describe } from "./Details";
import { Plot, percent } from "./Plots";

function Heatmap({
  cells,
  select,
  point,
}: {
  cells: Map<string, { event?: Moment }[]>;
  select: (v?: Moment) => void;
  point?: Moment;
}) {
  const bins = [...cells].map(([id, group]) => {
    const [x, y] = id.split(", ").map(Number);
    return { x, y, id, group };
  });
  const x0 = Math.min(...bins.map((b) => b.x)),
    y1 = Math.max(...bins.map((b) => b.y));
  const w = Math.max(...bins.map((b) => b.x)) - x0 + 500,
    h = y1 - Math.min(...bins.map((b) => b.y)) + 500;
  const max = Math.max(...bins.map((b) => b.group.length));
  return (
    <svg
      role="img"
      aria-label="Cast counts by raw cell. X increases right and Y increases upward."
      style={{ width: "100%", height: 260, display: "block" }}
      viewBox={[-10, -10, w + 20, h + 20].join(" ")}
    >
      {bins.map((b) => (
        <rect
          key={b.id}
          x={b.x - x0}
          y={y1 - b.y}
          width={500}
          height={500}
          fill="var(--ec-selected)"
          fillOpacity={0.25 + (0.75 * b.group.length) / max}
          stroke={
            point && b.group.some((v) => v.event?.eventId === point.eventId)
              ? "var(--ec-ink)"
              : "var(--ec-rule)"
          }
          strokeWidth={12}
          onClick={() => select(b.group[0]?.event)}
          style={{ cursor: "pointer" }}
        >
          <title>
            {b.id} · {b.group.length} casts
          </title>
        </rect>
      ))}
    </svg>
  );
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
  function table(title: string, headers: string[], body: ReactNode[][]) {
    if (!body.length) return null;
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
            <tbody>
              {body.map((cells, i) => (
                <tr key={i}>
                  {cells.map((cell, j) => (
                    <td key={j}>{cell ?? "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    );
  }
  const outcome = (w: boolean | null) =>
    w == null ? "Unknown" : w ? "Win" : "Loss";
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
  const labels = rounds.map((r) => "R" + r.round);
  const pick = (i: number) => select(rounds[i].anchor);
  const inspect = point && (
    <p className="ec-chosen">
      Round {point.round} · {describe(point)}{" "}
      <button onClick={() => jump(point)}>{replayLabel(point)}</button>
    </p>
  );
  if (tab === 0) {
    let wins = 0,
      losses = 0,
      complete = rounds[0]?.round === 1;
    const progression = rounds.map((r, i) => {
      complete = complete && r.round === i + 1 && r.won != null;
      if (r.won === true) wins++;
      if (r.won === false) losses++;
      return {
        wins: complete ? wins : null,
        score: complete ? wins + " – " + losses : null,
      };
    });
    return (
      <>
        <h3>
          Round outcomes · {wins} wins · {losses} losses
        </h3>
        {progression.some((p) => p.score) && (
          <>
            <p>Cumulative rounds won</p>
            <Plot
              labels={labels}
              values={progression.map((p) => p.wins)}
              line
              max={rounds.length}
              choose={pick}
            />
          </>
        )}
        {inspect}
        {table(
          "Round history",
          ["Round", "Side", "Outcome", "Score", "Evidence"],
          rounds.map((r, i) => [
            r.round,
            r.side,
            outcome(r.won),
            progression[i].score,
            markers(r.anchor),
          ]),
        )}
        {events("Key events", ["opening", "spike", "retake"])}
      </>
    );
  }
  if (tab === 3) {
    const casts = rounds.flatMap((r) =>
      r.casts.map((c) => ({ ...c, round: r.round })),
    );
    if (!casts.length) return <p>No recorded casts in this selection.</p>;
    const cells = new Map<string, typeof casts>();
    for (const c of casts)
      if (c.event?.xy) {
        const k = c.event.xy.map((x) => Math.floor(x / 500) * 500).join(", ");
        cells.set(k, [...(cells.get(k) ?? []), c]);
      }
    return (
      <>
        <h3>
          {casts.length} casts ·{" "}
          {casts.filter((c) => c.phase === "Pre-plant").length} pre-plant ·{" "}
          {casts.filter((c) => c.phase === "Post-plant").length} post-plant
        </h3>
        <p>
          Team kills following a cast · complete windows only. Overlapping
          windows may share an event.
        </p>
        <Plot
          labels={["3 s", "5 s", "10 s"]}
          values={a.windows.map((w) => (w.n ? (100 * w.w) / w.n : null))}
          choose={(i) => select(casts.find((c) => c.windows[i])?.event)}
        />
        <div className="ec-actions">
          {a.windows.map((w, i) => (
            <button
              key={i}
              onClick={() => select(casts.find((c) => c.windows[i])?.event)}
            >
              {[3, 5, 10][i]} s · {percent(w)}
            </button>
          ))}
        </div>
        {inspect}
        {events("Coordinated sequences", ["sequence", "response"])}
        {!!cells.size && (
          <details open>
            <summary>Cast density · raw 500-unit cells</summary>
            <p>
              Lower XY corner and casts per cell. These are caster positions
              only.
            </p>
            <Heatmap cells={cells} point={point} select={select} />
            <p>
              Stronger color indicates more casts. Blank space has no recorded
              point in this sample.
            </p>
            <div className="ec-density">
              {[...cells]
                .sort((a, b) => b[1].length - a[1].length)
                .map(([cell, list]) => (
                  <button
                    key={cell}
                    style={{
                      background:
                        "color-mix(in srgb,var(--ec-red) " +
                        Math.min(34, 8 * list.length) +
                        "%,transparent)",
                    }}
                    onClick={() => select(list[0].event)}
                  >
                    {cell} · {list.length}
                  </button>
                ))}
            </div>
          </details>
        )}
        {table(
          "Cast history",
          [
            "Round",
            "Player",
            "Ability",
            "Phase",
            "Elapsed (s)",
            "Caster XY",
            "Evidence",
          ],
          casts.map((c) => [
            c.round,
            c.name,
            c.ability,
            c.phase,
            c.ms == null ? null : (c.ms / 1000).toFixed(2),
            c.event?.xy?.join(", "),
            markers(c.event),
          ]),
        )}
      </>
    );
  }
  if (tab === 4) {
    const rows = rounds.flatMap((r) =>
      r.lives
        .filter((p) => p.held || p.uses || p.opKills)
        .map((p) => [
          r.round,
          p.name,
          p.held ? "Observed" : "Unknown",
          p.uses,
          p.opKills,
          p.damage,
          markers(p.op),
        ]),
    );
    return rows.length ? (
      <>
        {table(
          "Operator observations",
          ["Round", "Player", "Held", "Uses", "Kills", "Damage", "Event"],
          rows,
        )}
        {events("Custody and attributed use", ["operator"])}
        {inspect}
      </>
    ) : (
      <p>No attributed Operator observation.</p>
    );
  }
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
      {tab === 6 &&
        table(
          "Recorded performance",
          ["Round", "Player", "Kills", "Deaths", "Assists", "Evidence"],
          rounds.flatMap((r) =>
            r.lives.map((p) => [
              r.round,
              p.name,
              p.k,
              p.d,
              p.a,
              markers(r.anchor),
            ]),
          ),
        )}
      {tab !== 2 && events("Deaths and trade responses", ["death", "trade"])}
      {[1, 8].includes(tab) &&
        events("Position and transitions", [
          "position",
          "rotation",
          "convergence",
          "hold",
        ])}
      {inspect}
      {tab !== 6 &&
        (picks.length ? (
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
            {tab === 2 &&
              table(
                "Observed lineups",
                ["Agents", "Opposing lineup", "Maps", "Round wins"],
                groups.groups.map((g) => [
                  g.agents.join(" · "),
                  g.mirror ? "Mirror" : g.vs.join(" · "),
                  g.n,
                  percent(g.wins),
                ]),
              )}
          </details>
        ) : (
          <p>No complete comparable lineup sample.</p>
        ))}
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
      {tab === 2 && events("Recorded composition", ["lineup"])}
    </>
  );
}
