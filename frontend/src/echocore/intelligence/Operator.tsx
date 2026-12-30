import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Advanced } from "./AdvancedPanels";
import type { Module } from "./advanced";
import { Switch } from "../design-system/controls";
import type { Analysis, Moment } from "./model";
import {
  directOp,
  type Stamp,
  type RecordLine,
  type WeaponEvent,
} from "./weapons";

export type OperatorView = {
  game: string;
  restricted?: boolean;
  comparison?: string;
  panels?: Module[];
  more?: boolean;
  inspect?: string;
  sizes?: Partial<Record<Module, number>>;
  returnTo?: { id: string; top: number };
  round?: number;
  expanded?: boolean;
  scroll?: number;
  event?: string;
};
const modes = ["Full Map", "Operator Rounds"] as const;

const dash = "—";
const show = (n?: number | null) => n ?? dash;
const yes = (v?: boolean | null) => (v == null ? dash : v ? "Yes" : "No");
export const sideName = (side: string) =>
  /^attack(er)?$/i.test(side)
    ? "Attack"
    : /^defen(se|der)$/i.test(side)
      ? "Defense"
      : "Unknown";
const clock = (e: Stamp) =>
  e.seconds == null
    ? "Time unknown"
    : (e.seconds < 0 ? "−" : "+") + Math.abs(e.seconds).toFixed(3) + " s";
