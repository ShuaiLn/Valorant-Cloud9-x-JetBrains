import { useState, useLayoutEffect, useMemo, type ReactNode } from "react";
import { Crosshair, Skull, Bomb, ShieldCheck } from "lucide-react";
import { rate } from "../../scouting";
import { FindingLink } from "../findings/List";
import {
  RoundStrip,
  linked,
  revalidate,
  type RoundSelection,
} from "./RoundStrip";
import type { Analysis, Moment } from "./model";
import { Plot } from "./Plots";

type Outcome = Analysis["outcomes"][number];
export function progression(rows: Outcome[]) {
  let w = 0,
    l = 0,
    missing = 0,
    last = 0;
  return rows.map((r) => {
    missing += Math.max(0, r.round - last - 1) + Number(r.won == null);
    last = r.round;
    if (r.won === true) w++;
    if (r.won === false) l++;
    return {
      ...r,
      w,
      l,
      missing,
      score: w + " – " + l + (missing ? " · " + missing + " unknown" : ""),
    };
  });
}
const result = (v: boolean | null) =>
  v == null ? "Unknown" : v ? "Win" : "Loss";
const letter = (v: boolean | null) => (v == null ? "?" : v ? "W" : "L");
const side = (name: string) =>
  /^attack(er)?$/i.test(name)
    ? "Attack"
    : /^defen(se|der)$/i.test(name)
      ? "Defense"
      : "Unknown";

