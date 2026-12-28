import { boundedRequest } from "../services/envelope";
import { teamSpread, separation } from "../../device-tactics";
import { useMemo, useState, useLayoutEffect, useRef } from "react";
import type { Frame, ReplayRead } from "../replay/model";
import type { Person } from "../replay/identity";
import type { Tick } from "../replay";
import type { WindowData } from "../replay/Observations";
import { Dialog } from "../design-system/controls";
import { catalogOptions } from "../../prices";
import { invalid, compareEconomy, type Trial, type runWhatIf } from "./timing";
import "./simulation.css";
type Result = ReturnType<typeof runWhatIf>;
type Props = {
  position?: [number, number];
  allowed: () => boolean;
  reset: () => void;
  row: Frame;
  people: Person[];
  player: string;
  select: (id: string) => void;
  exit: () => void;
  patch: string;
  path: string;
  read: ReplayRead;
  binding: string;
  ticks: Tick[];
  index: number;
  offset?: number;
};
const pct = (v: number) => Number(v.toFixed(1)) + "%";
const range = (v: number[]) => v.map(pct).join(" – ");
const numeric = (s: string) => (s.trim() ? Number(s) : NaN);
type Observation = {
  name?: { value: string };
  charges?: { value: number; status: string };
  quantity?: { value: number };
};
export function Editor({
  position,
  allowed,
  reset,
  row,
  people,
  player,
  select,
  exit,
  patch,
  path,
  read,
  binding,
  ticks,
  index,
  offset,
}: Props) {
  const person = people.find((p) => p.id === player)!;
  const exact = (id: string, k: string) => {
    const v = row.lanes[id]?.[k];
    return v?.[2] === "Exact" ? v[0] : null;
  };
  const alive = exact(player, "alive"),
    money = exact(player, "money"),
    value = exact(player, "loadoutValue");
  const [detail, load] = useState<WindowData["detail"]>();
  useLayoutEffect(() => {
    const ac = new AbortController();
    read<WindowData>(path, ac.signal)
      .then((v) => {
        if (!ac.signal.aborted) load(v.detail);
      })
      .catch(() => {
        if (!ac.signal.aborted) load(null);
      });
    return () => ac.abort();
  }, [path]);
  const fields = detail?.at?.lanes.find((l) => l.id === player)?.fields;
  const records = (key: string) =>
    Object.values((fields?.[key]?.value ?? {}) as Record<string, Observation>);
  const abilities = records("abilities").filter(
    (v, _, all) =>
      v.name?.value &&
      all.filter((a) => a.name?.value === v.name?.value).length === 1,
  );
  const intervals = useMemo(() => {
    const intervals: number[] = [];
    let last: bigint | undefined;
    for (const tick of ticks.slice(0, index + 1)) {
      if (tick.break || tick.paused || tick.order === "Conflicting") {
        last = undefined;
        continue;
      }
      if (
        tick.type !== "player-used-ability" ||
        !people.some(
          (p) =>
            p.teamId &&
            p.teamId === person.teamId &&
            p.id === tick.action.actor,
        )
      )
        continue;
      const stamp = BigInt(tick.tickNs);
      if (last != null && stamp > last)
        intervals.push(Number(stamp - last) / 1e6);
      last = stamp;
    }
    return intervals.filter(Number.isSafeInteger).slice(-256);
  }, [ticks, index, people, person.teamId]);
  const [draft, set] = useState<Record<string, string>>({
    life: typeof alive === "boolean" ? (alive ? "Alive" : "Out") : "",
    balance: String(money ?? ""),
    payer: player,
    earliest: "0",
    latest: "5000",
    deadline: "3000",
    delay: "0",
    remaining: String(
      row.clockSeconds != null ? Math.floor(row.clockSeconds * 1000) : "",
    ),
    reserved: "0",
    method: "uniform",
    draws: "128",
    intervals: intervals.join(", "),
    quantity: "1",
  });
  useLayoutEffect(() => {
    cancel();
  }, [position, detail]);
  const [result, show] = useState<Result>(),
    [pending, wait] = useState(false),
    [error, fail] = useState(false),
    [settings, open] = useState(false);
  const generation = useRef(0),
    worker = useRef<Worker | null>(null);
  function cancel() {
    generation.current++;
    worker.current?.terminate();
    worker.current = null;
    show(undefined);
    wait(false);
    open(false);
    fail(false);
  }
  useLayoutEffect(
    () => () => {
      generation.current++;
      worker.current?.terminate();
    },
    [],
  );
  function update(k: string, v: string) {
    cancel();
    set((d) => ({
      ...d,
      [k]: v,
      ...(k === "ability" ? { charges: "" } : {}),
      ...(k === "payer" ? { funds: "" } : {}),
    }));
  }
  const n = (k: string) => numeric(draft[k] ?? "");
  const field = (key: string, label: string, placeholder = "") => (
    <label>
      {label}
      <input
        data-glass="control"
        type="number"
        min={0}
        placeholder={placeholder}
        value={draft[key] ?? ""}
        onChange={(e) => update(key, e.target.value)}
      />
    </label>
  );
  const choice = (key: string, label: string, options: [string, string][]) => (
    <label>
      {label}
      <select
        data-glass="control"
        value={draft[key] ?? ""}
        onChange={(e) => update(key, e.target.value)}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
  const selected = abilities.find((a) => a.name?.value === draft.ability);
  const original =
    alive !== true
      ? null
      : selected?.charges?.status === "Exact"
        ? selected.charges.value
        : null;
  const paired = draft.method === "paired";
  const trial: Trial = {
    method: paired ? "paired" : "uniform",
    earliest: n("earliest"),
    latest: n("latest"),
    delay: n("delay"),
    remaining: n("remaining"),
    deadline: n("deadline"),
    charges: draft.charges ? n("charges") : (original ?? NaN),
    reserved: n("reserved"),
    original,
    draws: n("draws"),
    seed: 1,
    connections: draft.intervals
      .split(/\r?\n/)
      .map((s) => s.split(",").map(numeric)),
    synchrony: draft.goal === "sync",
  };
  const options = patch ? catalogOptions(patch, person.agent ?? "") : [];
  const item = options.find((o) => o.id === draft.item);
  const payer =
    draft.payer === player
      ? n("balance")
      : draft.funds
        ? n("funds")
        : Number(exact(draft.payer, "money") ?? NaN);
  function slot(id: string) {
    if (id.includes("__")) return "utility";
    if (/armor|shield/.test(id)) return "armor";
    return [
      "bandit",
      "classic",
      "frenzy",
      "ghost",
      "sheriff",
      "shorty",
    ].includes(id)
      ? "secondary"
      : "primary";
  }
  const retained = records("inventory").flatMap((x) => {
    const key = options.find(
      (o) => o.name.toLowerCase() === x.name?.value?.toLowerCase(),
    )?.id;
    return key ? [JSON.stringify([player, slot(key)])] : [];
  });
  const price = item?.credits ?? n("price");
  const baseValue = typeof value === "number" ? value : n("assumedValue");
  const basket =
    draft.item &&
    (!item || slot(item.id) === draft.slot) &&
    (draft.slot === "utility" || n("quantity") === 1) &&
    people.some(
      (p) => p.teamId && p.teamId === person.teamId && p.id === draft.payer,
    )
      ? compareEconomy(
          payer,
          draft.cap ? n("cap") : payer,
          [
            {
              recipient: player,
              price,
              quantity: n("quantity"),
              slot: draft.slot,
            },
          ],
          retained,
        )
      : null;
  const members = people.filter(
    (p) => person.teamId && p.teamId === person.teamId,
  );
  const count = (edited: boolean) => {
    const states = members.map((p) =>
      edited && p.id === player && draft.life
        ? draft.life === "Alive"
        : exact(p.id, "alive"),
    );
    return states.length === 5 && states.every((s) => typeof s === "boolean")
      ? states.filter(Boolean).length
      : "Unknown";
  };
  const formation = (edited: boolean) => {
    const lanes: Frame["lanes"][string][] = members.map((p) =>
      edited && p.id === player
        ? {
            ...row.lanes[p.id],
            position: [position, 0, "Exact", index, row.precisionNs],
          }
        : row.lanes[p.id],
    );
    const active = lanes[members.findIndex((p) => p.id === player)];
    const distances = lanes
      .filter(
        (l) => l !== active && l?.alive?.[2] === "Exact" && l.alive[0] === true,
      )
      .map((l) => separation(active, l))
      .filter((v) => v != null);
    return {
      spread: teamSpread(lanes),
      nearest: distances.length ? Math.min(...distances) : null,
    };
  };
  const before = position && formation(false),
    after = position && draft.life === "Alive" ? formation(true) : undefined;
  const issue =
    !people.every((p) => p.id) ||
    new Set(people.map((p) => p.id)).size !== people.length
      ? "The historical roster has ambiguous identities."
      : draft.assumedValue &&
          (!Number.isSafeInteger(baseValue) || baseValue < 0)
        ? "Check equipment value."
        : draft.life !== "Alive"
          ? "Choose a living participant for timing."
          : row.objectiveConflict ||
              ["Defused", "Detonated"].includes(
                row.lastSpikeEvent?.action ?? "",
              )
            ? "The objective cannot support this run."
            : draft.balance &&
                (!Number.isSafeInteger(n("balance")) || n("balance") < 0)
              ? "Check credits."
              : draft.item && !basket
                ? "Check payer, slot, price, quantity and budget."
                : invalid(trial);
  async function run() {
    if (issue || pending || !allowed() || detail === undefined) return;
    cancel();
    wait(true);
    const token = generation.current;
    const input = {
      ...trial,
      seed: crypto.getRandomValues(new Uint32Array(1))[0] || 1,
    };
    const reject = () => {
      if (generation.current === token) {
        cancel();
        fail(true);
      }
    };
    try {
      const bytes = new TextEncoder().encode(
        JSON.stringify([binding, player, draft, position, input, token]),
      );
      const id = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      ).join("-");
      if (token !== generation.current) return;
      if (!allowed()) {
        reject();
        return;
      }
      const w = new Worker(new URL("./timing-worker.ts", import.meta.url), {
        type: "module",
      });
      worker.current = w;
      w.onerror = reject;
      w.onmessage = ({ data }) => {
        if (token !== generation.current) return;
        if (!allowed()) {
          reject();
          return;
        }
        if (
          !data ||
          data.binding !== id ||
          data.seed !== input.seed ||
          !data.result ||
          data.result.method !== input.method ||
          data.result.draws !== (paired ? input.draws : null)
        ) {
          reject();
          return;
        }
        const reported = data.result;
        const validPercent = (v: number) =>
          Number.isFinite(v) && v >= 0 && v <= 100;
        const compatible =
          input.original != null && input.original > input.reserved;
        if (
          !validPercent(reported.editedPct) ||
          (compatible
            ? !validPercent(reported.baselinePct) ||
              reported.changePp !== reported.editedPct - reported.baselinePct
            : reported.baselinePct !== null || reported.changePp !== null)
        ) {
          reject();
          return;
        }
        w.terminate();
        worker.current = null;
        wait(false);
        const valid = (pair: unknown) =>
          Array.isArray(pair) &&
          pair.length === 2 &&
          pair.every(Number.isFinite) &&
          pair[0] >= 0 &&
          pair[0] <= pair[1] &&
          pair[1] <= 100;
        const { intervalPct, baselineIntervalPct } = data.result;
        show({
          ...data.result,
          intervalPct: paired && valid(intervalPct) ? intervalPct : null,
          baselineIntervalPct:
            paired &&
            data.result.baselinePct != null &&
            valid(baselineIntervalPct)
              ? baselineIntervalPct
              : null,
        });
      };
      w.postMessage(boundedRequest({ binding: id, input }));
    } catch {
      reject();
    }
  }
  return (
    <aside className="ec-experiment" aria-label="What-If">
      <details open>
        <summary>Modified Scenario</summary>
        <label>
          Participant
          <select value={player} onChange={(e) => select(e.target.value)}>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name || p.agent}
              </option>
            ))}
          </select>
        </label>
        <p>Historical → hypothetical</p>
        {detail === undefined ? (
          <small role="status">Checking field clocks…</small>
        ) : (
          !detail && (
            <small>
              Detailed inventory unavailable. Manual values remain hypothetical.
            </small>
          )
        )}
        <div className="ec-inputs">
          {choice(
            "life",
            "Life · " + (alive == null ? "Unknown" : alive ? "Alive" : "Out"),
            [
              ["", "Unknown"],
              ["Alive", "Alive"],
              ["Out", "Out"],
            ],
          )}
          {field("balance", "Credits · " + (money ?? "Unknown"))}
        </div>
        <p>
          Equipment value · {String(value ?? "Unknown")} ·{" "}
          {records("inventory")
            .map((v) => v.name?.value)
            .filter(Boolean)
            .join(", ") || "Inventory incomplete"}
        </p>
        {value == null && field("assumedValue", "Assumed equipment value")}
        {choice("item", "Hypothetical addition", [
          ["", "No addition"],
          ["manual", "Manual item"],
          ...options.map(
            (o) => [o.id, o.name + " · " + o.credits] as [string, string],
          ),
        ])}
        {draft.item && (
          <>
            {choice("slot", "Assumed free slot", [
              ["", "Select slot"],
              ["primary", "Primary"],
              ["secondary", "Secondary"],
              ["armor", "Armor"],
              ["utility", "Utility"],
            ])}
            {choice(
              "payer",
              "Payer",
              members.map((p) => [p.id, p.name ?? "Participant"]),
            )}
            <div className="ec-inputs">
              {draft.payer !== player &&
                field(
                  "funds",
                  "Payer credits",
                  String(exact(draft.payer, "money") ?? "Unknown"),
                )}
              {!item && field("price", "Assumed price")}
              {field("quantity", "Quantity")}
              {field("cap", "Budget cap", "Payer balance")}
            </div>
          </>
        )}
      </details>
      <details open>
        <summary>Scenario Comparison</summary>
        <p>
          Team alive · {count(false)} → {count(true)}
        </p>
        {offset != null && (
          <p>Hypothetical displacement · {offset.toFixed(1)} source units</p>
        )}
        {before && after && (
          <>
            {before.nearest != null && after.nearest != null && (
              <p>
                Nearest observed teammate · {before.nearest.toFixed(1)} →{" "}
                {after.nearest.toFixed(1)} XY units
              </p>
            )}
            {before.spread != null && after.spread != null && (
              <p>
                Mean team separation · {before.spread.toFixed(1)} →{" "}
                {after.spread.toFixed(1)} XY units
              </p>
            )}
            <small>Ground plane only. No path or visibility inference.</small>
          </>
        )}
        <h4>Economy Simulation</h4>
        <p>
          Credits · {String(money ?? "Unknown")} →{" "}
          {basket && draft.payer === player
            ? basket.remaining
            : draft.balance || "Unknown"}
        </p>
        {draft.item && !basket && (
          <p role="alert">
            Check the payer, budget and available slot. A weapon or armor
            occupies one slot.
          </p>
        )}
        {basket && (
          <p>
            Within budget · {basket.cost} credits · Payer retains{" "}
            {basket.remaining}.{" "}
            {Number.isSafeInteger(baseValue + basket.cost) &&
              baseValue >= 0 &&
              "Additive equipment estimate " +
                (baseValue + basket.cost) +
                " credits."}{" "}
            {item?.basis ?? "Manual price"}.
          </p>
        )}
        <small>
          Hypothetical only. Legal purchases require verified phase, slots,
          retained gear and patch rules.
        </small>
      </details>
      <details open>
        <summary>Utility Coordination</summary>
        {result ? (
          <>
            <p>Readiness Rate</p>
            {result.baselinePct != null && (
              <p>Original · {pct(result.baselinePct)}</p>
            )}
            <strong>Edited · {pct(result.editedPct)}</strong>
            {result.changePp != null && (
              <p>
                Change · {result.changePp > 0 ? "+" : ""}
                {Number(result.changePp.toFixed(1))} pp
              </p>
            )}
          </>
        ) : (
          <p>Set a timing window and available charges below.</p>
        )}
        <small>
          Conditional timing only.{" "}
          {original == null && "Original charges unknown. No paired change."}
        </small>
      </details>
      {result && (
        <details>
          <summary>Sensitivity Analysis</summary>
          <table>
            <thead>
              <tr>
                <th>Deadline</th>
                <th>Delay</th>
                <th>Ready</th>
              </tr>
            </thead>
            <tbody>
              {result.grid.map((g) => (
                <tr key={g.deadline + "-" + g.delay}>
                  <td>{g.deadline} ms</td>
                  <td>{g.delay} ms</td>
                  <td>{pct(g.pct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
      <details>
        <summary>AI Interpretation</summary>
        <p>
          Local explanation ·{" "}
          {result
            ? "Under these assumptions the edited timing meets the cue at " +
              pct(result.editedPct) +
              " readiness."
            : "Timing depends on the cue and unreserved utility."}
        </p>
        <small>
          Evidence · Event {index + 1}, {person.name}. No combat or outcome
          model. External generation disabled.
        </small>
      </details>
      <details open>
        <summary>Timing Simulator</summary>
        <p>Hypothetical inputs · milliseconds</p>
        <small>
          Recorded clock ·{" "}
          {row.clockSeconds == null ? "Unknown" : row.clockSeconds + " s"} ·{" "}
          {row.lastSpikeEvent?.action ?? "Objective state unknown"}
        </small>
        {choice("ability", "Utility", [
          ["", "Manual utility"],
          ...abilities.map(
            (a) => [a.name!.value, a.name!.value] as [string, string],
          ),
        ])}
        <div className="ec-inputs">
          {field(
            "charges",
            "Charges · " + (original ?? "Unknown"),
            String(original ?? "Required"),
          )}
          {field("reserved", "Reserved")}
          {field("remaining", "Time left")}
          {field("deadline", "Deadline")}
          {field("earliest", "Earliest")}
          {field("latest", "Latest")}
          {field("delay", "Delay")}
        </div>
        {choice("method", "Calculation", [
          ["uniform", "Uniform timing"],
          ["paired", "Paired sampling"],
        ])}
        {paired && (
          <>
            {field("draws", "Draws (1–256)")}
            {choice("goal", "Objective", [
              ["", "Ready by cue"],
              ["sync", "Within 1 s and ready"],
            ])}
            <label>
              Connection intervals · comma separated, one connection per line
              <textarea
                maxLength={5000}
                value={draft.intervals}
                onChange={(e) => update("intervals", e.target.value)}
              />
            </label>
            <small>
              {intervals.length} earlier team cast gaps at this anchor. Treat
              supplied intervals as assumptions. Delay applies to the first
              connection.
            </small>
          </>
        )}
        {issue && <p role="status">{issue}</p>}
        {error && (
          <p role="alert">Calculation interrupted. Check inputs and retry.</p>
        )}
        {pending ? (
          <p role="status">
            Calculating… <button onClick={cancel}>Cancel</button>
          </p>
        ) : (
          <button
            data-glass="control"
            disabled={!!issue || detail === undefined}
            onClick={run}
          >
            Run analysis
          </button>
        )}
        <button id="ec-run-details" onClick={() => open(true)}>
          Settings → Simulation Details
        </button>
      </details>
      <footer className="ec-line">
        <button onClick={reset}>Reset Changes</button>
        <button id="exit-what-if" onClick={exit}>
          Exit What-If
        </button>
      </footer>
      {settings && (
        <Dialog title="Settings → Simulation Details" close={() => open(false)}>
          <h3>Calculation Method</h3>
          <p>
            {paired
              ? "Independent sampling with replacement per connection, using the same draws across scenarios and grid points."
              : "Uniform timing uses the fraction of the arrival window before the deadline. A fixed time uses an inclusive threshold."}
          </p>
          {result?.draws && (
            <>
              <p>Simulations · {result.draws}</p>
              {result.intervalPct && (
                <p>
                  Edited readiness · 95% Wilson interval{" "}
                  {range(result.intervalPct)}
                </p>
              )}
              {result.baselineIntervalPct && (
                <p>
                  Baseline readiness · 95% Wilson interval{" "}
                  {range(result.baselineIntervalPct)}
                </p>
              )}
              <small>
                Sampling error only, conditional on the supplied intervals.
              </small>
            </>
          )}
          <h3>Assumptions</h3>
          <p>
            {paired && trial.connections.map((c) => c.length).join(" / ")}{" "}
            {paired
              ? "intervals per connection. The first connection receives the delay."
              : ""}{" "}
            Time left · {draft.remaining || "unknown"} ms.{" "}
            {draft.charges && "Edited charges supplied manually."}
          </p>
          <p>
            Hypothetical window {draft.earliest}–{draft.latest} ms · Deadline{" "}
            {draft.deadline} ms · Delay {draft.delay} ms ·{" "}
            {draft.charges || (original ?? "Unknown")} charges, {draft.reserved}{" "}
            reserved.{" "}
            {paired && trial.synchrony && "Synchrony within 1,000 ms."}
          </p>
          {!result && (
            <p>Return to Timing Simulator to adjust inputs or run analysis.</p>
          )}
        </Dialog>
      )}
    </aside>
  );
}
