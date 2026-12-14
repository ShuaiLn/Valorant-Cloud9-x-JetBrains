import { useState } from "react";
import { buyers, alternatives, precedents, type Bundle } from "./purchases";
import type { Ledger, Participant } from "./economy";
import { Table } from "./Shell";

export function PurchaseOptions({
  members,
  rows,
  select,
  row,
  map,
  patch,
  catalog = new Map(),
}: {
  members: Participant[];
  row: Ledger;
  rows: Ledger[];
  select: (round: number) => void;
  map: string;
  patch: string;
  catalog?: Map<string, Bundle[]>;
}) {
  const team = members.length === 5;
  const selected = buyers(members, row, catalog);
  const available = selected.reduce((n, p) => n + p.credits, 0);
  const [budget, set] = useState(
    Number.isFinite(available) ? String(available) : "",
  );
  const cap = budget === "" ? NaN : Number(budget);
  const examples =
    cap <= available ? precedents(rows, members, row.round, cap) : [];
  const results = alternatives(selected, cap, map, patch);
  return (
    <section aria-label="Budget alternatives">
      <h4>
        {team ? "Team buy" : "Individual loadout"} · historical comparison
      </h4>
      <p>
        {map} · {patch || "Unknown patch"} · round {row.round}. Change the
        economy subject for a team or individual budget. Each participant keeps
        the observed starting equipment and credit limit.
      </p>
      <div className="fields">
        <label>
          In-game budget
          <input
            type="number"
            min={0}
            max={Number.isFinite(available) ? available : undefined}
            step={1}
            value={budget}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <Table
        label="Historical budget limits"
        columns={["Participant", "Agent", "Credits", "Starting inventory"]}
      >
        {members.map((p, i) => (
          <tr key={p.id}>
            <td>{p.name}</td>
            <td>{p.agent}</td>
            <td>{row.start?.players[p.id]?.credits ?? "Unknown"}</td>
            <td>
              {row.start?.players[p.id]?.items
                ? selected[i].keep.join(", ") || "Empty"
                : "Unknown"}
            </td>
          </tr>
        ))}
      </Table>
      {!Number.isSafeInteger(cap) ||
      cap < 0 ||
      cap > available ||
      !Number.isFinite(available) ? (
        <p role="status">
          Choose a whole number within observed credit limits. Missing starting
          balances prevent estimates.
        </p>
      ) : !results.length ? (
        <p role="status">
          No verified affordable bundle for this patch, lineup and budget. Price
          and slot rules are required. Unspent budget if no purchases are made ·{" "}
          {cap}. Next-round income is unknown.
        </p>
      ) : (
        results.map((p, i) => (
          <article key={i}>
            <h4>
              Alternative {i + 1} · {p.cost} credits · {p.held} budget left
            </h4>
            {p.choices.map((c, j) => (
              <p key={j}>
                {members[j].name} · {c.key} · {c.cost} spent · {p.remaining[j]}{" "}
                left · {c.history.wins}/{c.history.eligible} historical wins ·{" "}
                {c.history.opponent} opponent rounds · {c.evidence}
              </p>
            ))}
            <p>
              Ordered by role fit, opponent support, sample and cost. Next-round
              funds depend on unverified income. No forecast.
            </p>
          </article>
        ))
      )}
      {examples.length > 0 && (
        <>
          <p>
            Earlier rounds on this map with opening credits at or below the
            selected limit. Ordered by starting credits. Balance changes cannot
            establish cost or affordability of the observed equipment.
          </p>
          <Table
            label="Earlier credit comparisons"
            columns={[
              "Round",
              "Opening credits",
              "Freeze-end credits",
              "Observed inventory",
            ]}
          >
            {examples.map((r) => (
              <tr key={r.round}>
                <td>
                  <button onClick={() => select(r.round)}>
                    Round {r.round}
                  </button>
                </td>
                <td>{r.credits}</td>
                <td>{r.frozen}</td>
                <td>
                  {r.inventory.map((x, i) => (
                    <p key={i}>{x}</p>
                  ))}
                </td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </section>
  );
}
