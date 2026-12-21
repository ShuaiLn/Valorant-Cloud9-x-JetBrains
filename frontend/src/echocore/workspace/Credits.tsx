import { Picker } from "../design-system/Picker";
import { useState } from "react";
import type { Ledger } from "../../economy";
import { priceVersion } from "../../prices";
import {
  budget,
  slot,
  receipts,
  initialCart,
  type Cart,
} from "../../practice-data";

export function Cash({
  value,
  set,
  history,
}: {
  value: Cart;
  set: (v: Cart) => void;
  history?: { pid: string; rows: Ledger[]; round: number };
}) {
  const b = budget(value);
  const edit = (v: Partial<Cart>) => set({ ...value, ...v });
  const stats = history
    ? receipts(history.rows, history.pid, history.round, value)
    : null;
  const options = [...b.options].sort(
    (a, b) =>
      (stats?.counts.get(b.id) ?? 0) - (stats?.counts.get(a.id) ?? 0) ||
      a.credits - b.credits ||
      a.name.localeCompare(b.name),
  );
  const [base, pin] = useState<Cart>();
  return (
    <section className="practical" aria-label="Credit comparison">
      <h3>Budget comparison · in-game credits</h3>
      <div className="fields">
        <label>
          Price patch
          <input
            disabled={!!history}
            value={value.patch}
            onChange={(e) => edit({ patch: e.target.value, chosen: [] })}
          />
        </label>
        <label>
          Agent for ability prices
          <input
            disabled={!!history}
            value={value.agent}
            onChange={(e) => edit({ agent: e.target.value, chosen: [] })}
          />
        </label>
        <label>
          Available credits
          <input
            type="number"
            min="0"
            max="9000"
            value={value.cash}
            onChange={(e) => edit({ cash: e.target.value })}
          />
        </label>
        <label>
          Previous consecutive losses
          <Picker
            value={value.losses}
            choose={(picked, position) => edit({ losses: +picked })}
          >
            <option value="0">0</option>
            <option value="1">1</option>
            <option value="2">2 or more</option>
          </Picker>
        </label>
        <label>
          <input
            type="checkbox"
            checked={value.exception}
            onChange={(e) => edit({ exception: e.target.checked })}
          />{" "}
          Survived an unplanted attack loss or a detonation on defense
        </label>
      </div>
      <p>
        Catalog {priceVersion} · one nominal unit per slot or listed charge.
        Empty slots assumed. Ability history is partial. Affordability alone
        cannot establish availability, ownership or actual spending.
      </p>
      {stats ? (
        <p>
          {stats.eligible} earlier opening balances within 500 credits for this
          player on this map, patch and regulation half.{" "}
          {stats.receipts
            ? stats.receipts +
              " identified purchase events, ranked by recorded count. Coverage may be incomplete."
            : "No matched purchase receipts. Frequency unavailable."}
        </p>
      ) : (
        <p>
          Hypothetical inputs. For historical purchase counts select an
          individual in Round Economy.
        </p>
      )}
      {!b.valid ? (
        <p role="status">
          Enter a supported patch, 0–9,000 whole credits and a consistent
          basket.
        </p>
      ) : (
        <>
          <details open>
            <summary>
              Compare purchases · {options.length} priced options
            </summary>
            <div className="options">
              {options.map((v) => {
                const checked = value.chosen.includes(v.id);
                const rest = b.picked
                  .filter((o) => slot(o.id) !== slot(v.id))
                  .map((o) => o.id);
                const next = checked ? rest : [...rest, v.id];
                return (
                  <label key={v.id}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={
                        !checked &&
                        budget({ ...value, chosen: next }).left === null
                      }
                      onChange={() => edit({ chosen: next })}
                    />
                    {v.name} · {v.credits}{" "}
                    <small>
                      {v.basis} · {v.sourcePatch}
                      {stats?.receipts
                        ? " · " + (stats.counts.get(v.id) ?? 0) + " purchases"
                        : ""}
                    </small>
                  </label>
                );
              })}
            </div>
          </details>
          <p aria-live="polite">
            Basket {b.total} ·{" "}
            {b.left === null ? "Over budget" : b.left + " left"}
            {b.next &&
              " · Next win " + b.next.win + " · Next loss " + b.next.loss}
          </p>
          <button disabled={b.left === null} onClick={() => pin(value)}>
            Pin basket
          </button>{" "}
          <button onClick={() => edit({ chosen: [] })}>Clear basket</button>
          {base && (
            <p>
              Pinned · {base.agent} {base.patch} · {base.cash} credits ·{" "}
              {budget(base)
                .picked.map((v) => v.name)
                .join(", ") || "Empty"}{" "}
              · {budget(base).left} left.{" "}
              {b.left !== null &&
                "Change in balance " +
                  (b.left - budget(base).left!) +
                  " credits."}
            </p>
          )}
        </>
      )}
      <small>
        Deterministic scenario for a continuing regulation half from patch 1.11.
        No resets, extra rewards, refunds or transfers. Win adds 3,000. Loss
        adds 1,900 / 2,400 / 2,900 by streak or 1,000 under the survival
        exception. Cap 9,000.
      </small>
    </section>
  );
}
export function LedgerBudget({
  rows,
  pid,
  round,
  patch,
  agent,
  cash,
}: {
  rows: Ledger[];
  pid: string;
  round: number;
  patch: string;
  agent: string;
  cash: number;
}) {
  const [value, set] = useState({
    ...initialCart,
    agent,
    patch,
    cash: String(cash),
  });
  return <Cash value={value} set={set} history={{ pid, rows, round }} />;
}