type Branch = {
  event: Moment;
  kind: "kill" | "death" | "plant" | "defuse";
  phrase: string;
  tick?: bigint;
  tie?: boolean;
};
function clock(m: Moment) {
  if (m.tick != null)
    return /^-?\d+$/.test(m.tick) ? BigInt(m.tick) : undefined;
  return undefined;
}
export function branches(r: Analysis["rounds"][number]) {
  const distinct = new Map<string, Branch>();
  function add(m: Moment | undefined, kind: Branch["kind"], phrase: string) {
    if (!m?.eventId || distinct.has(m.eventId)) return;
    distinct.set(m.eventId, {
      event: m,
      kind,
      phrase: phrase.replace(/[. ]+$/, "") + ".",
      tick: clock(m),
    });
  }
  for (const f of r.facts) {
    if (f.family === "opening")
      add(f.event, f.keyEvent === "death" ? "death" : "kill", f.phrase);
    if (f.family === "retake" || f.family === "spike") {
      add(f.event, f.keyEvent === "defuse" ? "defuse" : "plant", f.phrase);
      if (f.family === "retake")
        for (const m of f.related)
          add(
            m,
            "plant",
            m?.actor ? m.actor + " planted the Spike" : "The Spike was planted",
          );
    }
  }
  const all = [...distinct.values()];
  const ordered = all
    .filter((b) => b.tick !== undefined)
    .sort(
      (x, y) =>
        (x.event.session ?? 0) - (y.event.session ?? 0) ||
        (x.tick! < y.tick! ? -1 : x.tick! > y.tick! ? 1 : 0) ||
        (x.event.ordinal ?? x.event.index) -
          (y.event.ordinal ?? y.event.index) ||
        x.event.index - y.event.index,
    );
  ordered.forEach((b, i) => {
    b.tie = [ordered[i - 1], ordered[i + 1]].some(
      (v) => v?.tick === b.tick && v?.event.session === b.event.session,
    );
  });
  return { ordered, unknown: all.filter((b) => b.tick === undefined) };
}
const icons = {
  kill: Crosshair,
  death: Skull,
  plant: Bomb,
  defuse: ShieldCheck,
};
function Timeline({
  rows,
  jump,
}: {
  rows: Analysis["rounds"];
  jump: (m: Moment) => void;
}) {
  let count = 0;
  const rounds = rows.map((r) => ({ round: r.round, ...branches(r) }));
  const unknown = rounds.flatMap((r) => r.unknown);
  return (
    <section className="ec-events" aria-label="Key events">
      <h3>Key events</h3>
      <div className="ec-spine">
        {rounds.map(
          ({ round, ordered }) =>
            ordered.length > 0 && (
              <div key={round} className="ec-branches">
                <h4>Round {round}</h4>
                {ordered.map((b) => {
                  const Icon = icons[b.kind];
                  return (
                    <button
                      key={b.event.eventId}
                      className={count++ % 2 ? "ec-right" : "ec-left"}
                      onClick={(e) => {
                        e.currentTarget.focus({ preventScroll: true });
                        jump(b.event);
                      }}
                    >
                      <Icon aria-hidden size={19} />
                      <span>
                        {b.phrase}
                        {b.tie && <small>Simultaneous</small>}
                      </span>
                    </button>
                  );
                })}
              </div>
            ),
        )}
      </div>
      {!count && !unknown.length && (
        <p>No recorded key events in these rounds.</p>
      )}
      {!!unknown.length && (
        <div>
          <h4>Unordered evidence · Event time unavailable</h4>
          {unknown.map(({ event: m, phrase }) => (
            <details key={JSON.stringify([m.round, m.eventId])}>
              <summary>
                Round {m.round} · {phrase}
              </summary>
              <p>Exact seek unavailable for this observation.</p>
              <button
                onClick={() => jump({ ...m, time: undefined, tick: undefined })}
              >
                View round in Replay
              </button>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
export function MatchLinks({
  a,
  revision,
  rounds = [],
  lineup = false,
}: {
  a: Analysis;
  revision?: string;
  rounds?: number[];
  lineup?: boolean;
}) {
  const eligible =
    a.scoped?.rounds
      .filter(
        (r) =>
          (!lineup || r.paired) && (!rounds.length || rounds.includes(r.round)),
      )
      .map((r) => r.round) ?? [];
  const findings =
    a.scoped && eligible.length ? linked(a.scoped, eligible) : [];
  return (
    <section className="ec-linked-findings" aria-label="Linked Findings">
      <h3>Linked Findings</h3>
      {!revision ? (
        <p>Ranked findings unavailable.</p>
      ) : !findings.length ? (
        <p>No related findings for this selection.</p>
      ) : (
        findings.map((row) => (
          <FindingLink
            scoreLabel
            key={JSON.stringify([revision, row.id, a.sid, a.mapId, eligible])}
            row={row}
            revision={revision}
            active={{ sid: a.sid, mapId: a.mapId, rounds: eligible }}
          />
        ))
      )}
    </section>
  );
}
function record(v: ReturnType<typeof rate>) {
  return (
    v.w +
    " W · " +
    (v.n - v.w) +
    " L · " +
    v.n +
    " eligible" +
    (v.excluded ? " · " + v.excluded + " unknown" : "")
  );
}
export type FormRow = { date: string; label: string; won: boolean | null };
export function FormResults({ rows }: { rows: FormRow[] }) {
  const total = rate(rows.map((r) => r.won));
  return (
    <div className="ec-form-results">
      <strong>{record(total)}</strong>
      <ol>
        {rows
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((r, i) => (
            <li key={i}>
              <time>{r.date.slice(0, 10)}</time>{" "}
              <b data-result={result(r.won)}>{letter(r.won)}</b> {r.label}
            </li>
          ))}
      </ol>
    </div>
  );
}
export function Match({
  a,
  game,
  revision,
  saved,
  remember,
  jump,
  select,
  form,
  official,
}: {
  a: Analysis;
  game: string;
  revision?: string;
  saved?: RoundSelection;
  remember: (s: RoundSelection) => void;
  jump: (m: Moment) => void;
  select: (m?: Moment) => void;
  form?: ReactNode;
  official?: { score: string; won: boolean | null };
}) {
  const [selection, set] = useState(() =>
    revalidate(
      saved,
      game,
      a.sid,
      a.mapId,
      a.rounds.map((r) => ({ round: r.round, participating: true })),
    ),
  );
  useLayoutEffect(() => remember(selection), [selection]);
  const scores = useMemo(() => progression(a.outcomes), [a.outcomes]);
  const last = scores.at(-1)!;
  const mapWin =
    official?.won ??
    (last.missing || last.w === last.l ? null : last.w > last.l);
  const shown = a.rounds.filter(
    (r) => !selection.rounds.length || selection.rounds.includes(r.round),
  );
  const tile = (won: boolean | null, round?: number) => {
    const name = round == null ? "Overview" : "Round " + round;
    return {
      round,
      label: name + " · " + result(won),
      content: (
        <>
          <span>
            <b data-result={result(won)}>{letter(won)}</b>
          </span>
          <span>{name}</span>
        </>
      ),
    };
  };
  return (
    <>
      <section aria-label="Round history" className="ec-history">
        <h3>Round history</h3>
        <RoundStrip
          label="Round outcomes"
          tiles={[tile(mapWin), ...a.rounds.map((r) => tile(r.won, r.round))]}
          selection={selection}
          saveScroll={(scroll) => remember({ ...selection, scroll })}
          change={(next) => {
            select(undefined);
            set(next);
          }}
        />
        <div aria-live="polite">
          {selection.rounds.length ? (
            scores
              .filter((r) => selection.rounds.includes(r.round))
              .map((r) => (
                <dl key={r.round} className="ec-result-card">
                  {Object.entries({
                    Round: r.round,
                    Side: side(r.side),
                    Outcome: result(r.won),
                    Score: r.score,
                  }).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              ))
          ) : (
            <dl className="ec-result-card">
              <div>
                <dt>
                  {official?.score || !last.missing
                    ? "Final score"
                    : "Known score"}
                </dt>
                <dd>{official?.score || last.score}</dd>
              </div>
              {["Map", "Attack", "Defense", "Unknown side"].map((label) => {
                const values = scores.filter(
                  (r) =>
                    label === "Map" ||
                    side(r.side) ===
                      (label === "Unknown side" ? "Unknown" : label),
                );
                return (
                  (values.length > 0 || label !== "Unknown side") && (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{record(rate(values.map((r) => r.won)))}</dd>
                    </div>
                  )
                );
              })}
            </dl>
          )}
        </div>
      </section>
      {form}
      {scores.some((p) => !p.missing) && (
        <>
          <p>Cumulative rounds won</p>
          <Plot
            labels={scores.map((r) => "R" + r.round)}
            values={scores.map((p) => (p.missing ? null : p.w))}
            line
            max={scores.length}
            choose={(i) =>
              select(a.rounds.find((r) => r.round === scores[i].round)?.anchor)
            }
          />
        </>
      )}
      <Timeline rows={shown} jump={jump} />
      <MatchLinks a={a} revision={revision} rounds={selection.rounds} />
    </>
  );
}

function Portraits({
  label,
  agents,
  portrait,
}: {
  label: string;
  agents: string[];
  portrait: (name: string) => ReactNode;
}) {
  const [active, show] = useState<number>();
  return (
    <div>
      <dt>{label}</dt>
      <dd
        className="ec-five"
        onPointerLeave={(e) => {
          if (
            e.pointerType === "mouse" &&
            !e.currentTarget.contains(document.activeElement)
          )
            show(undefined);
        }}
      >
        {agents.map((name, i) => (
          <button
            key={i}
            aria-label={name || "Unknown"}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") show(i);
            }}
            onFocus={() => show(i)}
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true });
              show(i);
            }}
            onBlur={() => show(undefined)}
            onKeyDown={(e) => {
              if (e.key === "Escape") show(undefined);
            }}
          >
            {portrait(name || "Unknown")}
          </button>
        ))}
      </dd>
      <span role="tooltip">
        {active == null ? "" : agents[active] || "Unknown"}
      </span>
    </div>
  );
}
export function Lineups({
  a,
  portrait,
}: {
  a: Analysis;
  portrait: (name: string) => ReactNode;
}) {
  const { groups, partial } = a.groups;
  return (
    <section aria-label="Observed Lineups" className="ec-lineups">
      <h3>Observed Lineups</h3>
      {!groups.length && !partial.length && <p>No observed lineups.</p>}
      {[...groups, ...partial].map((g, i) => (
        <article key={JSON.stringify([g.example, i])}>
          <h4>
            {side(g.side)}
            {"wins" in g
              ? g.mirror
                ? " · Mirror"
                : ""
              : " · Partial evidence"}
          </h4>
          <dl>
            <Portraits label="Agents" agents={g.agents} portrait={portrait} />
            <Portraits
              label="Opposing Lineup"
              agents={g.vs}
              portrait={portrait}
            />
            {"wins" in g ? (
              <>
                <div>
                  <dt>Maps</dt>
                  <dd>{g.n}</dd>
                </div>
                <div>
                  <dt>Round Wins</dt>
                  <dd>
                    {g.wins.n
                      ? ((g.wins.w * 100) / g.wins.n).toFixed(1) +
                        "% · " +
                        g.wins.w +
                        "/" +
                        g.wins.n
                      : "Unknown"}
                  </dd>
                  <dd>{record(g.wins)}</dd>
                </div>
              </>
            ) : (
              <div>
                <dt>Rounds</dt>
                <dd>{g.rounds}</dd>
              </div>
            )}
          </dl>
        </article>
      ))}
    </section>
  );
}
