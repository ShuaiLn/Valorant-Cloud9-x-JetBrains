import {
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";
import { FindingLink } from "../findings/List";
import type { Analysis } from "./model";

type Profile = NonNullable<Analysis["profile"]>;
type Score = Pick<Profile["rounds"][number], "counts" | "complete">;
export type RoundSelection = {
  game: string;
  sid: string;
  mapId: string;
  rounds: number[];
  scroll: number;
};

export function toggleRound(rounds: number[], round?: number) {
  if (round === undefined) return [];
  return rounds.includes(round)
    ? rounds.filter((n) => n !== round)
    : [...rounds, round].sort((a, b) => a - b);
}

export function revalidate(
  saved: RoundSelection | undefined,
  game: string,
  sid: string,
  mapId: string,
  rows: { round: number; participating: boolean }[],
): RoundSelection {
  const compatible =
    saved?.game === game && saved.sid === sid && saved.mapId === mapId;
  const rounds = compatible
    ? rows
        .filter((r) => r.participating && saved.rounds.includes(r.round))
        .map((r) => r.round)
    : [];
  return {
    game,
    sid,
    mapId,
    rounds,
    scroll:
      compatible && (rounds.length || !saved.rounds.length) ? saved.scroll : 0,
  };
}

export function pool(rows: Profile["rounds"]): Score {
  const counts = [0, 1, 2].map((i) => {
    const values = rows.flatMap((r) => r.counts[i] ?? []);
    return values.length ? values.reduce((n, v) => n + v, 0) : null;
  });
  return { counts, complete: !!rows.length && rows.every((r) => r.complete) };
}
export function ratio({ counts: [k, d, a], complete }: Score) {
  if (!complete || k == null || d == null || a == null) return "Unknown";
  return d === 0 ? "— · no deaths" : ((k + a) / d).toFixed(2);
}
export function linked(
  profile: {
    rounds: { round: number; links: number[] }[];
    links: Profile["links"];
  },
  rounds: number[],
) {
  const indices = profile.rounds.flatMap((r) =>
    !rounds.length || rounds.includes(r.round) ? r.links : [],
  );
  return [...new Set(indices)]
    .sort((a, b) => a - b)
    .slice(0, 5)
    .map((i) => profile.links[i]);
}

type Tile = {
  round?: number;
  label: string;
  content: ReactNode;
  disabled?: boolean;
};
export function RoundStrip({
  tiles,
  selection,
  change,
  saveScroll,
  label,
}: {
  label: string;
  tiles: Tile[];
  selection: RoundSelection;
  change: (next: RoundSelection) => void;
  saveScroll: (offset: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    // New rails already start at zero. Avoid a forced layout on every mount.
    if (mounted.current || selection.scroll)
      root.current!.scrollLeft = selection.scroll;
    mounted.current = true;
  }, [selection.game, selection.sid, selection.mapId]);
  function reveal(button: HTMLButtonElement) {
    const rail = root.current!;
    const first = rail.firstElementChild!;
    if (first === button) return;
    const rect = button.getBoundingClientRect();
    const left = first.getBoundingClientRect().right + 6;
    const bounds = rail.getBoundingClientRect();
    const right = bounds.right - 6;
    const scale = bounds.width / rail.offsetWidth;
    if (rect.left < left) rail.scrollLeft += (rect.left - left) / scale;
    else if (rect.right > right)
      rail.scrollLeft += (rect.right - right) / scale;
  }
  return (
    <div
      role="group"
      aria-label={label}
      className="ec-round-strip"
      ref={root}
      onScroll={(event) => saveScroll(event.currentTarget.scrollLeft)}
    >
      {tiles.map(({ round, label, content, disabled }) => {
        const active =
          round == null
            ? !selection.rounds.length
            : selection.rounds.includes(round);
        return (
          <button
            key={round ?? "overview"}
            type="button"
            aria-label={label}
            disabled={disabled}
            aria-pressed={active}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible"))
                reveal(event.currentTarget);
            }}
            onClick={(event) => {
              reveal(event.currentTarget);
              change({
                ...selection,
                rounds: toggleRound(selection.rounds, round),
                scroll: root.current!.scrollLeft,
              });
            }}
            onKeyDown={(event) => {
              const buttons = Array.from(
                root.current!.querySelectorAll<HTMLButtonElement>(
                  "button:enabled",
                ),
              );
              const i = buttons.indexOf(event.currentTarget);
              const at = {
                Home: 0,
                End: buttons.length - 1,
                ArrowLeft: i - 1,
                ArrowRight: i + 1,
              }[event.key];
              if (at === undefined) return;
              event.preventDefault();
              buttons[at]?.focus({ preventScroll: true });
            }}
          >
            {active && <Check size={15} strokeWidth={3} aria-hidden />}
            {content}
          </button>
        );
      })}
    </div>
  );
}

