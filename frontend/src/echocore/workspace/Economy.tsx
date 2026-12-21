import { Picker } from "../design-system/Picker";
import { useState } from "react";
import { timeline, type Ledger, type Participant } from "../../economy";
import { Table } from "../design-system/Data";
import { BuyStrategy } from "../workspace/Buys";
import { PurchaseOptions } from "../workspace/Purchases";
import type { Link } from "../replay/identity";

const value = (n: number | null | undefined) =>
  n?.toLocaleString("en-US") ?? "Unknown";
const items = (v?: string[] | null) =>
  v ? v.join(", ") || "None recorded" : "Unknown";

export function Economy({
  player,
  roundNumber,
  sid,
  map,
  load,
  visit,
}: {
  player?: string;
  roundNumber: number;
  sid: string;
  map: {
    mapId: string;
    name: string;
    patch: string;
    participants: Participant[];
  };
  load: () => Promise<Ledger[]>;
  visit: (link: Link) => void;
}) {
  const [rows, set] = useState<Ledger[]>(),
    [status, tell] = useState("");
  const [team, select] = useState(map.participants[0]?.teamId ?? ""),
    [pid, choose] = useState(player ?? "");
  const [round, show] = useState(0);
  const teams = new Map(map.participants.map((p) => [p.teamId, p.team]));
  const members = map.participants.filter((p) => p.teamId === team);
  const history = timeline(rows ?? [], map.participants, team, pid);
  const selected = history[round];
  const verifiedPatch =
    selected?.evidence.observedPatch === map.patch ? map.patch : "";
  const max = Math.max(
    1,
    ...history.flatMap((r) => [r.start ?? 0, r.value ?? 0, r.spent ?? 0]),
  );
  const jump = (stamp: { index: number; time: string }, label: string) => (
    <button
      onClick={() =>
        visit({
          sid,
          mapId: map.mapId,
          round: selected.round,
          index: stamp.index,
        })
      }
    >
      {label} · {stamp.time}
    </button>
  );
  return (
    <details
      onToggle={async (e) => {
        if (!e.currentTarget.open || rows || status === "Reading…") return;
        tell("Reading…");
        try {
          const ledger = await load();
          set(ledger);
          show(
            Math.max(
              0,
              ledger.findIndex((r) => r.round === roundNumber),
            ),
          );
          tell("");
        } catch {
          tell(
            "Economy unavailable. Reopen the verified series or check access.",
          );
        }
      }}
    >
      <summary>Round economy and purchasing history</summary>
      <p role="status">{status}</p>
      {selected && (
        <>
          <h3>
            {map.name} · {map.patch || "Unknown patch"} · {history.length}{" "}
            rounds
          </h3>
          <p>
            GRID Starter · observed credits at round start,
            freeze end and result. Team totals require five observations. The
            change from start to freeze end can include unexplained differences.
            Spending requires a complete transaction record.
          </p>
          <BuyStrategy
            rows={rows!}
            people={map.participants}
            patch={verifiedPatch}
            select={(n) => show(history.findIndex((r) => r.round === n))}
          />
          <div className="fields">
            <label>
              Economy team
              <Picker
                value={team}
                choose={(picked, position) => {
                  select(picked);
                  choose("");
                }}
              >
                {[...teams].map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Picker>
            </label>
            <label>
              Economy subject
              <Picker value={pid} choose={(picked, position) => choose(picked)}>
                <option value="">Team totals</option>
                {members.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.agent}
                  </option>
                ))}
              </Picker>
            </label>
            <label>
              Inspect economy round
              <Picker
                value={round}
                choose={(picked, position) => show(Number(picked))}
              >
                {history.map((r, i) => (
                  <option key={r.round} value={i}>
                    {r.round} · {r.outcome}
                  </option>
                ))}
              </Picker>
            </label>
          </div>
          <p>
            Round timeline in credits, scaled to {value(max)}. A dash means
            unknown. Select a round to inspect its inventory and sources.
          </p>
          <div
            className="economy-strip"
            role="group"
            aria-label="Credit timeline"
          >
            {history.map((r, i) => (
              <button
                key={r.round}
                aria-pressed={i === round}
                onClick={() => show(i)}
                aria-label={`Round ${r.round}, start ${value(r.start)}, loadout ${value(r.value)}, spending ${value(r.spent)}`}
              >
                <span aria-hidden="true">{r.round}</span>
                {(
                  [
                    ["Start", r.start],
                    ["Loadout", r.value],
                    ["Spent", r.spent],
                  ] as const
                ).map(([key, n]) => (
                  <span key={key} aria-hidden="true">
                    {key} {n === null ? "–" : value(n)}
                    <i style={{ width: ((n ?? 0) / max) * 100 + "%" }} />
                  </span>
                ))}
              </button>
            ))}
          </div>
          <Table
            label="Round credit ledger"
            columns={[
              "Round",
              "Start",
              "Freeze end",
              "Change",
              "Result credits",
              "Loadout at freeze end",
              "Spent",
              "Outcome",
            ]}
          >
            {history.map((r, i) => (
              <tr key={r.round}>
                <td>
                  <button aria-pressed={round === i} onClick={() => show(i)}>
                    {r.round}
                  </button>
                </td>
                {[r.start, r.freeze, r.change, r.end, r.value, r.spent].map(
                  (n, j) => (
                    <td key={j}>{value(n)}</td>
                  ),
                )}
                <td>{r.outcome}</td>
              </tr>
            ))}
          </Table>
          <h4>
            Round {selected.round} · {teams.get(team)} · observed state
          </h4>
          <Table
            label="Inventory and ability charges"
            columns={[
              "Participant",
              "Boundary",
              "Credits",
              "Loadout",
              "Armor",
              "Inventory",
              "Abilities",
              "Verified carryover",
            ]}
          >
            {selected.points.map((p) =>
              (["start", "freeze", "end"] as const).map((phase, i) => (
                <tr key={p.person.id + phase}>
                  <td>
                    {p.person.name} · {p.person.agent}
                  </td>
                  <td>{["Start", "Freeze end", "Result"][i]}</td>
                  <td>{value(p[phase]?.credits)}</td>
                  <td>{value(p[phase]?.value)}</td>
                  <td>{value(p[phase]?.armor)}</td>
                  <td>{items(p[phase]?.items)}</td>
                  <td>{items(p[phase]?.abilities)}</td>
                  <td>{phase === "start" ? items(p.retained) : "—"}</td>
                </tr>
              )),
            )}
          </Table>
          <PurchaseOptions
            key={JSON.stringify([pid, team, round])}
            members={pid ? members.filter((p) => p.id === pid) : members}
            rows={rows!}
            select={(n) => show(history.findIndex((r) => r.round === n))}
            row={selected.evidence}
            map={map.name}
            patch={verifiedPatch}
          />
          <p>
            Matching item names cannot establish retention. Purchases, sales and
            transfers need explicit events. Pickup and drop records carry no
            assumed price. List prices require agreement between the game index
            and the recorded version.
          </p>
          {!selected.moves.length ? (
            <p>
              No linked transactions or item movements observed. Spending
              remains unknown without complete coverage.
            </p>
          ) : (
            <Table
              label="Recorded item activity"
              columns={[
                "Participant",
                "Event",
                "Item",
                "Recorded price",
                "Replay",
              ]}
            >
              {selected.moves.map((m) => (
                <tr key={m.id}>
                  <td>{members.find((p) => p.id === m.player)?.name}</td>
                  <td>{m.action}</td>
                  <td>{m.item ?? "Unknown"}</td>
                  <td>{value(m.price)}</td>
                  <td>{jump(m, "Inspect")}</td>
                </tr>
              ))}
            </Table>
          )}
          <div className="record">
            {(["start", "freeze", "end"] as const).map((k, i) => {
              const stamp = selected.evidence[k],
                label = ["Start", "Freeze end", "Result"][i];
              return (
                <span key={k}>
                  {stamp
                    ? jump(stamp, label)
                    : label + " unavailable or conflicting"}
                </span>
              );
            })}
          </div>
        </>
      )}
    </details>
  );
}
