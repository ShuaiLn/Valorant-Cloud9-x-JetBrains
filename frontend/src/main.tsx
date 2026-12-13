import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { get } from "./api";
import { Probe, Replay } from "./Probe";
import "./room.css";

type Team = { id: string; name: string; score: number };
type Entry = { id: string; label: string; date: string; event: string };
type Game = {
  id: string;
  name: string;
  patch: string;
  teams: Team[];
  rounds: [number, string, number][];
  casts: number;
  observations: number;
  economy: number;
  players: Record<string, [number, number]>;
};
type Report = {
  id: string;
  maps: Game[];
  date: string;
  source: string;
  excluded: number;
  competition: string;
};
type Play = {
  index: number;
  actor: string;
  target: string;
  ms: number;
  kind: string;
};
type Player = {
  id: string;
  name: string;
  team: string;
  agent?: string;
  alive?: boolean;
  currentHealth?: number;
  currentArmor?: number;
  money?: number;
  position?: number[];
  offset_ms?: number;
  observed: Record<string, number>;
};
type Snapshot = {
  key: [number, number, number, number, string, number, string];
  actor: string;
  target: string;
  before: Player[];
  after: Player[];
};
const clock = (ms: number) => new Date(ms).toISOString().slice(11, 23);
const num = (n: number) => n.toLocaleString("en-US");

function useData<T>(path: string) {
  const [state, update] = useState<{ path: string; data?: T; error?: string }>({
    path: "",
  });
  useEffect(() => {
    if (!path) return;
    const ac = new AbortController();
    get<T>(path, ac.signal)
      .then((data) => update({ path, data }))
      .catch((e) => {
        if (!ac.signal.aborted) update({ path, error: e.message });
      });
    return () => ac.abort();
  }, [path]);
  return state.path === path ? state : { path };
}
function Wait({ error, label }: { error?: string; label: string }) {
  return (
    <p className="wait" role="status">
      {error
        ? "Unable to load this selection. Check the local service and retry."
        : label}
    </p>
  );
}

