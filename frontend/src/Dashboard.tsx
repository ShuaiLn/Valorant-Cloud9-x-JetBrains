import { useEffect, useState, lazy, Suspense } from "react";
import { ChevronRight, Users, ArrowUpRight } from "lucide-react";
import { Feedback } from "./Access";
import { get } from "./api";
import type { Entry, Scope, Selection } from "./Explorer";
import { Plot, Table } from "./Shell";
const Chart = lazy(() => import("./Chart"));
type Rate = { wins: number; total: number; percent: number | null };
type Evidence = Omit<Entry, "maps"> & {
  result: string;
  maps: { name: string; won: boolean; rounds: Rate }[];
};
type TeamData = {
  team: string;
  rates: Record<string, Rate>;
  maps: Record<string, Rate>;
  loadout: { rounds: number; credits: number; mean: number | null };
  players: {
    name: string;
    kills: number;
    deaths: number;
    units: number;
    kd: number | null;
  }[];
  evidence: Evidence[];
  meetings: Evidence[];
};
type Report = { id: string; module: string; teams: TeamData[] };
const pc = (r?: Rate) =>
  r?.percent == null ? "Insufficient Data" : r.percent + "%";
const fact = (r?: Rate) =>
  r?.total ? pc(r) + " · " + r.wins + "/" + r.total : "Insufficient Data";
