import { useState } from "react";
import { lifeLabel, separation, teamSpread } from "../../device-tactics";
import {
  Face,
  victimSeparation,
  type Evidence,
  type People,
  type Portraits,
} from "./Inspection";
import { type Frame, type ReplayRead, value } from "./model";
import { Detail } from "./Detail";
import { label, type Tick } from "./index";
export function contributions(player: string, evidence: Evidence) {
  const d = evidence.data;
  const sample = evidence.sample;
  const parts: { title: string; index: number }[] = [];
  if (!d || !sample || !player || evidence.failed) return parts;
  if (player === d.actor)
    parts.push({ title: "Recorded elimination", index: sample.index });
  if (player === d.target) {
    parts.push({ title: "Victim", index: sample.index });
    if (
      sample.before &&
      d.previousMs != null &&
      d.own != null &&
      d.opposing != null
    )
      parts.push({
        title: "Before · " + d.own + " vs " + d.opposing + " alive",
        index: sample.before.index,
      });
  }
  if (player === d.converted?.actor)
    parts.push({
      title: "Trade response · +" + d.converted.offsetMs + " ms",
      index: d.converted.index,
    });
  for (const a of d.damage)
    if (a.actor === player)
      parts.push({
        title:
          "Damage · " + (a.amount ?? "Unknown") + " · " + a.offsetMs + " ms",
        index: a.index,
      });
  for (const a of d.attempts)
    if (a.actor === player)
      parts.push({
        title:
          "Response damage · " +
          (a.amount ?? "Unknown") +
          " · +" +
          a.offsetMs +
          " ms",
        index: a.index,
      });
  for (const a of d.prior)
    if (a.actor === player && a.label === "Cast")
      parts.push({
        title:
          (evidence.ticks?.[a.index]?.action.ability ?? "Ability") +
          " cast · " +
          a.offsetMs +
          " ms · effect unknown",
        index: a.index,
      });
  const distance = victimSeparation(sample.before, d.target, player);
  if (sample.before && distance != null)
    parts.push({
      title:
        "XY to victim · " +
        distance.toFixed(1) +
        " source units · " +
        sample.before.offsetMs +
        " ms",
      index: sample.before.index,
    });
  return parts;
}
export function Lanes({
  people,
  row,
  icons,
  player,
  select,
  ticks,
  index,
  read,
  path,
  playing,
  evidence,
  jump,
}: {
  people: People;
  row: Frame;
  icons: Portraits;
  player: string;
  select: (id: string) => void;
  ticks: Tick[];
  index: number;
  read: ReplayRead;
  path: string;
  playing: boolean;
  evidence: Evidence;
  jump: (index: number) => void;
}) {
  const [tip, hint] = useState("");
  const groups = [...new Set(people.map((p) => p.teamId || p.team))];
  const lane = row.lanes[player] ?? {};
  const person = people.find((p) => p.id === player);
  const [detail, expand] = useState(false);
  const recent: Tick[] = [];
  if (player)
    for (let i = index; i >= 0 && recent.length < 4; i--) {
      const t = ticks[i];
      if (t.action.actor === player || t.action.target === player)
        recent.unshift(t);
      if (t.break || t.paused || t.order === "Conflicting") break;
    }
  const parts = contributions(player, evidence);
  return (
    <section
      className="ec-lanes"
      aria-label="Replay participants"
      data-index={index}
    >
      {person && (
        <div className="ec-branch" key={player}>
          <div className="ec-line">
            <Face person={person} icons={icons} />
            <strong>{person.name}</strong>
            <button onClick={() => select("")}>Close field detail</button>
          </div>
          {parts.map(({ title, index: i }) => (
            <details className="ec-stem" key={i + ":" + title}>
              <summary>{title}</summary>
              <button onClick={() => jump(i)}>
                Show observation · {ticks[i].time}
              </button>
              {i !== evidence.sample?.index && (
                <button
                  onClick={() => evidence.sample && jump(evidence.sample.index)}
                >
                  Death · {evidence.sample?.at.event.time}
                </button>
              )}
            </details>
          ))}
          <p>
            {person.agent} · {value(lane.alive)} ·{" "}
            {lifeLabel(row.lifeSupport?.[player]?.[0] ?? 0)}
          </p>
          <p>
            Health {value(lane.currentHealth)} · Armor{" "}
            {value(lane.currentArmor)} · Credits {value(lane.money)} · Loadout{" "}
            {value(lane.loadoutValue)} · Operator {value(lane.possession)}
          </p>
          <p>
            XY {value(lane.position)} · Orientation {value(lane.orientation)}
          </p>
          {recent.map((t) => (
            <button key={t.index} onClick={() => jump(t.index)}>
              #{t.index + 1} · {label(t)} · {t.time}
            </button>
          ))}
          <details open={detail} onToggle={(e) => expand(e.currentTarget.open)}>
            <summary>Equipment, abilities and field clocks</summary>
            {detail && !playing && (
              <Detail key={path} path={path} read={read} />
            )}
          </details>
        </div>
      )}
      {groups.map((team, i) => {
        const members = people.filter((p) => (p.teamId || p.team) === team);
        const side = members
          .map((p) => row.lanes[p.id]?.side)
          .find((x) => x?.[2] === "Exact");
        const spread =
          !row.paused && row.order !== "Conflicting"
            ? teamSpread(members.map((p) => row.lanes[p.id]))
            : null;
        return (
          <div key={i}>
            <div className="ec-line">
              <strong
                style={{ color: i ? "var(--ec-team-b)" : "var(--ec-team-a)" }}
              >
                {members[0].team || "Team unknown"}
              </strong>
              <small>{side ? value(side) : "Side unknown"}</small>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Player</th>
                  <th>HP</th>
                  <th>Armor</th>
                  <th>Loadout</th>
                </tr>
              </thead>
              <tbody>
                {members.map((p) => {
                  const l = row.lanes[p.id] ?? {};
                  const selectTip = () => hint(p.id);
                  return (
                    <tr
                      key={p.id}
                      className={l.alive?.[0] === false ? "ec-out" : ""}
                    >
                      <td>
                        <button
                          data-participant={p.id}
                          aria-pressed={player === p.id}
                          onPointerEnter={selectTip}
                          onFocus={selectTip}
                          onBlur={() => hint("")}
                          onPointerLeave={() => hint("")}
                          onClick={() => select(player === p.id ? "" : p.id)}
                          aria-describedby={
                            tip === p.id ? "moment-tip" : undefined
                          }
                        >
                          <Face person={p} icons={icons} />
                          <span>
                            {p.name}
                            <small>
                              {l.alive ? value(l.alive) : "Unknown"}
                            </small>
                          </span>
                        </button>
                        {tip === p.id && (
                          <span role="tooltip" id="moment-tip">
                            {p.agent} · {value(l.side)} · XY {value(l.position)}{" "}
                            · {lifeLabel(row.lifeSupport?.[p.id]?.[0] ?? 0)} ·{" "}
                            {row.time}
                            {person && (
                              <>
                                {" "}
                                · Separation{" "}
                                {row.paused || row.order === "Conflicting"
                                  ? "unknown"
                                  : (separation(lane, l)?.toFixed(1) ??
                                    "unknown")}{" "}
                                source units
                              </>
                            )}
                          </span>
                        )}
                      </td>
                      {[
                        l.currentHealth,
                        l.currentArmor,
                        l.loadoutValue ?? l.possession,
                      ].map((v, j) => (
                        <td key={j} title={value(v)}>
                          {v ? value(v) : <span aria-label="Unknown">—</span>}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {spread != null && (
              <small>
                Five-player XY spread · {spread.toFixed(1)} source units
              </small>
            )}
          </div>
        );
      })}
      <details>
        <summary>Event details · {label(row)}</summary>
        <p>
          {row.time} · precision {row.precisionNs} ns · {row.order} order ·
          session {row.session} · {row.sequence}.{row.ordinal} · {row.eventId}
        </p>
        <p>
          Feed clock {row.clockSeconds ?? "unknown"} · elapsed from freeze end{" "}
          {row.elapsedMs ?? "unknown"} ms
        </p>
        {Object.entries(row.action).map(([k, v]) => (
          <p key={k}>
            {k} · {people.find((p) => p.id === v)?.name ?? v}
          </p>
        ))}
        {row.lastSpikeEvent && (
          <p>
            {row.lastSpikeEvent.action} · {row.lastSpikeEvent.time} ·{" "}
            {people.find((p) => p.id === row.lastSpikeEvent?.actor)?.name ??
              "Unknown actor"}{" "}
            · {row.lastSpikeEvent.eventId}
          </p>
        )}
      </details>
    </section>
  );
}