type Row = Analysis["rounds"][number];
const line = (r: Row, id: string) => r.records?.find((v) => v.id === id);
const fields = [
  "kills",
  "deaths",
  "assists",
  "op",
  "first",
  "damage",
  "held",
  "other",
] as const;
export function totals(rows: Row[], id: string) {
  return fields.map((field) => {
    const values = rows
      .map((r) => line(r, id)?.[field])
      .filter((v) => v != null);
    const observed = values.reduce<number>((n, v) => n + Number(v), 0);
    return {
      known: values.length,
      observed,
      value: rows.length && values.length === rows.length ? observed : null,
    };
  });
}
export function operatorProfile(
  a: Analysis,
  player?: string,
  side?: string,
  view?: Partial<OperatorView>,
) {
  const players = a.roster
    .filter((p) => p.id && p.name && !/^(unknown|unverified)$/i.test(p.name))
    .map((p, i) => ({
      ...p,
      order: i,
      count: a.rounds.filter((r) => line(r, p.id)?.held).length,
    }));
  const person =
    players.find((p) => p.id === player) ??
    players
      .slice()
      .sort(
        (a, b) =>
          b.count - a.count || a.order - b.order || a.id.localeCompare(b.id),
      )[0];
  const rows = a.rounds.filter((r) => !side || side === r.side);
  const holders = rows.filter((r) => line(r, person?.id)?.held);
  const current =
    rows.find((r) => r.round === view?.round) ?? holders[0] ?? rows[0];
  const included = view?.restricted ? holders : rows;
  const groups: { label: string; rows: Row[] }[] = [];
  for (const row of rows) {
    const label = row.round > 24 ? "Overtime" : sideName(row.side);
    if (groups.at(-1)?.label !== label) groups.push({ label, rows: [] });
    groups.at(-1)!.rows.push(row);
  }
  return { players, person, rows, holders, current, included, groups };
}
function Kda({ line: v }: { line?: RecordLine }) {
  return <>{[v?.kills, v?.deaths, v?.assists].map(show).join(" / ")}</>;
}
function eventLabel(e: WeaponEvent) {
  return [
    e.kind === "Held" ? "First observed holding" : e.kind,
    e.person,
    e.weapon ?? (["Kill", "Death"].includes(e.kind) ? "Weapon unknown" : ""),
    e.kind === "Damage"
      ? show(e.amount) + " damage"
      : e.amount != null
        ? e.amount + " credits"
        : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Operator({
  a,
  game,
  player,
  side,
  saved,
  remember,
  pick,
  score,
  opponent,
  portrait,
  retry,
  jump,
  initialRound,
  findings,
}: {
  a: Analysis;
  game: string;
  player?: string;
  side?: string;
  saved?: OperatorView;
  remember: (v: OperatorView) => void;
  pick: (id: string) => void;
  score?: string;
  opponent?: string;
  portrait: (name: string) => ReactNode;
  retry: () => void;
  jump: (m: Moment, id: string) => void;
  initialRound?: number;
  findings?: ReactNode;
}) {
  const [view, set] = useState<OperatorView>(() =>
    saved?.game === game ? saved : { game, round: initialRound },
  );
  const { players, person, rows, holders, current, included, groups } =
    operatorProfile(a, player, side, view);
  const rail = useRef<HTMLDivElement>(null);
  const position = useRef(view.scroll);
  const [tip, explain] = useState<number>();
  const update = (patch: Partial<OperatorView>) =>
    set((v) => ({
      ...v,
      scroll: position.current ?? v.scroll,
      ...patch,
    }));
  const snapshot = () => ({
    ...view,
    scroll: position.current ?? view.scroll,
  });
  useLayoutEffect(() => {
    const el = rail.current;
    if (!el) return;
    const size = new ResizeObserver(() => {
      size.disconnect();
      const tile = el.querySelector<HTMLButtonElement>("[aria-pressed=true]");
      el.scrollLeft =
        view.scroll ??
        (tile ? Math.max(0, tile.offsetLeft - el.clientWidth / 2) : 0);
      position.current = el.scrollLeft;
    });
    size.observe(el);
    return () => size.disconnect();
  }, [person?.id, side]);
  useLayoutEffect(() => {
    if (view.round != null && current?.round !== view.round) {
      update({ round: undefined, event: undefined, expanded: false });
      return;
    }
    remember(snapshot());
  }, [view, current?.round, side, person?.id]);
  if (!person)
    return (
      <fieldset disabled>
        <legend>Players</legend>No verified roster for this selection.
      </fieldset>
    );
  const id = person.id,
    restricted = view.restricted;
  const coverage = rows.filter((r) => line(r, id)?.held != null).length;
  const values = totals(included, id),
    context =
      (side ? sideName(side) : "Both sides") +
      " · " +
      included.length +
      " of " +
      rows.length +
      (rows.length === 1 ? " round" : " rounds");
  const metrics = [
    [
      "K / D / A",
      "Credited kills, recorded deaths and official assists across all weapons and abilities.",
    ],
    ["OP Kills", "Eliminations directly attributed to the Operator."],
    [
      "OP First Blood",
      "Rounds with the first opposing elimination credited to this player with the Operator.",
    ],
    ["OP Damage", "Total recorded Operator damage in source units."],
    [
      "OP Rounds",
      "Distinct rounds with confirmed possession. Use or purchase alone does not qualify.",
    ],
  ];
  const row = current && line(current, id);
  const events = current?.weaponEvents.filter((e) => e.player === id) ?? [];
  const target = events.find(directOp) ?? current?.earliest;
  const lower = values.map((v, i) => {
    if (v.value != null) return 0;
    return included.reduce(
      (sum, r) =>
        sum +
        r.weaponEvents.reduce((result, event) => {
          if (event.player !== id) return result;
          const op = event.weapon?.toLowerCase() === "operator";
          return (
            result +
            [
              Number(event.kind === "Kill"),
              Number(event.kind === "Death"),
              Number(event.kind === "Assist"),
              Number(event.kind === "Kill" && op),
              0,
              event.kind === "Damage" ? (event.amount ?? 0) : 0,
              Number(event.kind === "Held"),
              0,
            ][i]
          );
        }, 0),
      0,
    );
  });
  function watch(e: Stamp) {
    remember({ ...snapshot(), event: e.eventId });
    jump(
      {
        ...e,
        sid: a.sid,
        mapId: a.mapId,
        round: current.round,
        player: id,
        gap: false,
      } as Moment,
      id,
    );
  }
  return (
    <article className="op-card" aria-label="Operator record">
      <div className="op-chooser" aria-label="Players" role="group">
        {players.map((p) => (
          <button
            key={p.id}
            aria-pressed={p.id === id}
            onClick={() => {
              if (id === p.id) {
                if (!player) pick(id);
                return;
              }
              update({
                event: undefined,
                round: undefined,
                scroll: undefined,
                expanded: false,
              });
              pick(p.id);
            }}
          >
            {portrait(p.agent)}
            <span>{p.name}</span>
            {p.count > 0 && <b className="op-gold">OP</b>}
          </button>
        ))}
      </div>
      {players.length < 5 && (
        <p role="status">{players.length} of 5 players verified</p>
      )}
      <header>
        <div className="op-person">
          {portrait(person.agent)}
          <div>
            <h3>{person.name}</h3>
            <span>
              {a.context.name} · {person.agent || "Agent unknown"} ·{" "}
              {a.context.map} · {a.context.date}
            </span>
            <div>
              {a.context.name} vs {opponent || a.opponent || "Opponent unknown"}{" "}
              · {score || "Score pending"}
            </div>
          </div>
        </div>
        <div>
          <Switch
            label="Card scope"
            items={modes}
            selected={modes[Number(!!restricted)]}
            name={(x) => x}
            choose={(m) => update({ restricted: m === modes[1] })}
          />
          <div className="op-note" role="status">
            {context}
            {current && " · Round " + current.round}
          </div>
        </div>
      </header>
      <div className="op-metrics">
        {metrics.map(([label, definition], i) => {
          const cells = i ? [values[i + 2]] : values.slice(0, 3);
          const observed = i ? [lower[i + 2]] : lower.slice(0, 3);
          const hint =
            definition +
            " " +
            context +
            ". Known rounds " +
            cells.map((v) => v.known).join(" / ") +
            " of " +
            included.length +
            "." +
            (observed.some(Boolean)
              ? " Observed minimum " +
                observed.map((n) => n || dash).join(" / ") +
                "."
              : "");
          return (
            <button
              key={label}
              aria-label={
                label +
                " · " +
                cells.map((v) => show(v.value)).join(" / ") +
                ". " +
                hint
              }
              onFocus={() => explain(i)}
              onClick={() => explain(i)}
              onBlur={() => explain(undefined)}
              onKeyDown={(e) => {
                if (e.key === "Escape") explain(undefined);
              }}
            >
              {label}
              <strong>{cells.map((v) => show(v.value)).join(" / ")}</strong>
              {tip === i && <span role="tooltip">{hint}</span>}
            </button>
          );
        })}
      </div>
      <div className="op-note">
        Possession confirmed in {holders.length} of {rows.length}{" "}
        {rows.length === 1 ? "round" : "rounds"} · {coverage} resolved
        {coverage < rows.length && " · Incomplete coverage"} · — unknown
      </div>
      {!holders.length && (
        <p>
          No Operator rounds recorded
          {restricted && (
            <>
              {" "}
              ·{" "}
              <button onClick={() => update({ restricted: false })}>
                Show Full Map
              </button>
            </>
          )}
        </p>
      )}
      <h4>Round Timeline</h4>
      <div
        className="op-rail"
        ref={rail}
        onScroll={(e) => {
          position.current = e.currentTarget.scrollLeft;
          remember(snapshot());
        }}
      >
        {groups.map((g) => (
          <div key={g.rows[0].round}>
            <div className="op-label">
              {g.label} · {g.rows.filter((r) => r.won).length}–
              {g.rows.filter((r) => r.won === false).length}
              {g.rows.some((r) => r.won == null) && " · Partial"}
            </div>
            <div className="op-tiles">
              {g.rows.map((r) => {
                const stat = line(r, id),
                  outcome = r.won == null ? dash : r.won ? "W" : "L",
                  k = stat?.kills == null ? dash : stat.kills + "K";
                return (
                  <button
                    key={r.round}
                    aria-label={[
                      "Round " + r.round,
                      sideName(r.side),
                      outcome,
                      k,
                      stat?.held
                        ? "OP"
                        : stat?.held == null
                          ? "Custody unknown"
                          : "No OP",
                    ].join(" · ")}
                    aria-pressed={r === current}
                    data-result={outcome}
                    data-dim={!!restricted && !stat?.held}
                    onKeyDown={(e) => {
                      const i = rows.indexOf(r);
                      const next = (
                        {
                          Home: 0,
                          End: rows.length - 1,
                          ArrowLeft: i - 1,
                          ArrowRight: i + 1,
                        } as Record<string, number>
                      )[e.key];
                      if (next != null) {
                        e.preventDefault();
                        rail.current?.querySelectorAll("button")[next]?.focus();
                      }
                    }}
                    onClick={() => {
                      if (r !== current || view.round !== r.round)
                        update({
                          round: r.round,
                          event: undefined,
                          expanded: false,
                        });
                    }}
                  >
                    <span>{r.round}</span>
                    <b>{outcome}</b>
                    <span>{k}</span>
                    {stat?.held ? (
                      <b className="op-gold">OP</b>
                    ) : (
                      <span>{stat?.held == null ? "?" : ""}</span>
                    )}
                    {g.label === "Overtime" && (
                      <small>{sideName(r.side)}</small>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {current ? (
        <section className="op-breakdown" aria-label="Round breakdown">
          <header>
            <h4>
              Round {current.round} · {sideName(current.side)} ·{" "}
              {current.won == null
                ? "Result unknown"
                : current.won
                  ? "Win"
                  : "Loss"}
            </h4>
            <button
              data-index={target?.index}
              disabled={!target}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                if (target) watch(target);
              }}
            >
              Watch Replay
            </button>
          </header>
          <dl>
            {[
              ["Possession", yes(row?.held)],
              ["OP First Blood", yes(row?.first)],
              ["K / D / A", <Kda line={row} />],
              ["OP Kills", show(row?.op)],
              ["OP Damage", show(row?.damage)],
              ["Other weapon kills", show(row?.other)],
              ["Loadout", row?.value == null ? dash : row.value + " credits"],
              ["Survived", yes(row?.survived)],
            ].map(([label, v]) => (
              <div key={String(label)}>
                <dt>{label}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <details
            open={!!view.expanded}
            onToggle={(e) => {
              if (e.currentTarget.open !== !!view.expanded)
                update({ expanded: e.currentTarget.open });
            }}
          >
            <summary>Event detail · {events.length}</summary>
            <p className="op-note">
              Times relative to live start · Acquisition{" "}
              {events.some((e) => e.recovered)
                ? "recovered after a teammate drop"
                : events.some((e) => e.kind === "Pickup")
                  ? "by pickup"
                  : "unknown"}{" "}
              · Retention {row?.retained ? "confirmed" : "unknown"}
            </p>
            {!events.length && <p>No supported player events in this round.</p>}
            {events.map((e) => (
              <button
                data-index={e.index}
                className="op-action"
                key={e.kind + e.eventId}
                onClick={(button) => {
                  button.currentTarget.focus({ preventScroll: true });
                  watch(e);
                }}
              >
                <span>{clock(e)}</span>
                <span>{eventLabel(e)}</span>
                <b>Replay</b>
              </button>
            ))}
          </details>
        </section>
      ) : (
        <p>No participating rounds on this side.</p>
      )}
      <footer>
        <button onClick={retry}>Retry portraits</button>
        {findings}
      </footer>
      <Advanced
        key={JSON.stringify([id, side])}
        query={{
          team: a.context.team,
          sid: a.sid,
          mapId: a.mapId,
          side,
          player: id,
        }}
        current={current?.round}
        hasEvidence={rows.some((r) =>
          r.weaponEvents.some((e) => e.player === id && directOp(e)),
        )}
        first={holders[0]?.round}
        view={view}
        update={update}
        portrait={portrait}
        remember={(v) => remember({ ...snapshot(), ...v })}
      />
    </article>
  );
}
