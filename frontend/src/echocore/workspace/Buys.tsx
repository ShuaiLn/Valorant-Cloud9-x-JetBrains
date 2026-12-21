import { strategies, wilson } from "../../buy";
import type { Ledger, Participant } from "../../economy";
import { Table } from "../design-system/Data";

export function BuyStrategy({
  rows,
  people,
  patch,
  select,
}: {
  rows: Ledger[];
  people: Participant[];
  patch: string;
  select: (n: number) => void;
}) {
  const teams = new Map(people.map((p) => [p.teamId, p.team]));
  return (
    <section aria-label="Buy strategy and recovery">
      <h3>Team buying and recovery</h3>
      <p>
        Buy rules v1 · Both teams on this map. A buy label requires five
        complete transaction records, verified round type and a matching role
        and price catalog. These are unavailable in this stream. Round outcomes
        still support recovery counts.
      </p>
      <p>
        Descriptive, one series. Rates include Wilson 95% intervals. Rounds can
        be correlated. Unknown rounds are excluded from buy comparisons.
      </p>
      {[...teams].map(([id, name]) => {
        const data = strategies(rows, people, id, patch);
        return (
          <article key={id}>
            <h4>
              {name} · {data.rounds.length} rounds
            </h4>
            <Table
              label={name + " buy categories"}
              columns={[
                "Category",
                "Rounds",
                "Wins / known outcomes",
                "Wins per 10,000 spent",
                "Mean investment spread",
              ]}
            >
              {data.groups.map((g) => (
                <tr key={g.category}>
                  <td>{g.category}</td>
                  <td>
                    {g.total} / {rows.length}{" "}
                    <meter
                      min={0}
                      max={rows.length}
                      value={g.total}
                      aria-label={g.category + " coverage"}
                    />
                  </td>
                  <td>
                    {g.category === "Unknown"
                      ? "Unclassified"
                      : wilson(g.wins, g.n)}
                  </td>
                  <td>
                    {g.efficiency === null
                      ? "Unavailable"
                      : g.efficiency.toFixed(2) + " · " + g.spend + " credits"}
                  </td>
                  <td>
                    {g.deviation === null
                      ? "Unavailable"
                      : g.deviation.toFixed(3) + " · " + g.measured + " rounds"}
                  </td>
                </tr>
              ))}
            </Table>
            <p>
              First win after two consecutive losses. Each streak contributes
              once. Incomplete follow-up is censored unless a win was observed.
            </p>
            <Table
              label={name + " recovery"}
              columns={["Within", "Recovered / observed", "Censored"]}
            >
              {data.follow.map((r) => (
                <tr key={r.h}>
                  <td>
                    {r.h} round{r.h === 1 ? "" : "s"}
                  </td>
                  <td>{wilson(r.wins, r.n)}</td>
                  <td>{r.censored}</td>
                </tr>
              ))}
            </Table>
            <div className="record">
              {data.follow[0].trials.map((t) => (
                <button key={t.round} onClick={() => select(t.round)}>
                  Loss at round {t.round} ·{" "}
                  {t.win
                    ? "win +" + t.win
                    : t.follow === 3
                      ? "no win in three"
                      : "censored after " + t.follow}
                </button>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