function Start({ selection }: { selection: Selection }) {
  const [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const teams = ["vct:LOUD", "vct:Team Vitality"];
  const available = teams.every((id) =>
    selection.catalog?.teams.some((t) => t.id === id),
  );
  return (
    <section className="panel start">
      <small className="eyebrow">Team comparison</small>
      <h2>Review recent form</h2>
      <p>
        Choose your team and an opponent to compare series, maps and round
        outcomes.
      </p>
      <a href="#explorer">
        <Users /> Open Team Explorer <ChevronRight />
      </a>
      {available && (
        <>
          <hr />
          <small className="eyebrow">Historical sample · VCT Reference</small>
          <h3>LOUD vs Team Vitality</h3>
          <button
            disabled={busy}
            className="primary"
            onClick={async () => {
              wait(true);
              try {
                selection.setScope(
                  await get<Scope>("/scopes/resolve", undefined, {
                    teams,
                    n: 5,
                    modules: ["Results"],
                  }),
                );
              } catch {
                fail(true);
              } finally {
                wait(false);
              }
            }}
          >
            {busy ? "Checking coverage…" : "Compare latest five"}
          </button>
        </>
      )}
      {error && (
        <Feedback error>Sample unavailable. Select a different team.</Feedback>
      )}
    </section>
  );
}
export function Dashboard({
  selection,
  detail,
}: {
  selection: Selection;
  detail: boolean;
}) {
  const { scope, catalog } = selection;
  const [data, save] = useState<Report>(),
    [error, fail] = useState(false),
    [tick, retry] = useState(0);
  const [index, select] = useState(0);
  const module = scope?.request.modules[index] ?? scope?.request.modules[0];
  const id = scope?.id;
  useEffect(() => {
    if (!id || !module) return;
    const ac = new AbortController();
    fail(false);
    get<Report>(
      "/analysis/" + id + "/overview?module=" + encodeURIComponent(module),
      ac.signal,
    )
      .then(save)
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [id, module, tick]);
  if (!scope) return <Start selection={selection} />;
  if (error)
    return (
      <Feedback error>
        Scope unavailable.{" "}
        <button onClick={() => retry((x) => x + 1)}>Retry</button>
      </Feedback>
    );
  if (!data || data.id !== scope.id || data.module !== module)
    return <Feedback>Loading verified outcomes…</Feedback>;
  const names = data.teams.map(
    (t) => catalog?.teams.find((x) => x.id === t.team)?.name ?? t.team,
  );
  const keys = Object.keys(data.teams[0].rates);
  const maps = Array.from(
    new Set(data.teams.flatMap((t) => Object.keys(t.maps))),
  );
  const series = data.teams.map((t, i) => ({
    name: names[i],
    values: keys.map((k) => t.rates[k].percent),
  }));
  const meetings = new Map<string, { row: Evidence; team: string }>();
  data.teams.forEach((t, i) =>
    t.meetings.forEach((row) => {
      if (!meetings.has(row.id)) meetings.set(row.id, { row, team: names[i] });
    }),
  );
  return (
    <div className="dash">
      <div className="record">
        <h2>Recent form</h2>
        {scope.request.modules.length > 1 && (
          <label>
            Sample preset
            <select
              value={module}
              onChange={(e) => select(e.target.selectedIndex)}
            >
              {scope.request.modules.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
        )}
        <a href={detail ? "#overview" : "#team"}>
          {detail ? "Overview" : "Team Intelligence"} <ArrowUpRight />
        </a>
      </div>
      <div className="pair">
        {data.teams.map((t, i) => (
          <section key={t.team} className="panel formcard">
            <small className="eyebrow">
              {i ? "Opponent" : "Own team"} · {t.evidence.length} selected
            </small>
            <h2>{names[i]}</h2>
            <small>
              {t.evidence.length
                ? t.evidence.at(-1)!.date + " – " + t.evidence[0].date
                : "No eligible dates"}
            </small>
            <dl>
              {keys.slice(0, 3).map((k) => (
                <div key={k}>
                  <dt>{k} won</dt>
                  <dd className={t.rates[k].total ? "" : "unknown"}>
                    {pc(t.rates[k])}
                  </dd>
                  <small>
                    {t.rates[k].wins} of {t.rates[k].total}
                  </small>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <Plot title="Win rates · %">
        <p className="caption">
          Derived from completed units · {module} · Each percentage uses its own
          denominator.
        </p>
        <div className="legend">
          {names.map((n, i) => (
            <strong key={i}>
              {i ? "◆" : "●"} {n}
            </strong>
          ))}
        </div>
        <div className="charts">
          <Suspense fallback={<Feedback>Loading chart…</Feedback>}>
            <Chart labels={keys} series={series} radar={detail} />
          </Suspense>
          <Table label="Win rates" columns={["Unit", ...names]}>
            {keys.map((k) => (
              <tr key={k}>
                <td>{k}</td>
                {data.teams.map((t) => (
                  <td key={t.team}>{fact(t.rates[k])}</td>
                ))}
              </tr>
            ))}
          </Table>
        </div>
        <small>
          Attack and defense use observed winning sides or GRID starting sides
          with the regulation change after 12 rounds. Unverified overtime sides
          are excluded. Radar requires all five rates.
        </small>
      </Plot>
      <Plot title="Map results">
        {maps.length ? (
          <Table label="Maps" columns={["Map", ...names]}>
            {maps.map((k) => (
              <tr key={k}>
                <td>{k}</td>
                {data.teams.map((t) => (
                  <td key={t.team}>{fact(t.maps[k])}</td>
                ))}
              </tr>
            ))}
          </Table>
        ) : (
          <Feedback>Insufficient Data</Feedback>
        )}
      </Plot>
      {names.length > 1 && (
        <Plot title="Head-to-head">
          <p className="caption">
            Direct meetings from either selected sample, counted once.
          </p>
          {meetings.size ? (
            [...meetings.values()].map(({ row, team }) => (
              <p key={row.id}>
                <a href={row.evidence} target="_blank" rel="noreferrer">
                  {row.date} · {row.names.join(" vs ")}
                </a>{" "}
                · {team} · {row.result}
              </p>
            ))
          ) : (
            <Feedback>No verified direct meetings in these samples.</Feedback>
          )}
        </Plot>
      )}
      <div className="pair">
        {data.teams.map((t, i) => (
          <section className="panel" key={t.team}>
            <h2>{names[i]} · Players</h2>
            <p className="caption">
              Verified kills and deaths across participating{" "}
              {t.evidence[0]?.source === "GRID Starter" ? "maps" : "series"}.
              K/D is undefined at zero deaths.
            </p>
            {t.players.length ? (
              <Table
                label={names[i] + " players"}
                columns={["Player", "Units", "Kills", "Deaths", "K/D"]}
              >
                {t.players.map((p, j) => (
                  <tr key={j}>
                    <td>{p.name}</td>
                    <td>{p.units}</td>
                    <td>{p.kills}</td>
                    <td>{p.deaths}</td>
                    <td>{p.kd ?? "Unknown"}</td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Feedback>
                Player statistics unavailable for this sample.
              </Feedback>
            )}
            <h3>Team loadout</h3>
            <p>
              {t.loadout.rounds
                ? t.loadout.mean +
                  " credits per round · " +
                  t.loadout.credits +
                  " credits / " +
                  t.loadout.rounds +
                  " complete freeze-time observations"
                : "Insufficient Data"}
            </p>
            <h3>Series evidence</h3>
            {t.evidence.map((m) => (
              <article key={m.id} className="sample">
                <a href={m.evidence} target="_blank" rel="noreferrer">
                  {m.date} · {m.names.join(" vs ")}
                </a>
                <small>
                  {m.event || "Competition unavailable"} · {m.source} ·{" "}
                  {m.version.slice(0, 10)} · {m.id}
                </small>
                <strong>{m.result}</strong>
                {m.maps.map((g, j) => (
                  <p key={j}>
                    {g.name} · {g.won ? "Win" : "Loss"} · {fact(g.rounds)}{" "}
                    rounds
                  </p>
                ))}
              </article>
            ))}
          </section>
        ))}
      </div>
      <p className="caption">
        Source links open the underlying evidence.{" "}
        <a
          href="https://vct-reference.com/dataset"
          target="_blank"
          rel="noreferrer"
        >
          VCT Reference
        </a>{" "}
        · GRID Starter and GRID Open Access where indicated.
      </p>
    </div>
  );
}
