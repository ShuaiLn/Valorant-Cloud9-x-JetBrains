import { useEffect, useState, useRef } from "react";
import type { TacticalPage } from "./device-tactics";
import type { Link } from "./Death";
import { get } from "./api";
import { Replay, type ReplayRead } from "./Replay";
import { Feedback } from "./Access";
import { Table } from "./Shell";
import { Economy } from "./RoundEconomy";
import { ScoutingRoom } from "./ScoutingRoom";

type Grant = {
  enabled: boolean;
  until: number;
  namespace: string;
  audience: string;
};
type Directory = {
  series: {
    id: string;
    date: string;
    teams: string;
    event: string;
    size: number;
  }[];
  usage: number;
};
type Summary = {
  sid: string;
  version: string;
  frames: number;
  full: number;
  gaps: number;
  stats: Record<string, string>[];
  maps: {
    mapId: string;
    name: string;
    patch: string;
    rounds: number[];
    participants: {
      id: string;
      name: string;
      team: string;
      teamId: string;
      agent: string;
    }[];
  }[];
};
type Open = {
  index: Summary;
  usage: number;
  received: number;
  attempts: number;
  reused: boolean;
};
const reasons: Record<string, string> = {
  visitor:
    "This code has no GRID access. An authorized judge or project participant code is required.",
  expired:
    "Authorization expired or disabled. Close this workspace and check access.",
  integrity:
    "File does not match the pinned series. Choose the original compressed file.",
  storage: "Insufficient browser storage. Free space or clear this cache.",
  corrupt: "Cache validation failed. Delete the device cache before retrying.",
  source:
    "Source unavailable. Use a verified local file if the directory is cached.",
  quota:
    "Source limit reached. Wait for the quota reset or import a matching local file.",
  rights: "License revision changed. Review permissions before continuing.",
  invalid: "Unsupported or conflicting historical evidence. No replay loaded.",
};
class Client {
  private worker = new Worker(new URL("./device-worker.ts", import.meta.url), {
    type: "module",
  });
  private next = 0;
  private pending = new Map<
    number,
    { yes: (v: any) => void; no: (e: Error) => void }
  >();
  constructor(progress: (p: number) => void) {
    this.worker.onmessage = (e) => {
      const { id, error, data, pct } = e.data;
      if (pct !== undefined) {
        progress(pct);
        return;
      }
      const item = this.pending.get(id);
      this.pending.delete(id);
      if (error) item?.no(Error(error));
      else item?.yes(data);
    };
    this.worker.onerror = (e) => {
      e.preventDefault();
      this.close();
    };
  }
  close() {
    this.worker.terminate();
    for (const p of this.pending.values()) p.no(Error("cancelled"));
    this.pending.clear();
  }
  call<T>(cmd: string, value: unknown, signal?: AbortSignal) {
    const id = ++this.next;
    return new Promise<T>((yes, no) => {
      if (signal?.aborted) {
        no(Error("cancelled"));
        return;
      }
      this.pending.set(id, { yes, no });
      signal?.addEventListener(
        "abort",
        () => {
          if (this.pending.delete(id)) no(Error("cancelled"));
        },
        { once: true },
      );
      this.worker.postMessage({ cmd, value, id });
    });
  }
  read: ReplayRead = <T,>(path: string, signal: AbortSignal) =>
    this.call<T>("view", path, signal);
}
function ExposurePlot({ data }: { data: TacticalPage }) {
  if (!data.density.length) return null;
  const cells = data.density,
    peak = cells[0].seconds;
  const left = Math.min(...cells.map((c) => c.x)),
    top = Math.max(...cells.map((c) => c.y));
  const w = Math.max(...cells.map((c) => c.x)) - left + 500,
    h = top - Math.min(...cells.map((c) => c.y)) + 500;
  return (
    <figure>
      <svg
        style={{ width: "100%", maxHeight: 340 }}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label="Raw XY density. Exposure values and replay links are in the cell table."
      >
        {cells.map((c) => (
          <rect
            key={c.x + "," + c.y}
            x={c.x - left}
            y={top - c.y}
            width={490}
            height={490}
            fill="var(--series-one)"
            opacity={0.18 + (0.82 * c.seconds) / peak}
          >
            <title>
              {c.x}, {c.y} · {c.seconds.toFixed(2)} s
            </title>
          </rect>
        ))}
      </svg>
      <figcaption>
        X right, Y up · {cells.length} highest exposure cells of{" "}
        {data.cellCount}. Darker or brighter cells indicate more sampled time,
        up to {peak.toFixed(2)} s. Blank cells have no displayed sample.
      </figcaption>
    </figure>
  );
}
function PlayerEvidence({
  sid,
  map,
  client,
  visit,
}: {
  sid: string;
  map: Summary["maps"][number];
  client: Client;
  visit: (link: Link) => void;
}) {
  const [pid, select] = useState(map.participants[0]?.id ?? "");
  const [data, set] = useState<TacticalPage>();
  const [offset, move] = useState(0);
  const [status, tell] = useState("");
  const busy = status === "Reading cached rounds…";
  const load = async (offset: number) => {
    tell("Reading cached rounds…");
    try {
      set(
        await client.call<TacticalPage>("tactics", {
          sid,
          mapId: map.mapId,
          pid,
          offset,
        }),
      );
      move(offset);
      tell("");
    } catch {
      set(undefined);
      tell(
        "Unable to read this map. Reopen the verified series or check access.",
      );
    }
  };
  const jump = (row: { round: number; index: number }) => (
    <button
      onClick={() =>
        visit({ sid, mapId: map.mapId, round: row.round, index: row.index })
      }
    >
      Round {row.round} · event {row.index + 1}
    </button>
  );
  return (
    <section aria-label="Player analysis">
      <h3>Player evidence on {map.name}</h3>
      <div className="fields">
        <label>
          Historical participant
          <select
            value={pid}
            disabled={busy}
            onChange={(e) => {
              select(e.target.value);
              set(undefined);
              tell("");
            }}
          >
            {map.participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.team} · {p.agent}
              </option>
            ))}
          </select>
        </label>
        <button disabled={busy || !pid} onClick={() => load(0)}>
          Analyze cached map
        </button>
      </div>
      <p role="status">{status}</p>
      {data && (
        <>
          <p>
            Estimated exposure {data.observed.toFixed(2)} s from{" "}
            {data.requested.toFixed(2)} s of eligible round time.{" "}
            {data.excluded} rounds excluded from density for timing or
            continuity. {data.cellCount} occupied cells.
          </p>
          <p>
            Raw XY density uses one living position sample nearest each
            one-second bin center. Missing bins stay empty. Cell origins use 500
            source units. No floor or map alignment is assumed. Open the first
            contributing sample in each cell.
          </p>
          <p>
            {data.casts} recorded casts · {data.held} Operator possession
            observations · {data.uses} Operator damage or elimination events.
            Counts use all recorded rounds. Possession alone cannot establish
            use. Player XY at cast time cannot confirm landing or contact.
          </p>
          <ExposurePlot data={data} />
          <div className="record">
            <button
              disabled={!offset || busy}
              onClick={() => load(offset - 20)}
            >
              Previous evidence
            </button>
            <span>
              Page {1 + offset / 20} of{" "}
              {Math.max(
                1,
                Math.ceil(
                  Math.max(data.cellCount, data.markCount, data.sampleCount) /
                    20,
                ),
              )}
            </span>
            <button
              disabled={
                busy ||
                offset + 20 >=
                  Math.max(data.cellCount, data.markCount, data.sampleCount)
              }
              onClick={() => load(offset + 20)}
            >
              Next evidence
            </button>
          </div>
          {data.samples.length > 0 && (
            <details>
              <summary>Ordered position samples · {data.sampleCount}</summary>
              <p>
                One observed point per covered second. No movement is inferred
                between samples.
              </p>
              <Table
                label="Observed position samples"
                columns={["Source time", "Reported XY", "Event"]}
              >
                {data.samples.map((r) => (
                  <tr key={r.round + "/" + r.index}>
                    <td>{r.time}</td>
                    <td>
                      {r.x}, {r.y}
                    </td>
                    <td>{jump(r)}</td>
                  </tr>
                ))}
              </Table>
            </details>
          )}
          {data.cells.length > 0 && (
            <Table
              label="Exposure by raw XY cell"
              columns={["Raw XY", "Seconds", "Estimated share", "Sample"]}
            >
              {data.cells.map((r, i) => (
                <tr key={i}>
                  <td>
                    {r.x}, {r.y}
                  </td>
                  <td>{r.seconds.toFixed(2)}</td>
                  <td>
                    <meter
                      aria-label="Exposure share"
                      value={r.seconds / data.observed}
                      max={1}
                    />{" "}
                    {((r.seconds * 100) / data.observed).toFixed(2)}%
                  </td>
                  <td>{jump(r)}</td>
                </tr>
              ))}
            </Table>
          )}
          {data.marks.length > 0 && (
            <Table
              label="Recorded player actions and possession"
              columns={["Evidence", "Source time", "Player XY", "Event"]}
            >
              {data.marks.map((r, i) => (
                <tr key={i}>
                  <td>{r.label}</td>
                  <td>{r.time}</td>
                  <td>{r.xy}</td>
                  <td>{jump(r)}</td>
                </tr>
              ))}
            </Table>
          )}
        </>
      )}
    </section>
  );
}
function Evidence({
  open,
  client,
  initial,
  visit,
}: {
  open: Open;
  client: Client;
  initial?: Link;
  visit: (link: Link) => void;
}) {
  const { index } = open;
  const first = Math.max(
    0,
    index.maps.findIndex((m) => m.mapId === initial?.mapId),
  );
  const [mi, chooseMap] = useState(first),
    [ri, chooseRound] = useState(
      Math.max(0, index.maps[first].rounds.indexOf(initial?.round ?? -1)),
    );
  const map = index.maps[mi],
    n = map.rounds[ri];
  const stats = index.stats.filter((r) => r.mapId === map.mapId);
  return (
    <>
      <p role="status">
        {open.reused ? "Verified cache reused" : "Historical series indexed"} ·{" "}
        {index.frames} events · {index.full} with ten lanes · {index.gaps} gaps
        over three seconds.
      </p>
      <p>
        Encrypted cache {open.usage.toLocaleString("en-US")} bytes · received
        this session {open.received.toLocaleString("en-US")} bytes from GitHub ·{" "}
        {open.attempts} requests.
      </p>
      <div className="fields">
        <label>
          Device map
          <select
            value={mi}
            onChange={(e) => {
              chooseMap(Number(e.target.value));
              chooseRound(0);
            }}
          >
            {index.maps.map((m, i) => (
              <option value={i} key={m.mapId}>
                {i + 1} · {m.name} · {m.patch || "Unknown patch"}
              </option>
            ))}
          </select>
        </label>
        <label>
          Device round
          <select
            value={ri}
            onChange={(e) => chooseRound(Number(e.target.value))}
          >
            {map.rounds.map((r, i) => (
              <option key={r} value={i}>
                {r}
              </option>
            ))}
          </select>
        </label>
      </div>
      <details>
        <summary>Local tactical analysis · round event counts</summary>
        <p>
          Counts describe recorded events in the selected map. A cast does not
          establish landing or contact. Spike actions can include several events
          per attempt.
        </p>
        <PlayerEvidence
          key={map.mapId}
          sid={index.sid}
          map={map}
          client={client}
          visit={visit}
        />
        <Table
          label="Device round evidence"
          columns={[
            "Round",
            "Events",
            "Ability casts",
            "Damage events",
            "Eliminations",
            "Spike actions",
          ]}
        >
          {stats.map((r, i) => (
            <tr key={i}>
              <td>
                <button onClick={() => chooseRound(i)}>Round {r.round}</button>
              </td>
              {["events", "Cast", "Damage", "Elimination", "Spike"].map((k) => (
                <td key={k}>{r[k] ?? 0}</td>
              ))}
            </tr>
          ))}
        </Table>
      </details>
      <ScoutingRoom
        key={"scout" + map.mapId}
        people={map.participants}
        visit={visit}
        load={(q, other, page) =>
          client.call("scout", { sid: index.sid, q, other, page })
        }
      />
      <Economy
        key={map.mapId}
        sid={index.sid}
        map={map}
        visit={visit}
        load={() =>
          client.call("economy", { sid: index.sid, mapId: map.mapId })
        }
      />
      <Replay
        key={map.mapId + "-" + n}
        filters={{ matchId: index.sid, module: "device", team: "device" }}
        mapId={map.mapId}
        scopeId="device"
        round={n}
        rounds={map.rounds}
        choose={(r) => chooseRound(map.rounds.indexOf(r))}
        read={client.read}
        visit={visit}
        initial={
          initial?.mapId === map.mapId && initial.round === n
            ? initial
            : undefined
        }
      />
    </>
  );
}
export function Device() {
  const [target, route] = useState<Link>();
  const [active, show] = useState(false),
    [confirmed, allow] = useState(false),
    [list, setList] = useState<Directory>(),
    [chosen, setChosen] = useState(""),
    [query, search] = useState(""),
    [result, save] = useState<Open>(),
    [busy, working] = useState(false),
    [percent, setPercent] = useState(0),
    [notice, tell] = useState("");
  const client = useRef<Client | null>(null);
  const expires = useRef(0);
  const reset = () => {
    client.current?.close();
    client.current = null;
    setList(undefined);
    setChosen("");
    search("");
    save(undefined);
    working(false);
    setPercent(0);
    expires.current = 0;
  };
  const stop = () => {
    reset();
    allow(false);
    tell("Device session ended.");
  };
  useEffect(() => {
    const interval = setInterval(() => {
      if (expires.current && Date.now() >= expires.current * 1000) stop();
    }, 1000);
    window.addEventListener("pagehide", stop);
    return () => {
      clearInterval(interval);
      window.removeEventListener("pagehide", stop);
      client.current?.close();
      client.current = null;
    };
  }, []);
  const command = async (
    cmd: "connect" | "open" | "clear",
    file?: File,
    link?: Link,
  ) => {
    if (busy || (!confirmed && cmd !== "clear")) return;
    route(link);
    working(true);
    tell("");
    setPercent(0);
    save(undefined);
    let current: Client | undefined;
    try {
      if (
        !window.isSecureContext ||
        !window.indexedDB ||
        !window.Worker ||
        !window.CompressionStream ||
        !window.DecompressionStream ||
        !crypto.subtle
      )
        throw Error("browser");
      current = client.current ?? new Client(setPercent);
      client.current = current;
      const grant = await get<Grant>("/device/access");
      if (current !== client.current) return;
      if (cmd === "clear") {
        await current.call("clear", grant);
        reset();
        allow(false);
        tell("Device cache deleted for this access code.");
        return;
      }
      if (grant.audience === "visitor") throw Error("visitor");
      if (!grant.enabled) throw Error("expired");
      expires.current = grant.until;
      if (cmd === "connect") {
        const directory = await current.call<Directory>("connect", grant);
        if (current === client.current) setList(directory);
      } else {
        await current.call("renew", grant);
        const data = await current.call<Open>("open", {
          sid: link?.sid ?? chosen,
          file,
        });
        if (current === client.current) save(data);
      }
    } catch (err) {
      if (current && client.current !== current) return;
      const code = err instanceof Error ? err.message : "";
      if (["visitor", "expired", "cancelled", "401"].includes(code)) stop();
      tell(
        reasons[code] ??
          (code === "browser"
            ? "Use an updated browser with secure storage and compression streams."
            : "Unable to verify or process this dataset. Check source access, browser storage and file format."),
      );
    } finally {
      if (!current || client.current === current) working(false);
    }
  };
  const choices =
    list?.series.filter((s) =>
      (s.teams + " " + s.id + " " + s.event)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    ) ?? [];
  const selected = choices.find((s) => s.id === chosen);
  return (
    <section className="panel" aria-label="On-device replay">
      <h2>On-device match replay</h2>
      <p>
        Process one GRID Starter series in this browser. Files and tactical
        results stay on this device.
      </p>
      <button
        aria-expanded={active}
        onClick={() => {
          if (active) stop();
          show(!active);
        }}
      >
        {active ? "Close device workspace" : "Open device workspace"}
      </button>
      {active && (
        <>
          <p>
            Authorized judges can download the original GRID files directly for
            project evaluation and use the full replay and tactical analysis
            here. Eligible participants may use them for this project only. No
            public sharing, redistribution or commercial use. Stop on
            withdrawal, disqualification, revocation or February 3, 2027 at 3 PM
            Pacific, whichever comes first.
          </p>
          <p>
            GRID eSports GmbH and Riot Games, Inc. own event files. Other data ©
            2026 Cloud9 Esports, Inc. All rights reserved.{" "}
            <a
              href="https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/af2355877299e99b27e247951415e6fb5a40fc82/LICENSE.md"
              target="_blank"
              rel="noreferrer"
            >
              Read the GRID Starter license
            </a>
            .
          </p>
          <p>
            Private device only. GitHub receives requests for the pinned
            directory and selected file. One encrypted series is retained for up
            to 24 hours of use, with a 96 MiB limit. Switching series replaces
            the previous index. Up to ten series of compact comparison rows
            remain in worker memory until close. This workspace closes after
            five minutes without renewing access.
          </p>
          <label>
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => {
                if (!e.target.checked) reset();
                allow(e.target.checked);
              }}
            />{" "}
            I am an authorized judge or eligible project participant and accept
            these terms.
          </label>
          <div className="record">
            {!list && (
              <button
                disabled={!confirmed || busy}
                onClick={() => command("connect")}
              >
                Load GRID directory
              </button>
            )}
            {busy ? (
              <button
                onClick={() => {
                  reset();
                  tell(
                    "Processing cancelled. Reopen the directory to resume from the verified source.",
                  );
                }}
              >
                Cancel processing
              </button>
            ) : (
              <button onClick={() => command("clear")}>
                Delete device cache
              </button>
            )}
          </div>
          {notice && <Feedback>{notice}</Feedback>}
          {busy && <p role="status">Reading verified source · {percent}%</p>}
          {list && (
            <>
              <div className="fields">
                <label>
                  Find series
                  <input
                    disabled={busy}
                    value={query}
                    placeholder="Team, event or series ID"
                    onChange={(e) => {
                      search(e.target.value);
                      setChosen("");
                      save(undefined);
                    }}
                  />
                </label>
                <label>
                  GRID series
                  <select
                    disabled={busy}
                    value={chosen}
                    onChange={(e) => {
                      setChosen(e.target.value);
                      save(undefined);
                    }}
                  >
                    <option value="">Choose a series</option>
                    {choices.map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.date.slice(0, 10)} · {s.teams} · {s.id}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {selected && (
                <>
                  <p>
                    Compressed size {selected.size.toLocaleString("en-US")}{" "}
                    bytes · pinned revision af235587
                  </p>
                  <div className="record">
                    <button disabled={busy} onClick={() => command("open")}>
                      Load on this device
                    </button>
                    <label>
                      Import matching local file
                      <input
                        type="file"
                        disabled={busy}
                        accept=".zst"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (f) command("open", f);
                        }}
                      />
                    </label>
                  </div>
                </>
              )}
            </>
          )}
          {result && client.current && (
            <Evidence
              open={result}
              client={client.current}
              initial={target}
              visit={(link) => {
                setChosen(link.sid);
                search("");
                void command("open", undefined, link);
              }}
            />
          )}
        </>
      )}
    </section>
  );
}
