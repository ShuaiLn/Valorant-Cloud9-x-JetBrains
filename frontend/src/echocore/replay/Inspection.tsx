import { atTime } from "../spatial/Interval";
import { separation } from "../../device-tactics";
import { useEffect, useState } from "react";
import { Patterns, type Case, type Link } from "../replay/Deaths";
import {
  type ReplayRead,
  type Page,
  type MomentData,
  type Focused,
  type Frame,
  value,
} from "./model";
import { AgentIcon } from "../replay/Board";
import { norm } from "../../device-scope";
import type { Position } from "../state/replay";
export type People = Page["participants"];
export type Portraits = Record<string, string> | undefined;
export function Face({
  person,
  icons,
}: {
  person?: People[number];
  icons: Portraits;
}) {
  const name = person?.agent || person?.name || "?";
  return (
    <svg aria-hidden="true" className="ec-face" viewBox="-18 -18 36 36">
      <AgentIcon name={name} url={icons?.[norm(person?.agent || "")]} />
    </svg>
  );
}
export function useCase(
  anchor: Focused | undefined,
  query: string,
  read: ReplayRead,
  ticks?: import("./index").Tick[],
) {
  const [seconds, set] = useState(10);
  const [record, save] = useState<Case>();
  const [sample, show] = useState<MomentData>();
  const [failed, fail] = useState("");
  useEffect(() => {
    save(undefined);
    fail("");
    if (!anchor || !ticks) return;
    const ac = new AbortController();
    read<Case>(
      "/deaths/" + encodeURIComponent(anchor.eventId) + "/analysis?" + query,
      ac.signal,
    )
      .then((data) => {
        if (
          data.eventId !== anchor.eventId ||
          ticks[anchor.index]?.eventId !== anchor.eventId ||
          (data.actor ?? null) !== (ticks[anchor.index].action.actor ?? null) ||
          (data.target ?? null) !==
            (ticks[anchor.index].action.target ?? null) ||
          [
            ...data.damage,
            ...data.prior,
            ...data.attempts,
            ...(data.converted ? [data.converted] : []),
          ].some((x) => ticks[x.index]?.eventId !== x.eventId)
        )
          throw Error();
        if (!ac.signal.aborted) save(data);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(anchor.eventId);
      });
    return () => ac.abort();
  }, [anchor?.eventId, query, ticks]);
  useEffect(() => {
    show(undefined);
    if (!anchor || !ticks) return;
    const ac = new AbortController();
    read<MomentData>(
      "/kills/" +
        encodeURIComponent(anchor.eventId) +
        "/snapshot?" +
        query +
        "&seconds=" +
        seconds,
      ac.signal,
    )
      .then((data) => {
        if (
          data.eventId !== anchor.eventId ||
          data.at.event.eventId !== anchor.eventId ||
          data.index !== anchor.index ||
          [data.at, data.before, data.after].some(
            (x) =>
              x &&
              (ticks[x.index]?.eventId !== x.event.eventId ||
                ticks[x.index]?.tickNs !== x.event.tickNs),
          )
        )
          throw Error();
        if (!ac.signal.aborted) show(data);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(anchor.eventId);
      });
    return () => ac.abort();
  }, [anchor?.eventId, query, ticks, seconds]);
  return {
    seconds,
    ticks,
    set,
    data: record?.eventId === anchor?.eventId ? record : undefined,
    sample: sample?.eventId === anchor?.eventId ? sample : undefined,
    failed: failed === anchor?.eventId,
  };
}
export type Evidence = ReturnType<typeof useCase>;
// Only compare simultaneous, living observations before the death. XY has no floor or line of sight.
export function victimSeparation(
  before: MomentData["before"],
  victim: string,
  player: string,
) {
  if (
    !before ||
    before.offsetMs >= 0 ||
    victim === player ||
    before.event.paused ||
    before.event.order === "Conflicting"
  )
    return null;
  const { lanes } = before.event;
  const live = (id: string) =>
    lanes[id]?.alive?.[2] === "Exact" && lanes[id].alive?.[0] === true;
  return live(victim) && live(player)
    ? separation(lanes[victim], lanes[player])
    : null;
}
function counts(e: Frame, people: People) {
  const teams = [...new Set(people.map((p) => p.teamId))];
  const exact = people.every(
    (p) =>
      e.lanes[p.id]?.alive?.[2] === "Exact" &&
      typeof e.lanes[p.id].alive![0] === "boolean",
  );
  if (
    !exact ||
    people.length !== 10 ||
    teams.length !== 2 ||
    !teams.every((t) => t && people.filter((p) => p.teamId === t).length === 5)
  )
    return "Alive counts unavailable";
  const [a, b] = teams.map(
    (t) =>
      people.filter((p) => p.teamId === t && e.lanes[p.id].alive![0]).length,
  );
  return (
    teams
      .map((t, i) => people.find((p) => p.teamId === t)?.team + " " + [a, b][i])
      .join(" · ") + (a === b ? " · Even" : " · Difference " + Math.abs(a - b))
  );
}
export function Facts({
  evidence,
  people,
  icons,
}: {
  evidence: Evidence;
  people: People;
  icons: Portraits;
}) {
  const { data: d, sample: s, failed } = evidence;
  if (failed) return <p role="alert">Some kill evidence is unavailable.</p>;
  if (!s || !d) return <p role="status">Reading kill moment…</p>;
  const person = (id: string) => people.find((p) => p.id === id);
  const team = person(d.target)?.teamId;
  const spacing = team
    ? people
        .flatMap((p) => {
          if (p.teamId !== team) return [];
          const distance = victimSeparation(s.before, d.target, p.id);
          return distance == null ? [] : [{ person: p, distance }];
        })
        .sort((a, b) => a.distance - b.distance)
    : [];
  return (
    <section aria-label="Kill comparison">
      <small>
        {atTime(evidence.ticks, s.index)} ·{" "}
        {s.at.event.type.replaceAll("-", " ")}
      </small>
      {[
        [d.actor, "Killer"],
        [d.target, "Victim"],
      ].map(([id, role]) => (
        <div className="ec-person" key={role}>
          <Face person={person(id)} icons={icons} />
          <strong>{person(id)?.name ?? "Unknown"}</strong>
          <span>{role}</span>
          <span>{person(id)?.agent || "Agent unknown"}</span>
        </div>
      ))}
      <p>
        Weapon · {s.at.event.action.item ?? "Unverified"} · Assists · No
        verified link
      </p>
      {d.damage.length > 0 ? (
        <>
          <strong>
            Recorded damage to {person(d.target)?.name ?? "Unknown"} before
            elimination
          </strong>
          {d.damage.map((a) => (
            <div key={a.eventId}>
              {person(a.actor)?.name ?? "Unknown"} ·{" "}
              {a.amount ?? "Unknown amount"} ·{" "}
              {a.source ?? "Source unavailable"} · {a.offsetMs} ms
            </div>
          ))}
        </>
      ) : (
        <p>Damage unavailable</p>
      )}
      <div className="ec-change">
        {(["before", "at", "after"] as const).map((key) => {
          const tick = s[key];
          return (
            <div key={key}>
              <strong>
                {{ before: "Before", at: "Elimination", after: "After" }[key]}
              </strong>
              {tick ? (
                <>
                  <small>{tick.offsetMs} ms</small>
                  {[d.actor, d.target].map((id, i) => {
                    const l = tick.event.lanes[id] ?? {};
                    return (
                      <p key={i}>
                        {person(id)?.name ?? "Unknown"} · {value(l.alive)}
                        <br />
                        HP {value(l.currentHealth)} · Armor{" "}
                        {value(l.currentArmor)}
                        <br />
                        Loadout {value(l.loadoutValue ?? l.possession)}
                      </p>
                    );
                  })}
                  {counts(tick.event, people)}
                </>
              ) : (
                <p>Unavailable</p>
              )}
            </div>
          );
        })}
      </div>
      <h3>Death Analysis</h3>
      <p>
        {d.own != null && d.opposing != null && (
          <>
            Before the death, the victim’s team had {d.own} alive against{" "}
            {d.opposing} ({d.previousMs} ms).{" "}
          </>
        )}
        {d.trade === "Unknown" ? "Incomplete follow-up." : d.trade}
        {d.converted && (
          <>
            {" "}
            · {person(d.converted.actor)?.name ?? "Unknown"} responded after{" "}
            {d.converted.offsetMs} ms.
          </>
        )}
      </p>
      {spacing.length > 0 && (
        <details>
          <summary>Teammate positions · {s.before?.offsetMs} ms</summary>
          {spacing.map(({ person, distance }) => (
            <p key={person.id}>
              {person.name} · XY separation from victim {distance.toFixed(1)}{" "}
              source units
            </p>
          ))}
          <small>
            Floor, sight lines and ability to respond are unverified.
          </small>
        </details>
      )}
      {d.prior
        .filter((x) => x.label === "Cast")
        .map((x) => (
          <p key={x.eventId}>
            {evidence.ticks?.[x.index]?.action.ability ?? "Ability"} cast by{" "}
            {person(x.actor)?.name ?? "Unknown"} · {x.offsetMs} ms. Effect
            unverified.
          </p>
        ))}
    </section>
  );
}
export function Trade({
  evidence,
  people,
  icons,
  query,
  read,
  resume,
  visit,
  jump,
  index,
  close,
}: {
  evidence: Evidence;
  people: People;
  icons: Portraits;
  query: string;
  read: ReplayRead;
  resume?: Position["patterns"];
  visit?: (link: Link, p: NonNullable<Position["patterns"]>) => void;
  jump: (n: number) => void;
  index: number;
  close: () => void;
}) {
  const { data: d, sample: s, set, seconds, failed } = evidence;
  const name = (id: string) =>
    people.find((p) => p.id === id)?.name || "Unknown";
  return (
    <section aria-label="Death evidence" className="ec-trade">
      <div className="ec-line">
        <strong>
          {d?.trade === "Not opposing" ? "Death Analysis" : "Trade Analysis"}
        </strong>
        <button onClick={close}>Close details</button>
      </div>
      {failed ? (
        <p>Follow-up unavailable.</p>
      ) : d && s ? (
        <>
          <div role="region" aria-label="Kill evidence">
            <p>
              {name(d.actor)} → {name(d.target)} ·{" "}
              {atTime(evidence.ticks, s.index)} · <strong>{d.trade}</strong>{" "}
              {!d.followUp && " · Incomplete or ambiguous window."}
            </p>
          </div>
          {d.converted && (
            <button onClick={() => jump(d.converted!.index)}>
              View response · {name(d.converted.actor)} → {name(d.actor)} · +
              {d.converted.offsetMs} ms
            </button>
          )}
          {index !== s.index && (
            <button onClick={() => jump(s.index)}>Return to death</button>
          )}
          {d.attempts.map((a) => (
            <button key={a.eventId} onClick={() => jump(a.index)}>
              Damage · {name(a.actor)} · +{a.offsetMs} ms
            </button>
          ))}
          <details>
            <summary>Participants and changes</summary>
            <Facts {...{ evidence, people, icons }} />
          </details>
          <details>
            <summary>Observation window · ±{seconds} s</summary>
            <p>
              {s.lowerMs} to {s.upperMs} ms. A missing response does not
              establish a missed opportunity. Positioning and visibility need
              calibrated evidence.
            </p>
            <button disabled={seconds <= 5} onClick={() => set(seconds - 5)}>
              Narrow by 5 s
            </button>
            <button disabled={seconds >= 3600} onClick={() => set(seconds + 5)}>
              Extend by 5 s
            </button>
            <button onClick={() => jump(s.low)}>Window start</button>
            {[s.before, s.at, s.after].map((x, i) => (
              <button disabled={!x} key={i} onClick={() => x && jump(x.index)}>
                {["Before kill", "Kill event", "After kill"][i]} ·{" "}
                {x ? x.offsetMs + " ms" : "Unavailable"}
              </button>
            ))}
            <button onClick={() => jump(s.high)}>Window end</button>
            {d.prior.map((a) => (
              <button key={a.eventId} onClick={() => jump(a.index)}>
                {a.label} · {name(a.actor)} · {a.offsetMs} ms
              </button>
            ))}
            {d.movement.map((a) => (
              <button key={a.index} onClick={() => jump(a.index)}>
                Recorded position · {a.offsetMs} ms
              </button>
            ))}
          </details>
          <Patterns
            key={d.eventId}
            data={d}
            {...{ people, query, read, visit, resume }}
          />
        </>
      ) : (
        <p role="status">Reading death evidence…</p>
      )}
    </section>
  );
}
