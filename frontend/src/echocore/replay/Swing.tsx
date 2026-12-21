import { useContext } from "react";
import { Practice, useStudy } from "../state/practice";
import { pct, pp, type Study, type Swing } from "../../practice-data";
export function ModelNote() {
  return (
    <p className="note">
      <strong>Experimental AI · 76.48% round outcome test accuracy.</strong>{" "}
      Frozen logistic model, 135,849 nonterminal states across 221 series.
      Chronological test of 26,842 states from 43 series. This measures round
      outcomes only. Individual changes have no accuracy rating or causal
      interpretation. First team perspective, pre-event score margin, living
      players and loadout differences, before/after indicator. Coverage excludes
      incomplete pairs and terminal events. No independent domain review.
    </p>
  );
}
export function Change({ event }: { event: Swing }) {
  return (
    <span>
      {pct(event.before)} → {pct(event.after)} ·{" "}
      <strong>{pp(event.delta)}</strong>
    </span>
  );
}
export function ReplaySwing({
  device = false,
  series,
  game,
  round,
  current,
  kills,
  jump,
}: {
  device?: boolean;
  series: string;
  game: string;
  round: number;
  current?: string;
  kills?: { eventId: string; index: number }[];
  jump: (i: number) => void;
}) {
  const { draft } = useContext(Practice);
  // A device match stays in the browser. A Lab deep link can re-open only
  // its original study reference, then match identities in memory.
  const source = useStudy<Study>(
    device && draft.ref >= 0 ? { view: "round", ref: draft.ref } : null,
  )?.row;
  const server = useStudy<{ events: Swing[]; team: string }>(
    !device && series && game
      ? { view: "replay", series, game, ref: round }
      : null,
  );
  const data = device
    ? source?.sid === series && source.game === game && source.number === round
      ? { events: source.events, team: source.teams[0].team }
      : null
    : server;
  if (!data) return null;
  const selected = data.events.find((e) => e.id === current);
  return (
    <details className="ec-swing">
      <summary>Experimental Round Swing · {data.team}</summary>
      {selected ? (
        <Change event={selected} />
      ) : (
        <span>No paired estimate at this event.</span>
      )}
      <div className="record">
        {data.events.map((e, i) => {
          const link = kills?.find((k) => k.eventId === e.id);
          return (
            <button
              type="button"
              key={e.id}
              aria-pressed={e.id === current}
              disabled={!link}
              onClick={() => link && jump(link.index)}
            >
              Event {i + 1} · {pp(e.delta)}
            </button>
          );
        })}
      </div>
      <ModelNote />
    </details>
  );
}