function Evidence({
  sid,
  play,
  game,
}: {
  sid: string;
  play: Play;
  game: Game;
}) {
  const [side, setSide] = useState<"before" | "after">("after");
  const { data, error } = useData<Snapshot>(
    `/kills/${sid}/${play.index}/snapshot`,
  );
  if (!data) return <Wait error={error} label="Loading event evidence…" />;
  const first = game.teams[0].id;
  const people = [...data[side]].sort(
    (a, b) => Number(b.team === first) - Number(a.team === first),
  );
  return (
    <section className="evidence">
      <header>
        <div>
          <h2>Player states</h2>
          <small>
            {clock(play.ms)} UTC · Feed {data.key[0]} / {data.key[2]}.
            {data.key[3]}
          </small>
        </div>
        <div className="toggle">
          {(["before", "after"] as const).map((s) => (
            <button
              key={s}
              aria-pressed={side === s}
              onClick={() => setSide(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </header>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Player",
                "K / D",
                "HP",
                "Armor",
                "Credits",
                "Position · X, Y",
                "Δ time",
              ].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {people.map((p) => {
              const role =
                p.id === data.actor
                  ? "Killer"
                  : p.id === data.target
                    ? "Victim"
                    : "";
              const offset = (field: string) =>
                p.observed[field] != null
                  ? p.observed[field] - play.ms + " ms relative to event"
                  : "Unknown";
              return (
                <tr key={p.id} className={p.team === first ? "home" : "away"}>
                  <td>
                    <i />
                    {p.name || "Unknown"} {role && <em>{role}</em>}
                    <small>
                      {p.agent ?? "Unknown agent"} ·{" "}
                      {p.alive == null ? "Unknown" : p.alive ? "Alive" : "Out"}
                    </small>
                  </td>
                  <td>{game.players[p.id]?.join(" / ") ?? "—"}</td>
                  <td title={offset("currentHealth")}>
                    {p.currentHealth ?? "—"}
                  </td>
                  <td title={offset("currentArmor")}>
                    {p.currentArmor ?? "—"}
                  </td>
                  <td title={offset("money")}>
                    {p.money != null ? num(p.money) : "—"}
                  </td>
                  <td>{p.position?.map(Math.round).join(", ") ?? "Unknown"}</td>
                  <td
                    className={Math.abs(p.offset_ms ?? 0) > 1000 ? "dim" : ""}
                  >
                    {p.position && p.offset_ms != null
                      ? p.offset_ms + " ms"
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="note">
        K / D uses the full map. Positions use GRID coordinates within 3 s of
        the event. Hover a state value for its observation time. A dash means
        unknown.
      </p>
    </section>
  );
}

function Round({ sid, game, n }: { sid: string; game: Game; n: number }) {
  const { data, error } = useData<{ events: Play[] }>(
    `/matches/${sid}/events?game=${game.id}&number=${n}`,
  );
  const [i, select] = useState(0);
  if (!data) return <Wait error={error} label="Reading round…" />;
  if (!data.events.length)
    return <p role="status">No eligible elimination events in this round.</p>;
  return (
    <>
      <div className="split">
        <section>
          <header>
            <h2>Round {n}</h2>
            <small>{data.events.length} events</small>
          </header>
          <div className="plays">
            {data.events.map((e, j) => (
              <button
                key={e.index}
                onClick={() => select(j)}
                aria-pressed={i === j}
              >
                <time>{clock(e.ms).slice(0, 8)}</time>
                <span>
                  {e.actor ?? "Unknown"} <b>→</b> {e.target ?? "Unknown"}
                </span>
              </button>
            ))}
          </div>
        </section>
        <Evidence sid={sid} game={game} play={data.events[i]} />
      </div>
      <Replay key={i} sid={sid} index={data.events[i].index} />
    </>
  );
}

function MapDetail({ game, sid }: { game: Game; sid: string }) {
  const [n, pick] = useState(game.rounds[0]?.[0]);
  const [a, b] = game.teams;
  return (
    <>
      <section className="score">
        <div className="big">
          <strong>
            <i />
            {a.name}
          </strong>
          <b>
            {a.score} <span>:</span> {b.score}
          </b>
          <strong>
            {b.name}
            <i />
          </strong>
        </div>
        <div className="stats">
          <span>{game.rounds.length} rounds</span>
          <span>{num(game.casts)} casts</span>
          <span>{num(game.observations)} positions</span>
          <span>{num(game.economy)} economy samples</span>
          <span>Patch {game.patch || "unknown"}</span>
        </div>
        <div className="rounds" aria-label="Round winners">
          {game.rounds.map(([r, w]) => (
            <button
              key={r}
              title={"Won by " + (w === a.id ? a.name : b.name)}
              aria-label={"Round " + r}
              aria-pressed={n === r}
              className={w === a.id ? "home" : "away"}
              onClick={() => pick(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </section>
      <Round key={n} sid={sid} game={game} n={n} />
    </>
  );
}
function Match({ sid }: { sid: string }) {
  const { data, error } = useData<Report>("/matches/" + sid);
  const [map, set] = useState(0);
  if (!data)
    return (
      <Wait
        error={error}
        label="Checking the source and calculating match statistics…"
      />
    );
  if (!data.maps.length) return <p>No verified map results for this series.</p>;
  return (
    <>
      <header className="match">
        <div>
          <small>{data.competition}</small>
          <h1>Match review</h1>
        </div>
        <nav aria-label="Map selection">
          {data.maps.map((g, i) => (
            <button key={g.id} aria-pressed={i === map} onClick={() => set(i)}>
              {g.name}
            </button>
          ))}
        </nav>
      </header>
      {data.excluded > 0 && <p>{data.excluded} unverified maps excluded.</p>}
      <MapDetail key={map} sid={sid} game={data.maps[map]} />
      <footer>
        GRID Starter · Historical series {sid} · Source {data.source} ·{" "}
        {data.date.slice(0, 10)}
      </footer>
    </>
  );
}
function History({ id }: { id: string }) {
  const matches = useData<Entry[]>("/teams/" + id + "/matches");
  const [choice, select] = useState("");
  const selected = choice || matches.data?.[0]?.id;
  return (
    <>
      <label>
        Historical match
        <select value={selected ?? ""} onChange={(e) => select(e.target.value)}>
          {matches.data?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.date} · {m.label}
            </option>
          ))}
        </select>
      </label>
      <div className="review">
        {selected ? (
          <Match key={selected} sid={selected} />
        ) : (
          <Wait error={matches.error} label="Opening history…" />
        )}
      </div>
    </>
  );
}
function Directory() {
  const { data, error } = useData<Team[]>("/teams");
  const [choice, select] = useState("");
  const id =
    choice || data?.find((t) => t.name === "Cloud9")?.id || data?.[0]?.id;
  if (!id)
    return <Wait error={error} label="Checking the historical directory…" />;
  return (
    <div className="directory">
      <label>
        Team
        <select value={id} onChange={(e) => select(e.target.value)}>
          {data?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <History key={id} id={id} />
    </div>
  );
}
type Session = { local: boolean };
function App() {
  const [session, set] = useState<Session | null>();
  const [error, show] = useState(false);
  useEffect(() => {
    get<Session>("/auth/session")
      .then(set)
      .catch(() => set(null));
  }, []);
  return (
    <main>
      <header className="brand">
        <div>
          <svg width="33" height="26" viewBox="0 0 33 26" aria-hidden="true">
            <path
              d="M0 25L8 1H16L8 25ZM13 25L21 1H33L25 25Z"
              fill="currentColor"
            />
          </svg>{" "}
          MATCH ROOM
        </div>
        <small>VALORANT &nbsp; / &nbsp; Historical scouting</small>
      </header>
      {session === undefined ? (
        <p>Checking access…</p>
      ) : session ? (
        <>
          {session.local && <Directory />}
          <Probe />
          <p>
            <button
              onClick={() =>
                get("/auth/logout", undefined, {}).finally(() => set(null))
              }
            >
              Sign out
            </button>
          </p>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const code = new FormData(e.currentTarget).get("code");
            try {
              set(await get<Session>("/auth/access-code", undefined, { code }));
              show(false);
            } catch {
              show(true);
            }
          }}
        >
          <small>PRIVATE WORKSPACE</small>
          <h1>Match review</h1>
          <label>
            Access code
            <input
              name="code"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && (
            <p role="alert">
              Unable to sign in. Check your access code or try again later.
            </p>
          )}
          <button>Enter Match Room</button>
        </form>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
