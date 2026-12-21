import { Picker } from "../design-system/Picker";
import { routeRequest } from "../services/transport";
import { useEffect, useState } from "react";
import { Table } from "../design-system/Data";
import type { Workspace } from "../services/device";
import type { Observations } from "../../phase7";

export default function Rehearsal({ device }: { device: Workspace }) {
  const { reference, client } = device;
  const [data, set] = useState<Observations | null>();
  useEffect(() => {
    if (!client || !reference) return;
    const ac = new AbortController();
    routeRequest(
      { origin: "device", client, command: "phase7", input: {} },
      ac.signal,
    )
      .then((result) => {
        if (ac.signal.aborted) return;
        const windows = result.windows.filter(
          (w) =>
            w.sid === reference.sid &&
            w.mapId === reference.mapId &&
            w.round === reference.round &&
            w.steps.some((step) => step.index === reference.index),
        );
        set(windows.length ? { ...result, windows } : null);
      })
      .catch(() => {
        if (!ac.signal.aborted) set(null);
      });
    return () => ac.abort();
  }, [reference, client]);
  return (
    <>
      {data ? (
        <SequenceRehearsal data={data} device={device} />
      ) : data === null ? (
        <p>
          No verified multi-player cast sequence includes this observation.
          Select another recorded cast.
        </p>
      ) : (
        <p role="status">Checking recorded timing…</p>
      )}
    </>
  );
}
import { shiftInterval } from "../../phase7";

export function SequenceRehearsal({
  data,
  device,
}: {
  data: Observations;
  device: Workspace;
}) {
  const [index, select] = useState(0);
  const [from, choose] = useState(1);
  const [shift, adjust] = useState(0);
  const [limit, deadline] = useState(5);
  const window = data.windows[index];
  const offsets = window && shiftInterval(window.steps, from, shift);
  const seconds = (t: number) => (t / 1000).toFixed(3) + " s";
  const status = (times: number[]) =>
    times.filter((t) => t <= 1000 * limit).length + " of " + times.length;
  return (
    <section aria-label="Recorded sequence rehearsal">
      <h3>Rehearse an observed sequence</h3>
      <p>
        {data.eligibleWindows} of {data.teamRounds} selected team-rounds include
        a timed sequence with multiple teammates. One example per round, up to
        eight consecutive casts in the same phase and segment within 20 seconds.
        Tied or missing times exclude the round.
      </p>
      {window && (
        <>
          <p>
            Showing {data.windows.length} examples, most recent first. Times are
            relative to the first cast. The edit moves the chosen step and all
            later steps together, on this device only. No cast legality,
            placement, intent or outcome is inferred.
          </p>
          <label>
            Observed sequence
            <Picker
              value={index}
              choose={(picked, position) => {
                select(+picked);
                choose(1);
                adjust(0);
              }}
            >
              {data.windows.map((w, i) => (
                <option key={i} value={i}>
                  {w.date.slice(0, 10)} · {w.team} · {w.map} · {w.side} · round{" "}
                  {w.round}
                </option>
              ))}
            </Picker>
          </label>
          <p>
            {window.team} · {window.map} · {window.patch} · {window.side} ·{" "}
            {window.phase} · {window.participants} participants · first cast{" "}
            {seconds(window.elapsed)} after freeze time.
          </p>
          <div className="record">
            <label>
              Shift from step
              <Picker
                value={from}
                choose={(picked, position) => {
                  choose(+picked);
                  adjust(0);
                }}
              >
                {window.steps.slice(1).map((c, i) => (
                  <option key={i} value={i + 1}>
                    {i + 2} · {c.ability}
                  </option>
                ))}
              </Picker>
            </label>
            <label>
              Timing edit · {shift / 1000} s
              <input
                type="range"
                min={-20000}
                max={20000}
                step={250}
                value={shift}
                onChange={(e) => adjust(+e.target.value)}
              />
            </label>
            <label>
              Review by {limit} s
              <input
                type="range"
                min={1}
                max={20}
                value={limit}
                onChange={(e) => deadline(+e.target.value)}
              />
            </label>
            <button type="button" onClick={() => adjust(0)}>
              Reset timing
            </button>
          </div>
          <p role="status">
            Steps by {limit} s · observed{" "}
            {status(window.steps.map((c) => c.ms))} ·{" "}
            {offsets
              ? "hypothetical " + status(offsets)
              : "Edit withheld. Preserve the recorded order within 20 seconds."}
          </p>
          <Table
            label="Observed and hypothetical timings"
            columns={["Observed cast", "Recorded", "Hypothetical"]}
          >
            {window.steps.map((c, i) => (
              <tr key={c.index}>
                <td>
                  <button
                    onClick={() =>
                      device.visit({
                        sid: window.sid,
                        mapId: window.mapId,
                        round: window.round,
                        index: c.index,
                      })
                    }
                  >
                    Open step {i + 1} · {c.player} · {c.ability} ·{" "}
                    {c.agent || "Agent unknown"} ·{" "}
                    {c.priorReady
                      ? "Prior ready evidence"
                      : "Availability unknown"}
                  </button>
                </td>
                <td>{seconds(c.ms)}</td>
                <td>{offsets ? seconds(offsets[i]) : "Withheld"}</td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </section>
  );
}