function value(score: Score, i: number) {
  const n = score.counts[i];
  return n == null
    ? "Unknown"
    : String(n) + (score.complete ? "" : " · partial");
}

function performanceTile(score: Score, round?: number, disabled = false) {
  const name = round == null ? "Overview" : "Round " + round;
  return {
    round,
    disabled,
    label: name + " · Kills " + value(score, 0),
    content: (
      <>
        <span>
          <span className="ec-kill-icon" aria-hidden />
          {score.counts[0] == null
            ? "?"
            : "×" + score.counts[0] + (score.complete ? "" : "*")}
        </span>
        <span>{name}</span>
      </>
    ),
  };
}

export function RecordedPerformance({
  profile,
  game,
  sid,
  mapId,
  saved,
  remember,
  revision,
}: {
  profile: Profile;
  game: string;
  sid: string;
  mapId: string;
  saved?: RoundSelection;
  remember: (selection: RoundSelection) => void;
  revision?: string;
}) {
  const [local, set] = useState(() => ({
    profile,
    selection: revalidate(saved, game, sid, mapId, profile.rounds),
  }));
  // A selection changes the pressed state and detail, not the recorded scores.
  const { overview, tiles } = useMemo(() => {
    const overview = pool(profile.rounds);
    return {
      overview,
      tiles: [
        performanceTile(overview),
        ...profile.rounds.map((r) =>
          performanceTile(r, r.round, !r.participating),
        ),
      ],
    };
  }, [profile.rounds]);
  const selection = local.selection;
  // Scroll offsets live only in the workspace return handle. Native panning
  // must not redraw every tile or remount evidence links.
  useLayoutEffect(() => {
    remember(selection);
  }, [selection]);
  // Reuse the rail and its focus targets while a new projection replaces
  // the current one. Revalidate before paint, even for A → B → A.
  if (
    local.profile !== profile ||
    selection.game !== game ||
    selection.sid !== sid ||
    selection.mapId !== mapId
  ) {
    set({
      profile,
      selection: revalidate(saved, game, sid, mapId, profile.rounds),
    });
    return null;
  }
  const { rounds } = selection;
  const displayed = rounds.length
    ? profile.rounds.filter((r) => rounds.includes(r.round))
    : [{ ...overview, round: undefined }];
  const findings = linked(profile, rounds);
  const active = {
    sid,
    mapId,
    rounds: rounds.length
      ? rounds
      : profile.rounds.filter((r) => r.participating).map((r) => r.round),
  };
  return (
    <>
      <section className="ec-profile-scores" aria-label="Recorded performance">
        <h3>Recorded performance</h3>
        <RoundStrip
          label="Performance rounds"
          tiles={tiles}
          selection={selection}
          saveScroll={(scroll) => {
            remember({ ...selection, scroll });
          }}
          change={(next) => {
            set({ profile, selection: next });
          }}
        />
        {!overview.complete && <small>* Partial counts · ? Unknown</small>}
        <div aria-live="polite">
          {displayed.map((score) => (
            <article className="ec-kda" key={score.round ?? "overview"}>
              <h4>
                {score.round == null ? "Overview" : "Round " + score.round}
              </h4>
              <dl>
                {["Kills", "Deaths", "Assists", "KDA Ratio"].map((name, i) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{i === 3 ? ratio(score) : value(score, i)}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>
      <section className="ec-linked-findings" aria-label="Linked Findings">
        <h3>Linked Findings</h3>
        {!revision ? (
          <p>Ranked findings unavailable.</p>
        ) : findings.length ? (
          findings.map((row) => (
            <FindingLink
              key={JSON.stringify([row.id, rounds])}
              row={row}
              revision={revision}
              active={active}
            />
          ))
        ) : (
          <p>No related player findings for these rounds.</p>
        )}
      </section>
    </>
  );
}
