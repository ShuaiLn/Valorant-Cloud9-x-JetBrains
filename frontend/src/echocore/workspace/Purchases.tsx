import { Picker } from "../design-system/Picker";
import { useState } from "react";
import { lazy, Suspense } from "react";
const LedgerBudget = lazy(() =>
  import("../workspace/Credits").then((m) => ({ default: m.LedgerBudget })),
);
import { buyers, alternatives, precedents, type Bundle } from "../../purchases";
import type { Ledger, Participant } from "../../economy";
import {
  budgetCheck,
  catalogOptions,
  inventoryPrices,
  priceVersion,
} from "../../prices";
import { Table } from "../design-system/Data";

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
  const results =
    cap <= available ? alternatives(selected, cap, map, patch) : [];
  const loadouts = members.map((p) =>
    inventoryPrices(patch, row.freeze?.players[p.id]?.items),
  );
  const total =
    loadouts.every((r) => r.total !== null) && [1, 5].includes(members.length)
      ? loadouts.reduce((n, r) => n + r.total!, 0)
      : null;
  const options = catalogOptions(patch, team ? "" : (members[0]?.agent ?? ""));
  const [chosen, choose] = useState("");
  const item = options.find((v) => v.id === chosen) ?? options[0];
  const check =
    item &&
    budgetCheck(
      selected.map((p) => p.credits),
      cap,
      item.credits,
    );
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
      {members.length === 1 &&
        patch &&
        Number.isFinite(available) &&
        row.round <= 24 && (
          <Suspense fallback={<p>Loading credit comparison…</p>}>
            <LedgerBudget
              key={JSON.stringify([members[0].id, row.round, patch, available])}
              rows={rows}
              round={row.round}
              pid={members[0].id}
              patch={patch}
              cash={available}
              agent={members[0].agent}
            />
          </Suspense>
        )}
      <h4>Historical list prices · {patch || "Patch unavailable"}</h4>
      <p>
        Catalog {priceVersion}. Nominal credits for recorded freeze-end
        equipment only. Melee and Spike are excluded. Charge counts cannot
        establish paid charges. Inferred continuity and reconstructed prices are
        estimates. These totals do not measure spending or the recorded loadout
        value.
      </p>
      <Table
        label="Equipment price evidence"
        columns={["Participant", "Equipment and unit prices", "Nominal total"]}
      >
        {members.map((p, i) => (
          <tr key={p.id}>
            <td>{p.name}</td>
            <td>
              {loadouts[i].lines.map(({ label, item }, j) => (
                <p key={j}>
                  {label} ·{" "}
                  {item
                    ? item.credits +
                      " each · " +
                      item.basis +
                      " from " +
                      item.sourcePatch
                    : "Unknown price"}
                </p>
              ))}
              {!loadouts[i].lines.length && "Unavailable"}
            </td>
            <td>{loadouts[i].total ?? "Incomplete"}</td>
          </tr>
        ))}
      </Table>
      {team && <p>Five-player equipment total · {total ?? "Incomplete"}</p>}
      {item ? (
        <>
          <div className="fields">
            <label>
              Check one list price
              <Picker
                value={item.id}
                choose={(picked, position) => choose(picked)}
              >
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </Picker>
            </label>
          </div>
          <p>
            {item.name} · {item.credits} credits{" "}
            {item.unit.replaceAll("_", " ")} · {item.basis} from{" "}
            {item.sourcePatch}. Hypothetical budget check only. Slot legality,
            shared pools and charge availability remain unverified.
          </p>
          <p>
            {check ? (
              <>
                {check.individual} of {members.length} starting balances cover
                one unit independently. Under the shared cap, up to{" "}
                {check.together} participants could each cover one unit, leaving{" "}
                {check.left} credits in the selected budget.
              </>
            ) : (
              "Budget comparison unavailable."
            )}
          </p>
        </>
      ) : (
        <p>No price evidence for this patch.</p>
      )}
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
          No verified affordable bundle for this patch, lineup and budget.
          Complete price, charge and slot rules are required. Unspent budget if
          no purchases are made · {cap}. Next-round income is unknown.
        </p>
      ) : (
        results.map((p, i) => (
          <article key={i}>
            <h4>
              Hypothetical alternative {i + 1} · {p.cost} credits · {p.held}{" "}
              budget left
            </h4>
            {p.choices.map((c, j) => (
              <p key={j}>
                {members[j].name} · {c.key} · {c.cost} proposed ·{" "}
                {p.remaining[j]} left · {c.history.wins}/{c.history.eligible}{" "}
                historical wins · {c.history.opponent} opponent rounds ·{" "}
                {c.evidence}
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
