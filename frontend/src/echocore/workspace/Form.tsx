import { FormResults } from "../intelligence/Match";
import { EvidenceLink } from "./EvidenceLink";
import { Choice } from "../design-system/controls";
import { resultRow } from "../selection/model";
import { useReading } from "../services/activity";
import { useState, lazy, Suspense } from "react";

import { preparedRead } from "../services/preparation";
import type { Entry, Selection } from "../selection/state";
import { Feedback, Plot, Table } from "../design-system/Data";
const Chart = lazy(() => import("../design-system/Chart"));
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
export function Dashboard({
  selection,
  detail,
}: {
  selection: Selection;
  detail: boolean;
}) {
  const { scope, catalog } = selection;
  const [index, select] = useState(0);
  const module = scope?.request.modules[index] ?? scope?.request.modules[0];
  const id = scope?.id;
  const { data, status } = useReading(
    id && module ? JSON.stringify([id, module]) : null,
    "Loading verified outcomes…",
    async (signal) => {
      const row = await preparedRead<Report>(
        scope!,
        "/analysis/" + id + "/overview?module=" + encodeURIComponent(module!),
        signal,
      );
      if (
        row.id !== id ||
        row.module !== module ||
        row.teams.length !== scope!.request.teams.length ||
        row.teams.some((t, i) => scope!.request.teams[i] !== t.team)
      )
        throw Error("409");
      return row;
    },
  );
  if (!scope || !module) return null;
  if (!data) return <div className="dash">{status}</div>;
  if (!data.teams.length)
    return <Feedback>No completed matches in this sample.</Feedback>;
  const names = data.teams.map(
    (t) => catalog?.teams.find((x) => x.id === t.team)?.name ?? "Selected team",
  );
  const keys = Object.keys(data.teams[0].rates).filter((k) =>
    data.teams.some((t) => t.rates[k]?.total),
  );
  const maps = Array.from(
    new Set(data.teams.flatMap((t) => Object.keys(t.maps))),
  );
  const series = data.teams.map((t, i) => ({
    name: names[i],
    values: keys.map((k) => t.rates[k].percent),
  }));
  const participants = Object.fromEntries(
    data.teams.map((t, i) => [t.team, names[i]]),
  );
  const meetings = new Map<string, { row: Evidence; team: string }>();
  data.teams.forEach((t, i) =>
    t.meetings.forEach((row) => {
      if (!meetings.has(row.id)) meetings.set(row.id, { row, team: t.team });
    }),
  );
  return (
    <section className="dash" aria-label="Historical results">
      <header>
        <h2>Recent form</h2>
        {scope.request.modules.length > 1 && (
          <Choice
            label="Sample preset"
            options={Object.fromEntries(
              scope.request.modules.map((v) => [v, v]),
            )}
            value={module}
            select={(v) => select(scope.request.modules.indexOf(v))}
          />
        )}
      </header>
      <div className="ec-form">
        {data.teams.map((team, i) => {
          const role =
            selection.roles?.[team.team] ??
            (scope.request.teams.length === 2 &&
            scope.request.teams[0] === team.team
              ? "own"
              : "opponent");
          const dates = team.evidence.map((m) => m.date).sort();
          return (
            <article key={team.team}>
              <small>
                {role === "own" ? "Own team" : "Opponent"} ·{" "}
                {team.evidence.length} selected
              </small>
              <h3>{names[i]}</h3>
              {!!dates.length && (
                <time>
                  {dates[0]}
                  {dates.at(-1) !== dates[0] && " – " + dates.at(-1)}
                </time>
              )}
              {!detail && (
                <FormResults
                  rows={team.evidence.map((m) => ({
                    date: m.date,
                    label: m.names.join(" vs "),
                    won:
                      m.result === "Win"
                        ? true
                        : m.result === "Loss"
                          ? false
                          : null,
                  }))}
                />
              )}
              <dl>
                {keys.slice(0, 3).map((k) =>
                  team.rates[k]?.total ? (
                    <div key={k}>
                      <dt>{k.slice(0, 1).toUpperCase() + k.slice(1)} won</dt>
                      <dd>{pc(team.rates[k])}</dd>
                      <small>
                        {team.rates[k].wins} of {team.rates[k].total}
                      </small>
                    </div>
                  ) : null,
                )}
              </dl>
            </article>
          );
        })}
      </div>
      {!!keys.length && (
        <Plot title="Win rates">
          <div className="charts">
            <Suspense fallback={<Feedback>Loading chart…</Feedback>}>
              <Chart
                labels={keys}
                series={series}
                radar={detail && keys.length === 5}
              />
            </Suspense>
            <Table label="Win rates" columns={["Unit", ...names]}>
              {keys.map((k) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  {data.teams.map((t) => (
                    <td key={t.team}>{fact(t.rates[k])}</td>
                  ))}
                </tr>
              ))}
            </Table>
          </div>
          <small>
            Each rate uses completed units in {module}. Side rates use recorded
            winners or the starting side and the regulation switch after 12
            rounds. Unverified overtime sides are excluded.
          </small>
        </Plot>
      )}
      {!!maps.length && (
        <Table label="Map results" columns={["Map", ...names]}>
          {maps.map((k) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              {data.teams.map((t) => (
                <td key={t.team}>{fact(t.maps[k])}</td>
              ))}
            </tr>
          ))}
        </Table>
      )}
      {!!meetings.size && names.length > 1 && (
        <details>
          <summary>Direct encounters · {meetings.size}</summary>
          {[...meetings.values()].map(({ row, team }) => (
            <div key={row.id} className="ec-evidence-row">
              <EvidenceLink
                scope={scope}
                refData={row}
                target={{
                  kind: "encounter",
                  owner: { team, module },
                  result: row.result,
                  names: participants,
                  roles: selection.roles,
                }}
              />
              <small>
                {row.source} · {participants[team]} · {row.result}
              </small>
            </div>
          ))}
        </details>
      )}
      {data.teams.map((t, i) => (
        <details key={t.team} open={detail || undefined}>
          <summary>{names[i]} · Players and series evidence</summary>
          {!!t.players.length && (
            <Table
              label={names[i] + " players"}
              columns={[
                "Player",
                t.evidence[0]?.source === "GRID Starter" ? "Maps" : "Series",
                "Kills",
                "Deaths",
                "K/D",
              ]}
            >
              {t.players.map((person, j) => (
                <tr key={j}>
                  <th scope="row">{person.name}</th>
                  <td>{person.units}</td>
                  <td>{person.kills}</td>
                  <td>{person.deaths}</td>
                  <td>{person.kd ?? "—"}</td>
                </tr>
              ))}
            </Table>
          )}
          {t.loadout.rounds > 0 && t.loadout.mean != null && (
            <p>
              Team loadout · {t.loadout.mean} credits per round ·{" "}
              {t.loadout.credits} credits across {t.loadout.rounds} complete
              freeze-time observations
            </p>
          )}
          {t.evidence.map((m) => {
            const entry = scope.teams[t.team]?.modules[module]?.selected.find(
              (row) => row.id === m.id,
            );
            return (
              <article key={m.id} className="ec-evidence-row">
                <EvidenceLink
                  scope={scope}
                  refData={m}
                  target={{
                    kind: "series",
                    owner: { team: t.team, module },
                    result: m.result,
                    names: participants,
                    roles: selection.roles,
                  }}
                />
                <small>
                  {[m.event, m.source, m.result].filter(Boolean).join(" · ")}
                </small>
                {entry?.maps?.length
                  ? entry.maps.map((g) => (
                      <p key={g.id}>{resultRow(g, entry.names).label}</p>
                    ))
                  : m.maps.map((g, j) => (
                      <p key={j}>
                        {g.name} · {g.won ? "Win" : "Loss"} · {fact(g.rounds)}{" "}
                        rounds
                      </p>
                    ))}
              </article>
            );
          })}
        </details>
      ))}
      <small>
        Review dated records above. Data sources include ·{" "}
        <a
          href="https://vct-reference.com/dataset"
          target="_blank"
          rel="noreferrer"
        >
          VCT Reference
        </a>{" "}
        · GRID Starter and GRID Open Access where indicated.
      </small>
    </section>
  );
}
