import { useState, useEffect, useRef } from "react";
import type { Job } from "./Activity";
import { get } from "./api";
import { Table } from "./Shell";
import { priceVersion, quote } from "./prices";
import "./lab.css";
import { PracticePanel } from "./PracticePanel";

type Slot = {
  player: string;
  agent: string;
  role: string;
  alive: boolean;
  credits: number;
  armor: number;
  health: number;
  region: string | null;
  initial: string | null;
  substitute: string | null;
  items: string[];
  active: string | null;
  charges: Record<string, number>;
};
function example() {
  return {
    team: "Blue",
    opponent: "Red",
    reference: new Date().toISOString().slice(0, 10),
    map: "Practice",
    layout: "Manual",
    patch: "11.00",
    side: "attack",
    phase: "active",
    spike: "dropped",
    carrier: null as string | null,
    remaining: 20,
    score: [0, 0],
    context: "Timing exercise",
    buy: null as string | null,
    outcomes: [] as string[],
    cue: [3, 10],
    reservations: [] as {
      slot: number;
      ability: string;
      delay: number;
      jitter: number;
    }[],
    lineup: Array.from({ length: 10 }, (_, i): Slot => ({
      player: "Slot " + (i + 1),
      role: "Unassigned",
      agent: "Unknown",
      alive: true,
      health: 100,
      credits: 800,
      armor: 0,
      region: null,
      initial: null,
      items: [],
      active: null,
      charges: {},
      substitute: null,
    })),
  };
}
type State = ReturnType<typeof example>;
type Summary = { id: string; root: string; created: string };
type Version = {
  version: string;
  root: string;
  state: State;
  changes: string[];
};
type Run = {
  id: string;
  state: string;
  root: string;
  version: string;
  horizon: number;
  seed: number;
  requested: number;
  completed: number;
  readiness?: {
    assumption: string;
    curve: number[];
    coordinated?: number[] | null;
    sensitivity?: {
      request: number;
      slot: number;
      ability: string;
      offset: number;
      earliest: number;
      latest: number;
    }[];
    earliest: number | null;
    certain: number | null;
    conflicts: {
      slot: number;
      ability: string;
      short: number;
      inactive: boolean;
    }[];
  } | null;
  censored: number;
  rejected: number;
  remaining: number;
  reason: string;
  changes: string[];
  alternatives: {
    name: string;
    count: number;
    error: number;
    interval: number[];
    trace: {
      time: number;
      kind: string;
      actor: string;
      ability?: string;
      count?: number;
      remaining?: number;
    }[];
  }[];
};
type Model = {
  task: string;
  series: number;
  target: string;
  rows: number;
  reason: string;
  cut: string;
  version: string;
  horizon: string;
  validation: string;
};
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
const failed = (e: unknown) =>
  ({
    "403": "Permission unavailable.",
    "409": "Versions or run settings do not match.",
    "422":
      "Check player identities, life, inventory, custody, scores and clock bounds.",
    "429": "Budget paused. Review resource capacity.",
    "410": "This version has expired.",
  })[(e as Error).message] ||
  "Unable to read this version. Check access and retry.";
