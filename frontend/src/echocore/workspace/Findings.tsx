import { useReading } from "../services/activity";
import { routeRequest } from "../services/transport";

import { get } from "../../api";
import { Table } from "../design-system/Data";
import type { Workspace } from "../services/device";

type Maps = {
  series: string;
  map: string;
  patch: string;
  start: number;
  rounds: number;
  casts: number;
  eliminations: number;
};
type Highlights = {
  player: string;
  series: string;
  map: string;
  round: number;
  time: number;
  event: string;
  multi: number;
  swing: number | null;
  clutch: boolean;
  rank: number;
  observations: {
    stage: string;
    alive: number;
    loadout: number;
    margin: number;
  }[];
};
type Historical = { maps: Maps[]; highlights: Highlights[]; reason: string };

export default function Findings({
  scope,
  device,
}: {
  scope?: string;
  device: Workspace;
}) {
  const { data: history, status } = useReading(
    scope ?? null,
    "Checking coverage…",
    (signal) => get<Historical>("/analysis/" + scope + "/tactics", signal),
  );
  return (
    <>
      {device.list && <DeviceHistory device={device} />}
      {scope ? (
        <section>
          {status}
          {history && <p>{history.reason}</p>}
          {history?.maps.length ? (
            <Table
              label="Selected historical maps"
              columns={[
                "Map",
                "UTC date",
                "Patch",
                "Rounds",
                "Casts",
                "Eliminations",
              ]}
            >
              {history.maps.map((x) => (
                <tr key={x.start}>
                  <td>{x.map}</td>
                  <td>{new Date(x.start).toISOString().slice(0, 10)}</td>
                  <td>{x.patch}</td>
                  <td>{x.rounds}</td>
                  <td>{x.casts}</td>
                  <td>{x.eliminations}</td>
                </tr>
              ))}
            </Table>
          ) : null}
          {history?.highlights.map((e) => (
            <details key={e.event}>
              <summary>
                {e.rank} points · {e.player} · {e.map} · round {e.round}
              </summary>
              <p>
                {e.multi} eliminations
                {e.clutch ? " + 2 for an observed last-player win" : ""}. Video
                time unavailable.{" "}
                {e.swing == null
                  ? "Round Swing withheld."
                  : "Round Swing " +
                    (e.swing > 0 ? "+" : "") +
                    (e.swing * 100).toFixed(1) +
                    " percentage points."}
              </p>
              <p>
                {new Date(e.time).toISOString()} · series {e.series} · event{" "}
                {e.event}
              </p>
              {e.observations.map((x) => (
                <p key={x.stage}>
                  {x.stage} · first team minus second · {x.alive} living players
                  · {x.loadout} loadout value · {x.margin} prior rounds
                </p>
              ))}
              <a href="#analysis/history">Open Match history</a>
            </details>
          ))}
        </section>
      ) : (
        !device.list && (
          <p>
            Tactical findings require recorded events.{" "}
            <a href="#analysis/overview">Review match summaries</a> or{" "}
            <a href="#settings/data">check access</a>.
          </p>
        )
      )}
    </>
  );
}
function DeviceHistory({ device }: { device: Workspace }) {
  const client = device.client;
  const { data, status } = useReading(
    client && device.list && !device.busy
      ? JSON.stringify([device.assignments, device.retained, device.query])
      : null,
    "Checking indexed rounds…",
    (signal) =>
      routeRequest(
        { origin: "device", client: client!, command: "phase7", input: {} },
        signal,
      ),
  );
  if (!device.list) return null;
  return (
    <section className="panel">
      <h2>On-device history</h2>
      <p>
        Current selection · observed rounds only. No video offset or validated
        swing. Review examples individually before drawing conclusions.
      </p>
      {!data?.groups ? (
        (status ?? (
          <p>
            Open the selected series in Match history to view its retained
            history.
          </p>
        ))
      ) : (
        <>
          <h3>
            Ranked rounds · {data.hits.length} of {data.ranked}
          </h3>
          <p>
            One point per elimination and two for a verified last-player win.
            Links open the start of the recorded round.
          </p>
          {data.hits.map((h, i) => (
            <p key={i}>
              <button onClick={() => device.visit(h.link)}>
                {h.points} points · {h.team} · {h.player} · {h.map} round{" "}
                {h.link.round}
              </button>{" "}
              {h.kills} eliminations {h.clutch ? "· last-player win" : ""}{" "}
              {h.clean ? "" : "· partial evidence"}
            </p>
          ))}
          <h3>
            Style and lineup history · {data.history.length} of {data.groups}
          </h3>
          <p>
            Calendar dates are shown because season boundaries are unverified.
            Only covered rounds count toward casts and losses after a numbers
            advantage. A loss is not evidence of a mistake.
          </p>
          <Table
            label="Recorded lineup history"
            columns={[
              "Date and map",
              "Team and lineup",
              "Coverage",
              "Casts per round",
              "Losses after advantage",
            ]}
          >
            {data.history.map((r, i) => (
              <tr key={i}>
                <td>
                  {r.date.slice(0, 10)} · {r.map} · {r.patch} · {r.side}
                </td>
                <td>
                  {r.team}
                  <details>
                    <summary>Lineup</summary>
                    {r.players.map((p, k) => (
                      <p key={k}>
                        {p} · {r.agents[k]}
                      </p>
                    ))}
                  </details>
                </td>
                <td>
                  {r.covered} / {r.rounds}
                </td>
                <td>
                  {r.covered ? (r.casts / r.covered).toFixed(2) : "Unknown"}
                </td>
                <td>
                  {r.advantages ? r.lost + " / " + r.advantages : "Unknown"}{" "}
                  {r.evidence.map((x) => (
                    <button key={x.round} onClick={() => device.visit(x)}>
                      Round {x.round}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </Table>
        </>
      )}
      <a href="#analysis/history">Match history</a>
    </section>
  );
}