const terminal = ["COMPLETED", "FAILED", "PARTIALLY_COMPLETED", "CANCELLED"];
function Evidence({ scope }: { scope?: string }) {
  const [models, set] = useState<Model[]>([]),
    [history, read] = useState<Historical>(),
    [error, report] = useState(""),
    [task, choose] = useState("round");
  useEffect(() => {
    const c = new AbortController();
    get<Model[]>("/models/all/validation", c.signal)
      .then(set)
      .catch((e) => {
        if (!c.signal.aborted) report(failed(e));
      });
    if (scope)
      get<Historical>("/analysis/" + scope + "/tactics", c.signal)
        .then(read)
        .catch((e) => {
          if (!c.signal.aborted) report(failed(e));
        });
    return () => c.abort();
  }, [scope]);
  const m = models.find((x) => x.task === task);
  return (
    <section className="panel">
      <h2>Evidence and validation</h2>
      {error && <p role="alert">{error}</p>}
      <label>
        Prediction task{" "}
        <select value={task} onChange={(e) => choose(e.target.value)}>
          {models.map((x) => (
            <option key={x.task} value={x.task}>
              {x.task}
            </option>
          ))}
        </select>
      </label>
      {m && (
        <>
          <h3>
            {m.target} · {m.validation}
          </h3>
          <p>
            {m.cut} → {m.horizon}. {m.reason}.{" "}
            {task === "landing" &&
              "Historical feasibility record only. Landing prediction is outside the current scope."}
          </p>
          <small>
            {m.version} · {m.rows} eligible observations across {m.series}{" "}
            series · local research cohort only
          </small>
        </>
      )}
      <h3>Observed highlights</h3>
      {!scope ? (
        <p>
          Choose a historical scope in <a href="#explorer">Team Explorer</a>.
        </p>
      ) : (
        <p>{history?.reason ?? "Checking coverage…"}</p>
      )}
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
            {e.clutch ? " + 2 for an observed last-player win" : ""}. Video time
            unavailable.{" "}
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
              {x.stage} · first team minus second · {x.alive} living players ·{" "}
              {x.loadout} loadout value · {x.margin} prior rounds
            </p>
          ))}
          <a href="#match">Open Match Center</a>
        </details>
      ))}
    </section>
  );
}
function Playback({ runs }: { runs: Run[] }) {
  const [t, seek] = useState(0),
    [playing, play] = useState(false),
    [speed, setSpeed] = useState(1),
    [tab, show] = useState(0);
  const end = Math.max(...runs.map((r) => r.horizon)),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  useEffect(() => {
    if (!playing) return;
    if (t >= end || motion.matches) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(t + 1), 1000 / speed);
    return () => clearTimeout(timer);
  }, [t, playing, speed, end, motion.matches]);
  return (
    <section className="panel">
      <h2>Timing rehearsal · {t} s</h2>
      <p>
        Cue and response delays use discrete uniform draws. Only the first
        example in each group is shown.
      </p>
      <div className="record">
        <button
          disabled={motion.matches}
          onClick={() => {
            if (t >= end) seek(0);
            play(!playing);
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
        <button
          onClick={() => {
            play(false);
            seek(Math.max(0, t - 1));
          }}
        >
          Back 1 s
        </button>
        <button
          onClick={() => {
            play(false);
            seek(Math.min(end, t + 1));
          }}
        >
          Step 1 s
        </button>
        <label>
          Speed{" "}
          <select value={speed} onChange={(e) => setSpeed(+e.target.value)}>
            {[0.5, 1, 2].map((x) => (
              <option key={x} value={x}>
                {x}×
              </option>
            ))}
          </select>
        </label>
        <input
          aria-label="Elapsed simulation time"
          type="range"
          min={0}
          max={end}
          value={t}
          onChange={(e) => {
            play(false);
            seek(+e.target.value);
          }}
        />
      </div>
      {runs.length > 1 && (
        <div className="tabs">
          {["Baseline", "Alternative"].map((label, i) => (
            <button
              key={label}
              aria-pressed={tab === i}
              onClick={() => show(i)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="panes">
        {runs.map((run, i) => (
          <article key={run.id} className={i === tab ? "chosen" : ""}>
            <h3>
              {i ? "Alternative" : "Baseline"} · {run.version.slice(0, 8)}
            </h3>
            <p>
              {run.completed} of {run.requested} draws · seed {run.seed} ·{" "}
              {run.horizon} s · {run.rejected} rejected · {run.censored}{" "}
              censored
            </p>
            {run.alternatives.map((a) => (
              <div key={a.name}>
                <strong>
                  {a.name} · {a.count} draws
                </strong>
                <meter
                  min={0}
                  max={run.completed}
                  value={a.count}
                  aria-label={a.name}
                />
                <p>
                  Sampling error {a.error.toFixed(3)} · Wilson interval{" "}
                  {a.interval.map((n) => n.toFixed(3)).join(" – ")}
                </p>
                {a.trace.map((x, j) => (
                  <p key={j}>
                    {x.time > t
                      ? "Pending"
                      : x.kind === "cue"
                        ? "Cue sent"
                        : x.kind === "reserved"
                          ? "Reserved " +
                            x.count +
                            " × " +
                            x.ability +
                            " (" +
                            x.remaining +
                            " left)"
                          : "Unavailable · " + x.ability}{" "}
                    · {x.actor} at {x.time} s
                  </p>
                ))}
              </div>
            ))}
            {run.readiness && (
              <section aria-label="Reservation feasibility">
                <h4>Reservation feasibility</h4>
                <p>{run.readiness.assumption}</p>
                {run.readiness.conflicts.length ? (
                  run.readiness.conflicts.map((c) => (
                    <p key={c.slot + "-" + c.ability}>
                      Slot {c.slot} · {c.ability} ·{" "}
                      {c.inactive
                        ? "participant unavailable"
                        : "short by " +
                          c.short +
                          " charge" +
                          (c.short === 1 ? "" : "s")}
                    </p>
                  ))
                ) : (
                  <>
                    <p>
                      Exact share ready by {Math.min(t, run.horizon)} s ·{" "}
                      {(
                        (run.readiness.curve[
                          Math.min(Math.floor(t), run.horizon)
                        ] ?? 0) * 100
                      ).toFixed(1)}
                      %
                    </p>
                    <meter
                      min={0}
                      max={1}
                      value={
                        run.readiness.curve[
                          Math.min(Math.floor(t), run.horizon)
                        ] ?? 0
                      }
                      aria-label="Exact completion under manual assumptions"
                    />
                    {run.readiness.coordinated && (
                      <p>
                        All ready by this cutoff and within one second of each
                        other ·{" "}
                        {(
                          100 *
                          run.readiness.coordinated[
                            Math.min(Math.floor(t), run.horizon)
                          ]
                        ).toFixed(1)}
                        %
                      </p>
                    )}
                    {!!run.readiness.sensitivity?.length && (
                      <details>
                        <summary>Timing sensitivity at {run.horizon} s</summary>
                        <p>
                          Share of schedules ready by the deadline when only one
                          offset is fixed. Every other offset and the shared
                          call retain their original ranges.
                        </p>
                        {run.readiness.sensitivity.map((x) => (
                          <p key={x.request}>
                            Request {x.request} · slot {x.slot} · {x.ability} ·
                            zero offset {(100 * x.earliest).toFixed(1)}% ·{" "}
                            {x.offset} s offset {(100 * x.latest).toFixed(1)}%
                          </p>
                        ))}
                      </details>
                    )}
                    <p>
                      First possible ·{" "}
                      {run.readiness.earliest === null
                        ? "outside this window"
                        : run.readiness.earliest + " s"}
                      <br />
                      All allowed delays covered ·{" "}
                      {run.readiness.certain === null
                        ? "outside this window"
                        : run.readiness.certain + " s"}
                    </p>
                  </>
                )}
              </section>
            )}
            <p>{run.reason}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
import type { Workspace } from "./Device";
import type { Observations } from "./phase7";

import { shiftInterval } from "./phase7";

function SequenceRehearsal({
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
            <select
              value={index}
              onChange={(e) => {
                select(+e.target.value);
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
            </select>
          </label>
          <p>
            {window.team} · {window.map} · {window.patch} · {window.side} ·{" "}
            {window.phase} · {window.participants} participants · first cast{" "}
            {seconds(window.elapsed)} after freeze time.
          </p>
          <div className="record">
            <label>
              Shift from step
              <select
                value={from}
                onChange={(e) => {
                  choose(+e.target.value);
                  adjust(0);
                }}
              >
                {window.steps.slice(1).map((c, i) => (
                  <option key={i} value={i + 1}>
                    {i + 2} · {c.ability}
                  </option>
                ))}
              </select>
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

function DeviceHistory({ device }: { device: Workspace }) {
  const [data, update] = useState<Observations>();
  const [message, tell] = useState("");
  useEffect(() => {
    const c = device.client;
    update(undefined);
    tell("");
    if (!c || !device.list || device.busy) return;
    const ac = new AbortController();
    c.call<Observations>("phase7", {}, ac.signal)
      .then((v) => {
        if (!ac.signal.aborted) update(v);
      })
      .catch(() => {
        if (!ac.signal.aborted)
          tell("Reopen the authorized selection in Team Explorer.");
      });
    return () => ac.abort();
  }, [device.client, device.list, device.busy, device.assignments]);
  if (!device.list) return null;
  return (
    <section className="panel">
      <h2>On-device history</h2>
      <p>
        Team Explorer selection · observed rounds only. No video offset or
        validated swing. Review examples individually before drawing
        conclusions.
      </p>
      {!data?.groups ? (
        <p>
          {message ||
            "Open the selected series in Match Center to view its retained history."}
        </p>
      ) : (
        <>
          <SequenceRehearsal data={data} device={device} />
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
      <a href="#match">Match Center</a>
    </section>
  );
}
export default function Lab({
  scope,
  jobs,
  refresh,
  device,
}: {
  device: Workspace;
  scope?: string;
  jobs: Job[];
  refresh: () => Promise<void>;
}) {
  const [state, set] = useState(example),
    [v, freeze] = useState<Version>(),
    [versions, list] = useState<Summary[]>([]),
    [busy, wait] = useState(false),
    [message, notify] = useState(""),
    [seed, seedSet] = useState(7103),
    [horizon, limit] = useState(6),
    [budget, size] = useState(64),
    [id, follow] = useState(""),
    [run, show] = useState<Run>(),
    [base, pin] = useState<Run>(),
    [delta, compare] = useState(""),
    [examples, examplesSet] = useState<Maps[]>([]),
    [tier, filter] = useState(1);
  const pending = useRef<string>("");
  function patch(change: Partial<State>) {
    set({ ...state, ...change });
    follow("");
    show(undefined);
    compare("");
    examplesSet([]);
    notify("Unsaved hypothetical edits");
  }
  function slot(i: number, change: Partial<Slot>) {
    patch({
      lineup: state.lineup.map((p, k) => (i === k ? { ...p, ...change } : p)),
    });
  }
  async function action(fn: () => Promise<void>) {
    wait(true);
    notify("");
    try {
      await fn();
    } catch (e) {
      notify(failed(e));
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    get<Summary[]>("/scenarios")
      .then(list)
      .catch((e) => notify(failed(e)));
  }, []);
  const job = jobs.find((j) => j.id === id);
  useEffect(() => {
    if (!id) return;
    const c = new AbortController();
    get<Run>("/simulations/" + id, c.signal)
      .then((x) => {
        show(x);
        notify(x.state.replaceAll("_", " "));
      })
      .catch((e) => {
        if (!c.signal.aborted) notify(failed(e));
      });
    return () => c.abort();
  }, [id, job?.state, job?.completed]);
  const dirty = !v || JSON.stringify(state) !== JSON.stringify(v.state);
  const save = () =>
    action(async () => {
      const r = await get<Version>(
        v ? "/scenarios/" + v.root + "/versions" : "/scenarios",
        undefined,
        { snapshot: state, parent: v?.version },
      );
      freeze(r);
      set(r.state);
      notify("Saved version " + r.version.slice(0, 8));
      list(await get<Summary[]>("/scenarios"));
    });
  function reset(x?: Version) {
    freeze(x);
    set(x?.state ?? example());
    follow("");
    show(undefined);
    compare("");
    examplesSet([]);
    notify("");
    if (!x) pin(undefined);
  }
  const runNow = () =>
    action(async () => {
      if (!v) return;
      const p = {
        version: v.version,
        seed,
        horizon,
        budget,
        mode: "manual-timing",
      };
      const k = JSON.stringify(p);
      if (!pending.current.startsWith(k))
        pending.current = k + crypto.randomUUID();
      const r = await get<{ id: string; state: string }>(
        "/simulations",
        undefined,
        { ...p, request_key: pending.current.slice(k.length) },
      );
      pending.current = "";
      show(undefined);
      compare("");
      follow(r.id);
      await refresh();
      notify(r.state);
    });
  const fields = [
    "team",
    "opponent",
    "map",
    "layout",
    "patch",
    "context",
    "buy",
  ] as const;
  const changed = v
    ? Object.keys(state).filter(
        (k) =>
          JSON.stringify(state[k as keyof State]) !==
          JSON.stringify(v.state[k as keyof State]),
      )
    : [];
  const slots = state.lineup;
  const requests = state.reservations ?? [];
  const options = slots.slice(0, 5).flatMap((p, i) =>
    Object.keys(p.charges)
      .filter(Boolean)
      .map((ability) => ({ slot: i + 1, ability })),
  );
  const assign = (i: number, change: Partial<State["reservations"][number]>) =>
    patch({
      reservations: requests.map((r, j) => (i === j ? { ...r, ...change } : r)),
    });
  const registered = (r: State["reservations"][number]) =>
    options.findIndex((o) => r.slot === o.slot && r.ability === o.ability);
  const invalid =
    requests.some((r) => registered(r) < 0) ||
    state.cue[0] > state.cue[1] ||
    state.cue[1] > state.remaining ||
    horizon > state.remaining ||
    new Set(slots.map((p) => p.player.toLowerCase())).size !== 10 ||
    state.team === state.opponent ||
    slots.some(
      (p) =>
        Object.keys(p.charges).some((name) => !name.trim()) ||
        p.alive !== p.health > 0 ||
        (p.active && !p.items.includes(p.active)),
    ) ||
    (state.spike === "carried" && !state.carrier);
  return (
    <div className="coach lab">
      <section className="panel">
        <div className="big">
          <h2>Scenario studio</h2>
          <strong>Hypothetical · offline</strong>
        </div>
        <p>
          Set a cue window for a practice call. Compare how often the cue
          arrives by your deadline or compare coordinated charge reservations.
          Use original practice inputs only. Local research comparisons below
          run separately from these saved exercises.
        </p>
        <div className="record">
          <label>
            Saved versions{" "}
            <select
              value={v?.version ?? ""}
              disabled={busy}
              onChange={(e) => {
                const pick = versions.find((x) => x.id === e.target.value);
                if (!pick) reset();
                else
                  action(async () =>
                    reset(
                      await get<Version>(
                        "/scenarios/" + pick.root + "/versions/" + pick.id,
                      ),
                    ),
                  );
              }}
            >
              <option value="">New scenario</option>
              {versions.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.id.slice(0, 8)} · {new Date(x.created).toLocaleString()}
                </option>
              ))}
            </select>
          </label>
          <button onClick={() => reset(v)}>Reset edits</button>
          <button onClick={() => reset()}>New scenario</button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <fieldset disabled={busy}>
            <legend>Practice assumptions</legend>
            <div className="fields">
              {fields.map((k) => (
                <label key={k}>
                  {k}
                  <input
                    required={k !== "buy"}
                    maxLength={48}
                    value={state[k] ?? ""}
                    onChange={(e) => patch({ [k]: e.target.value })}
                  />
                </label>
              ))}
              <label>
                Reference date
                <input
                  required
                  disabled={!!v}
                  type="date"
                  value={state.reference}
                  onChange={(e) => patch({ reference: e.target.value })}
                />
              </label>
              <label>
                Side
                <select
                  value={state.side}
                  onChange={(e) =>
                    patch({ side: e.target.value, carrier: null })
                  }
                >
                  <option>attack</option>
                  <option>defense</option>
                </select>
              </label>
              <label>
                Spike
                <select
                  value={state.spike}
                  onChange={(e) =>
                    patch({
                      spike: e.target.value,
                      carrier: null,
                      phase:
                        e.target.value === "planted" ? "post-plant" : "active",
                    })
                  }
                >
                  <option>dropped</option>
                  <option>planted</option>
                  <option>carried</option>
                </select>
              </label>
              {state.spike === "carried" && (
                <label>
                  Carrier
                  <select
                    value={state.carrier ?? ""}
                    onChange={(e) => patch({ carrier: e.target.value })}
                  >
                    <option value="">Select attacker</option>
                    {slots
                      .filter(
                        (p, i) =>
                          p.alive && i < 5 === (state.side === "attack"),
                      )
                      .map((p, i) => (
                        <option key={i}>{p.player}</option>
                      ))}
                  </select>
                </label>
              )}
              <label>
                Remaining seconds
                <input
                  required
                  type="number"
                  min={1}
                  max={state.phase === "active" ? 100 : 45}
                  value={state.remaining}
                  onChange={(e) => patch({ remaining: +e.target.value })}
                />
              </label>
              {["Team score", "Opponent score"].map((s, i) => (
                <label key={s}>
                  {s}
                  <input
                    type="number"
                    required
                    min={0}
                    max={99}
                    value={state.score[i]}
                    onChange={(e) =>
                      patch({
                        score: state.score.map((x, k) =>
                          k === i ? +e.target.value : x,
                        ),
                      })
                    }
                  />
                </label>
              ))}
              <label>
                Prior rounds · W or L
                <input
                  maxLength={12}
                  pattern="[WL]*"
                  value={state.outcomes
                    .map((x) => (x === "win" ? "W" : "L"))
                    .join("")}
                  onChange={(e) => {
                    if (/^[WL]*$/i.test(e.target.value))
                      patch({
                        outcomes: [...e.target.value.toUpperCase()].map((x) =>
                          x === "W" ? "win" : "loss",
                        ),
                      });
                  }}
                />
              </label>
              {["Earliest cue", "Latest cue"].map((s, i) => (
                <label key={s}>
                  {s} (s)
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={state.cue[i]}
                    onChange={(e) =>
                      patch({
                        cue: state.cue.map((x, k) =>
                          k === i ? +e.target.value : x,
                        ),
                      })
                    }
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <details>
            <summary>
              Lineups and equipment · {slots.filter((p) => p.alive).length}{" "}
              alive · {state.phase}
            </summary>
            <p>
              Regions are hypothetical. No verified placement. Catalog{" "}
              {priceVersion}. Price references do not confirm possession or a
              purchase.
            </p>
            {slots.map((p, i) => (
              <fieldset key={i} disabled={busy}>
                <legend>
                  {i < 5 ? state.team : state.opponent} · slot {i + 1}
                </legend>
                <div className="fields">
                  {(
                    [
                      "player",
                      "agent",
                      "role",
                      "substitute",
                      "initial",
                      "region",
                      "active",
                    ] as const
                  ).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        value={p[k] ?? ""}
                        maxLength={48}
                        required={["player", "agent", "role"].includes(k)}
                        onChange={(e) =>
                          slot(i, {
                            [k]:
                              e.target.value ||
                              (["player", "agent", "role"].includes(k)
                                ? ""
                                : null),
                          })
                        }
                      />
                    </label>
                  ))}
                  {(["credits", "health", "armor"] as const).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        required
                        value={p[k]}
                        type="number"
                        min={0}
                        max={{ credits: 9000, health: 100, armor: 50 }[k]}
                        onChange={(e) =>
                          slot(i, {
                            [k]: +e.target.value,
                            ...(k === "health"
                              ? { alive: +e.target.value > 0 }
                              : {}),
                          })
                        }
                      />
                    </label>
                  ))}
                  <label>
                    Items · comma separated
                    <input
                      value={p.items.join(",")}
                      onChange={(e) =>
                        slot(i, {
                          items: e.target.value
                            ? e.target.value.split(",")
                            : [],
                        })
                      }
                    />
                  </label>
                  {Object.entries(p.charges).map(([name, n], j) => {
                    function replaceCharge(key: string, value: number) {
                      const entries = Object.entries(p.charges);
                      if (
                        entries.some(([other], k) => k !== j && other === key)
                      )
                        return;
                      entries[j] = [key, value];
                      slot(i, { charges: Object.fromEntries(entries) });
                    }
                    const price = quote(state.patch, name, p.agent);
                    return (
                      <div key={j}>
                        <label>
                          Ability {j + 1}
                          <input
                            value={name}
                            maxLength={48}
                            onChange={(e) => replaceCharge(e.target.value, n)}
                          />
                        </label>
                        <label>
                          Charges
                          <input
                            type="number"
                            min={0}
                            max={10}
                            value={n}
                            onChange={(e) =>
                              replaceCharge(name, +e.target.value)
                            }
                          />
                        </label>
                        <small>
                          {price
                            ? price.credits + " credits · " + price.basis
                            : "Price unverified"}
                        </small>
                        <button
                          type="button"
                          onClick={() =>
                            slot(i, {
                              charges: Object.fromEntries(
                                Object.entries(p.charges).filter(
                                  ([key]) => key !== name,
                                ),
                              ),
                            })
                          }
                        >
                          Remove ability {j + 1}
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    disabled={
                      Object.keys(p.charges).length >= 6 ||
                      Object.keys(p.charges).includes("")
                    }
                    onClick={() =>
                      slot(i, { charges: { ...p.charges, "": 0 } })
                    }
                  >
                    Add ability
                  </button>
                </div>
                {p.items.map((item, j) => {
                  const q = quote(state.patch, item);
                  return (
                    <small key={j}>
                      {item} ·{" "}
                      {q
                        ? q.credits + " credits · " + q.basis
                        : "No verified price"}{" "}
                    </small>
                  );
                })}
              </fieldset>
            ))}
          </details>
          <details>
            <summary>
              Coordinate ability reservations · {requests.length} planned
            </summary>
            <p>
              Enter abilities and charges for slots 1–5 above. Each request
              follows the same call, plus its own delay and a random offset from
              zero to the specified maximum. Simultaneous requests share the
              available charges. Missing charges or a downed player stop the
              plan. This checks resources only. No cast, cooldown or placement
              is inferred.
            </p>
            {requests.map((r, i) => (
              <fieldset key={i}>
                <legend>Request {i + 1}</legend>
                <div className="record">
                  <label>
                    Participant and ability
                    <select
                      value={registered(r)}
                      onChange={(e) => assign(i, options[+e.target.value])}
                    >
                      <option value={-1} disabled>
                        Reassign removed ability
                      </option>
                      {options.map((o, j) => (
                        <option key={j} value={j}>
                          {slots[o.slot - 1].player} · {o.ability}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Delay (s)
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={r.delay}
                      onChange={(e) => assign(i, { delay: +e.target.value })}
                    />
                  </label>
                  <label>
                    Maximum offset (s)
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={r.jitter}
                      onChange={(e) => assign(i, { jitter: +e.target.value })}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      patch({
                        reservations: requests.filter((_, j) => j !== i),
                      })
                    }
                  >
                    Remove request {i + 1}
                  </button>
                </div>
              </fieldset>
            ))}
            <button
              type="button"
              disabled={!options.length || requests.length >= 12}
              onClick={() =>
                patch({
                  reservations: [
                    ...requests,
                    { ...options[0], delay: 0, jitter: 0 },
                  ],
                })
              }
            >
              Reserve a charge
            </button>
          </details>
          {invalid && (
            <p role="alert">
              Check identity, inventory, life, custody and clock limits.
            </p>
          )}
          <p>
            {changed.length
              ? "Edited " + changed.join(", ")
              : v
                ? "Saved " +
                  v.version.slice(0, 8) +
                  " · " +
                  (v.changes.join(", ") || "baseline")
                : "Unsaved practice setup"}
          </p>
          <button disabled={invalid || busy || !dirty}>
            {v ? "Save alternative" : "Save baseline"}
          </button>
        </form>
      </section>
      <section className="panel">
        <h2>Run timing exercise</h2>
        <div className="fields">
          <label>
            Deadline (s)
            <input
              type="number"
              min={1}
              max={20}
              value={horizon}
              onChange={(e) => limit(+e.target.value)}
            />
          </label>
          <label>
            Draws
            <select value={budget} onChange={(e) => size(+e.target.value)}>
              {[64, 256, 1024].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Seed
            <input
              type="number"
              min={0}
              max={2147483647}
              value={seed}
              onChange={(e) => seedSet(+e.target.value)}
            />
          </label>
        </div>
        <div className="record">
          <button
            disabled={
              busy ||
              dirty ||
              invalid ||
              (!!id && !terminal.includes(run?.state ?? ""))
            }
            onClick={runNow}
          >
            Run exercise
          </button>
          {job?.actions.map((a) => (
            <button
              key={a}
              onClick={() =>
                action(async () => {
                  await get("/jobs/" + id + "/" + a, undefined, {});
                  notify("Request received");
                  await refresh();
                })
              }
            >
              {a === "cancel" ? "Cancel" : "Retry"}
            </button>
          ))}
          {run?.state === "COMPLETED" && (
            <button onClick={() => pin(run)}>Pin baseline</button>
          )}
          {base && <small>Pinned {base.version.slice(0, 8)}</small>}
          {base &&
            run &&
            run.version !== base.version &&
            run.state === "COMPLETED" && (
              <button
                onClick={() =>
                  action(async () => {
                    const r = await get<{
                      cue: { delta: number; interval: number[] };
                      deadlines?: {
                        delta: number[];
                        reversal: boolean;
                        alternativeFirst: number | null;
                        baselineFirst: number | null;
                      } | null;
                      ready?: { delta: number; interval: number[] } | null;
                    }>("/scenarios/compare", undefined, {
                      baseline: base.id,
                      alternative: run.id,
                    });
                    compare(
                      "Change in cue share " +
                        r.cue.delta.toFixed(3) +
                        " · paired bootstrap interval " +
                        r.cue.interval.map((x) => x.toFixed(3)).join(" to ") +
                        (r.deadlines
                          ? " · Exact readiness difference at the deadline " +
                            (100 * r.deadlines.delta.at(-1)!).toFixed(1) +
                            " percentage points. " +
                            (r.deadlines.reversal
                              ? "The ranking reverses across cutoffs. Baseline first leads at " +
                                r.deadlines.baselineFirst +
                                " s and alternative first leads at " +
                                r.deadlines.alternativeFirst +
                                " s."
                              : "No reversal across the tested cutoffs.")
                          : "") +
                        (r.ready
                          ? " · Change in readiness " +
                            r.ready.delta.toFixed(3) +
                            " (" +
                            r.ready.interval
                              .map((x) => x.toFixed(3))
                              .join(" to ") +
                            ")"
                          : ""),
                    );
                  })
                }
              >
                Compare paired runs
              </button>
            )}
        </div>
        <p role="status">{message}</p>
        {delta && <p className="finding">{delta}</p>}
        {jobs
          .filter((j) => "scenario" in j)
          .map((j) => (
            <button
              key={j.id}
              onClick={() => {
                if (id === j.id) return;
                follow(j.id);
                compare("");
                show(undefined);
              }}
            >
              Open {j.id.slice(0, 8)} · {j.state}
            </button>
          ))}
      </section>
      {run && run.completed > 0 && (
        <Playback
          key={run.id}
          runs={base && base.id !== run.id ? [base, run] : [run]}
        />
      )}
      {v && !dirty && (
        <section className="panel">
          <h2>Earlier evidence</h2>
          <label>
            Reference tier{" "}
            <select
              value={tier}
              onChange={(e) => {
                filter(+e.target.value);
                examplesSet([]);
              }}
            >
              {[
                "Same teams and lineup",
                "Same team and lineup",
                "Earlier lineup",
                "Professional references",
              ].map((x, i) => (
                <option key={x} value={i + 1}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <button
            disabled={busy}
            onClick={() =>
              action(async () => {
                const r = await get<{ examples: Maps[]; reason: string }>(
                  "/scenarios/" + v.version + "/neighbors?tier=" + tier,
                );
                examplesSet(r.examples);
                notify(r.reason);
              })
            }
          >
            Find earlier maps
          </button>
          {examples.map((x) => (
            <p key={x.start}>
              {x.map} · {x.patch} · {new Date(x.start).toISOString()} ·{" "}
              {x.rounds} rounds
            </p>
          ))}
        </section>
      )}
      <PracticePanel device={device} />
      <DeviceHistory device={device} />
      <Evidence key={scope} scope={scope} />
    </div>
  );
}
