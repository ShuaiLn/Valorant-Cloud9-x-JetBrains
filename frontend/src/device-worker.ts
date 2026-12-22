import { bindOutcomes } from "./echocore/simulation/history";
import { boundedReply, prefixLength } from "./echocore/services/envelope";
import { collect } from "./echocore/findings/observations";
import type { Input } from "./echocore/findings/merge";
import { runtime } from "./echocore/findings/runtime";
import { compact } from "./echocore/spatial/samples";
import { validReference, type Stamp } from "./echocore/services/transport";
import { observations as phase7Observations } from "./phase7";
import {
  buildTrack,
  aggregate,
  type Track,
  type HeatFilter,
} from "./device-tactics";
import {
  directoryMaps,
  localBrands,
  type Series,
  type Game,
  type Assignment,
} from "./device-scope";
import { measure, finish } from "./device-quality";
import { observe, type TeamRound } from "./observed";
import { report } from "./scouting";
import type { Ledger } from "./economy";
import { death, opportunities, patterns, type Opportunity } from "./deaths";
import { ordered, eliminations, snapshot } from "./moments";
import { roundFrame } from "./spatial";
import {
  around,
  csv,
  decode,
  type RecordRow,
  type Round,
} from "./device-index";
const repo = "cloud9esports/stl-hackathon-2026-grid-starter";
const rev = "af2355877299e99b27e247951415e6fb5a40fc82";
const tree =
  "https://api.github.com/repos/" + repo + "/git/trees/" + rev + "?recursive=1";
const prefix = "https://raw.githubusercontent.com/" + repo + "/" + rev + "/";
const algorithm = "device-1";
const cap = 96 * 1024 * 1024;
const bytes = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
let executing: Stamp | undefined, requestId: number | undefined;
const post = (data: object) =>
  self.postMessage(
    executing ? { id: requestId, stamp: executing, ...data } : data,
  );
type Grant = {
  enabled: boolean;
  revision: string;
  audience: string;
  until: number;
  cacheUntil: number;
  material: string;
  namespace: string;
};
type FileRef = { path: string; sha: string; size: number };
type Item = { key: string; iv: Uint8Array; until: number; body: ArrayBuffer };
let directoryGames = new Map<string, Game[]>();
type Summary = {
  heatVersion: number;
  economyVersion: number;
  maps: Game[];
  sid: string;
  frames: number;
  full: number;
  gaps: number;
  stats: RecordRow[];
  version: string;
  bytes: number;
};
let grant: Grant, db: IDBDatabase, vaultKey: CryptoKey;
// A renewed access grant cannot extend an existing cached input or anything
// derived from it, including a re-indexed replay and in-memory comparisons.
let cacheDeadline = Infinity;
function reply(data: unknown) {
  return {
    id: requestId,
    stamp: executing,
    data,
    cacheDeadline,
    until: grant.until,
  };
}
let files = new Map<string, FileRef>(),
  games: RecordRow[] = [],
  active: Summary | undefined;
let current: Round | undefined;
const hex = (b: ArrayBuffer) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
function ensure() {
  if (
    cancelled ||
    (executing &&
      (stopped.has(executing.runId) || executing.generation !== generation))
  )
    throw Error("cancelled");
  if (
    !grant?.enabled ||
    grant.revision !== rev ||
    !["evaluation", "project", "judge", "participant"].includes(
      grant.audience,
    ) ||
    !grant.material ||
    now() >= grant.until ||
    now() >= grant.cacheUntil ||
    now() >= cacheDeadline ||
    now() >= 1801695600
  )
    throw Error("expired");
}
function request<T>(r: IDBRequest<T>) {
  return new Promise<T>((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(Error("storage"));
  });
}
async function connect(g: Grant, deleting = false) {
  if (!/^[0-9a-f]{64}$/.test(g.namespace)) throw Error();
  if (
    db &&
    (grant.namespace !== g.namespace ||
      (!deleting &&
        (g.revision !== grant.revision || g.audience !== grant.audience)))
  )
    throw Error("expired");
  grant = g;
  if (!deleting) ensure();
  if (!db) {
    const open = indexedDB.open("match-room-" + grant.namespace, 1);
    open.onupgradeneeded = () =>
      open.result.createObjectStore("vault", { keyPath: "key" });
    db = await request(open);
    db.onversionchange = () => db.close();
  }
  if (!deleting && g.material)
    vaultKey = await crypto.subtle.importKey(
      "raw",
      Uint8Array.from(g.material.match(/../g)!, (x) => parseInt(x, 16)),
      "AES-GCM",
      false,
      ["encrypt", "decrypt"],
    );
}
function store(mode: IDBTransactionMode = "readonly") {
  return db.transaction("vault", mode).objectStore("vault");
}
async function commit(op: (s: IDBObjectStore) => void) {
  const s = store("readwrite");
  await new Promise<void>((ok, no) => {
    s.transaction.oncomplete = () => ok();
    s.transaction.onabort = () => no(Error("storage"));
    op(s);
  });
}
async function scan(clear = false) {
  const items = await request<Item[]>(store().getAll());
  const expired = items.filter(
    (x) => x.until <= now() || (clear && !x.key.startsWith("directory/")),
  );
  if (expired.length)
    await commit((s) => expired.forEach((x) => s.delete(x.key)));
  return items
    .filter((x) => !expired.includes(x))
    .reduce((n, x) => n + x.body.byteLength, 0);
}
let usage = 0,
  received = 0,
  attempts = 0;
async function put(key: string, data: Uint8Array) {
  ensure();
  const iv = crypto.getRandomValues(new Uint8Array(12)),
    until = Math.min(grant.cacheUntil, cacheDeadline);
  const body = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: bytes.encode([rev, algorithm, key, until].join("/")),
    },
    vaultKey,
    data.slice(),
  );
  if (usage + body.byteLength > cap) throw Error("storage");
  await commit((s) => s.put({ key, iv, body, until }));
  cacheDeadline = Math.min(cacheDeadline, until);
  usage += body.byteLength;
}
async function read(key: string) {
  ensure();
  const item = await request<Item | undefined>(store().get(key));
  if (!item || item.until <= now()) return;
  const { iv, body, until } = item;
  try {
    const plain = new Uint8Array(
      await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: iv.slice(),
          additionalData: bytes.encode([rev, algorithm, key, until].join("/")),
        },
        vaultKey,
        body,
      ),
    );
    cacheDeadline = Math.min(cacheDeadline, until);
    return plain;
  } catch {
    // Purge the affected namespace before terminating this reader.
    try {
      await commit((s) => s.clear());
    } catch {
      throw Error("purge");
    }
    throw Error("corrupt");
  }
}
let transfer: AbortController | undefined;
class SourceFailure extends Error {
  constructor(readonly status: number) {
    super(status === 429 || status === 403 ? "quota" : "source");
  }
}
async function remote(url: string, max: number) {
  const controller = new AbortController();
  transfer = controller;
  const signal = AbortSignal.any([
    controller.signal,
    AbortSignal.timeout(45000),
  ]);
  try {
    try {
      return await download(url, max, signal);
    } catch (error) {
      // One transient retry for an immutable event read, inside the original
      // deadline and cumulative request/byte budgets. Never retry a denial.
      if (
        executing &&
        url.endsWith(".zst") &&
        !signal.aborted &&
        (error instanceof TypeError ||
          (error instanceof SourceFailure &&
            [502, 503, 504].includes(error.status)))
      ) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        signal.throwIfAborted();
        return await download(url, max, signal);
      }
      throw error;
    }
  } catch (error) {
    ensure();
    if (signal.aborted) throw Error("timeout");
    if (error instanceof TypeError) throw Error("source");
    throw error;
  } finally {
    transfer = undefined;
  }
}
async function download(url: string, max: number, signal: AbortSignal) {
  ensure();
  if (received + max > 32 * 1024 * 1024) throw Error("quota");
  if (++attempts > 18) throw Error("quota");
  const response = await fetch(url, {
    mode: "cors",
    redirect: "error",
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal,
  });
  if (!response.ok || !response.body) {
    await response.body?.cancel().catch(() => {});
    throw new SourceFailure(response.status);
  }
  const reader = response.body.getReader(),
    out = new Uint8Array(max);
  let size = 0;
  try {
    while (true) {
      ensure();
      const { value, done } = await reader.read();
      if (done) break;
      if (
        size + value.length > max ||
        received + value.length > 32 * 1024 * 1024
      )
        throw Error("quota");
      out.set(value, size);
      size += value.length;
      received += value.length;
    }
  } finally {
    await reader.cancel();
  }
  return out.slice(0, size);
}
function json(b: Uint8Array) {
  return JSON.parse(new TextDecoder().decode(b));
}
async function verify(f: FileRef, data: Uint8Array) {
  if (data.length !== f.size) throw Error("integrity");
  const h = bytes.encode("blob " + data.length + "\0"),
    all = new Uint8Array(h.length + data.length);
  all.set(h);
  all.set(data, h.length);
  if (hex(await crypto.subtle.digest("SHA-1", all)) !== f.sha)
    throw Error("integrity");
}
async function source(path: string) {
  const f = files.get(path);
  if (!f || f.size > 8 * 1024 * 1024) throw Error("source");
  const key = "directory/" + path;
  const prior = await read(key);
  const data = prior ?? (await remote(prefix + path, f.size));
  await verify(f, data);
  if (!prior) await put(key, data);
  return data;
}
let listing: unknown[] = [];
async function directory() {
  ensure();
  usage = await scan();
  const saved = await read("directory/tree");
  const raw = saved ?? (await remote(tree, 3 * 1024 * 1024));
  const manifest = json(raw);
  if (manifest.sha !== rev || manifest.truncated) throw Error("integrity");
  files = new Map(
    manifest.tree
      .filter((f: FileRef) =>
        /^(LICENSE\.md|meta\/(?:games|rosters)\.csv|val\/(?:series\.csv|events_\d+_grid\.jsonl\.zst))$/.test(
          f.path,
        ),
      )
      .map((f: FileRef) => [f.path, f]),
  );
  if (
    files.get("LICENSE.md")?.sha !== "034c3a19e1e2f0c9120d908a9c41cd30d6a81be8"
  )
    throw Error("rights");
  if (!saved) await put("directory/tree", raw);
  await source("LICENSE.md");
  games = csv(await source("meta/games.csv")).filter(
    (g) =>
      g.finished === "True" && g.session_valid === "True" && g.winner_team_id,
  );
  directoryGames = directoryMaps(games, csv(await source("meta/rosters.csv")));
  const ids = new Set(games.map((g) => g.series_id));
  const series = csv(await source("val/series.csv"))
    .filter(
      (s) =>
        ids.has(s.series_id) &&
        files.has(s.file) &&
        s.file === "val/events_" + s.series_id + "_grid.jsonl.zst",
    )
    .sort(
      (a, b) => Date.parse(b.scheduled_start) - Date.parse(a.scheduled_start),
    );
  listing = series.map((s) => ({
    id: s.series_id,
    date: s.scheduled_start,
    teams: s.teams,
    maps: directoryGames.get(s.series_id),
    event: s.event,
    size: files.get(s.file)!.size,
  }));
  return {
    cached: json((await read("index")) ?? bytes.encode("{}")).sid,
    series: listing.slice(0, 50),
    total: listing.length,
    usage,
    received,
    attempts,
  };
}
const keyOf = (gid: string, n: number) => "round/" + gid + "/" + n;
function changeSize(b: Uint8Array, compress: boolean) {
  const stream = compress
    ? new CompressionStream("gzip")
    : new DecompressionStream("gzip");
  return new Response(new Blob([b.slice()]).stream().pipeThrough(stream))
    .arrayBuffer()
    .then((x) => new Uint8Array(x));
}
const histories = new Map<string, Opportunity[]>();
const scouting = new Map<string, Input[]>();
// Only immutable sufficient statistics and source references survive compact
// eviction. They share the current scope's bounded RAM pool and never go to disk.
const indexLimit = 8 * 1024 * 1024;
const evidenceIndex = new Map<string, { version: string; raw: Uint8Array }>();
function indexBytes() {
  return [...evidenceIndex.values()].reduce((n, v) => n + v.raw.byteLength, 0);
}
function retainEvidence(sid: string) {
  const current = scouting.get(sid),
    version = trackCache.get(sid)?.index.version;
  if (!current || !version || !universe.some((a) => a.sid === sid)) return;
  const minimal = current
    .filter((r) =>
      universe.some(
        (a) =>
          a.sid === sid &&
          a.mapId === r.mapId &&
          a.team === r.team &&
          !a.pending,
      ),
    )
    .map((r) => ({
      ...r,
      casts: r.casts,
      actions: [],
      responses: [],
    }));
  const raw = bytes.encode(JSON.stringify(minimal));
  if (indexBytes() + raw.byteLength <= indexLimit)
    evidenceIndex.set(sid, { version, raw });
  invalidateFindings();
}

let universe: Assignment[] = [];
const { read: readFindings, invalidateFindings } = runtime();
async function findings(value: any) {
  ensure();
  const members = universe.filter((a) => !a.pending);
  const version = (sid: string) =>
    trackCache.get(sid)?.index.version ?? evidenceIndex.get(sid)?.version;
  const valid = (sid: string) =>
    !!version(sid) &&
    version(sid) === files.get("val/events_" + sid + "_grid.jsonl.zst")?.sha;
  const authorized = members.filter((a) => valid(a.sid));
  const cached = [...evidenceIndex.entries()].filter(
    ([sid]) => valid(sid) && !scouting.has(sid),
  );
  const rows = [
    ...scouting.values(),
    ...cached.map(([, v]) => json(v.raw) as Input[]),
  ]
    .flat()
    .filter((r) =>
      authorized.some(
        (a) => a.sid === r.sid && a.team === r.team && a.mapId === r.mapId,
      ),
    );
  const final =
    members.length > 0 &&
    members.length === universe.length &&
    members.every((a) => {
      const map = trackCache
        .get(a.sid)
        ?.index.maps.find((m) => m.mapId === a.mapId);
      return !map
        ? !!evidenceIndex.has(a.sid) &&
            rows.some(
              (r) =>
                r.sid === a.sid && r.team === a.team && r.mapId === a.mapId,
            )
        : !!map.rounds.length &&
            map.rounds.every((n) =>
              rows.some(
                (r) =>
                  r.sid === a.sid &&
                  r.team === a.team &&
                  r.mapId === a.mapId &&
                  r.round === n &&
                  r.contribution,
              ),
            );
    });
  const key = JSON.stringify([
    rev,
    universe,
    authorized.map((a) => version(a.sid)),
  ]);
  return readFindings(value, key, final, rows, ensure, indexBytes, reply);
}

function keepSeries(sid: string, rows: Input[]) {
  invalidateFindings();
  evidenceIndex.delete(sid);
  scouting.delete(sid);
  bindOutcomes(rows);
  scouting.set(sid, rows);
  if (scouting.size > 10) scouting.delete(scouting.keys().next().value!);
}
function remember(sid: string, rows: Opportunity[]) {
  histories.set(sid, rows);
  if (histories.size > 10) histories.delete(histories.keys().next().value!);
}
async function openSeries(sid: string, file?: File) {
  ensure();
  const fileName = "val/events_" + sid + "_grid.jsonl.zst",
    ref = files.get(fileName);
  const eligible = games.filter((g) => g.series_id === sid);
  if (
    !ref ||
    !eligible.length ||
    ref.size > 8 * 1024 * 1024 ||
    (file && file.size !== ref.size)
  )
    throw Error("integrity");
  // The existing encrypted index remains authoritative for replay ownership.
  const existing = await read("index");
  current = undefined;
  // Replacing full replay alone does not invalidate immutable compact evidence.
  memo.clear();
  loaded = undefined;
  active = undefined;
  if (existing && !file) {
    const index: Summary = json(existing);
    if (
      index.sid === sid &&
      index.version === ref.sha &&
      index.heatVersion === 5 &&
      index.economyVersion === 2
    ) {
      active = index;
      if (!histories.has(sid)) {
        let opportunitiesHere: Opportunity[] = [];
        const previous = await read("death-1");
        if (previous) opportunitiesHere = json(previous);
        else {
          for (const m of index.maps)
            for (const round of m.rounds) {
              const part = await loadRound(m.mapId, round);
              opportunitiesHere.push(
                ...opportunities(
                  ordered(part),
                  m.participants,
                  sid,
                  m.mapId,
                  m.name,
                  m.patch,
                  round,
                ),
              );
            }
          await put("death-1", bytes.encode(JSON.stringify(opportunitiesHere)));
        }
        remember(sid, opportunitiesHere);
      }
      if (!scouting.has(sid)) {
        const inputs: Input[] = [];
        const prior = await read("scouting-1");
        const cached: TeamRound[] = prior
          ? json(await changeSize(prior, false))
          : [];
        for (const m of index.maps) {
          const stored = await read("economy-1/" + m.mapId);
          const ledgers: Ledger[] = stored
            ? json(await changeSize(stored, false))
            : [];
          for (const n of m.rounds) {
            ensure();
            const rows = ordered(await loadRound(m.mapId, n));
            const tracks = buildTrack(m, n, rows);
            const same = cached.filter(
              (x) => x.mapId === m.mapId && x.round === n,
            );
            for (const r of same.length ? same : observe(sid, m, n, rows))
              inputs.push({
                ...r,
                contribution: collect(
                  r,
                  rows,
                  histories.get(sid) ?? [],
                  tracks,
                  m.participants,
                  ledgers.find((l) => l.round === n),
                ),
              });
          }
        }
        keepSeries(sid, inputs);
      }
      const retained = trackCache.get(sid);
      if (retained && retained.index.version === index.version)
        index.maps = retained.index.maps;
      if (!trackCache.has(sid)) {
        const stored = await read("tracks-5");
        if (stored && !index.maps.every((m) => m.quality)) {
          const metadata = await read("map-quality-4");
          if (metadata) index.maps = json(metadata);
        }
        if (stored && index.maps.every((m) => m.quality))
          rememberTracks(index, stored);
        else {
          const tracks: Track[] = [];
          for (const map of index.maps) {
            const record = directoryGames
              .get(sid)
              ?.find((m) => m.mapId === map.mapId);
            if (!record) throw Error("invalid");
            Object.assign(map, {
              sides: record.sides,
              score: record.score,
              winner: record.winner,
            });
            const upgrade = !map.quality;
            for (const n of map.rounds) {
              const r = await loadRound(map.mapId, n);
              const gear = measure(
                upgrade ? map : { ...map, quality: undefined },
                r,
              );
              tracks.push(...buildTrack(map, n, ordered(r), gear));
            }
            if (upgrade) {
              const ledger = await read("economy-1/" + map.mapId);
              if (ledger)
                map.quality!.patchVerified = json(
                  await changeSize(ledger, false),
                ).some((r: Ledger) => r.observedPatch === map.patch);
              finish(map, index.stats);
            }
          }
          const projection = bytes.encode(JSON.stringify(index.maps));
          if (
            !stored &&
            !(await read("map-quality-4")) &&
            usage + projection.length + 16 <= cap
          )
            await put("map-quality-4", projection);
          await keepTracks(index, tracks, !stored);
        }
      }
      return { index, reused: true, received, usage, attempts };
    }
  }
  const space = await navigator.storage.estimate();
  if (space.quota && space.quota - (space.usage ?? 0) < cap)
    throw Error("storage");
  const prior = await read("raw/" + ref.sha);
  const data = file
    ? new Uint8Array(await file.arrayBuffer())
    : (prior ?? (await remote(prefix + fileName, ref.size)));
  await verify(ref, data);
  const maps = structuredClone(directoryGames.get(sid) ?? []);
  for (const m of maps)
    if (new Set(m.participants.map((p) => p.id)).size !== m.participants.length)
      throw Error("invalid");
  const index: Summary = {
    heatVersion: 5,
    economyVersion: 2,
    sid,
    version: ref.sha,
    maps,
    frames: 0,
    full: 0,
    gaps: 0,
    stats: [],
    bytes: data.length,
  };
  usage = await scan(true);
  await put("raw/" + ref.sha, data);
  let last = -1;
  const tracks: Track[] = [];
  let points = 0;
  const cases: Opportunity[] = [];
  const observations: TeamRound[] = [];
  const ledgers = new Map<string, Ledger[]>();
  await decode(
    data,
    eligible,
    async (r) => {
      ensure();
      const map = maps.find((g) => g.mapId === r.mapId)!;
      if (!map || map.rounds.includes(r.roundId)) throw Error("invalid");
      map.rounds.push(r.roundId);
      points += r.frames.length * map.participants.length;
      if (points > 300000) throw Error("storage");
      const gear = measure(map, r);
      const rows = ordered(r);
      const roundTracks = buildTrack(map, r.roundId, rows, gear);
      for (const track of roundTracks) {
        for (const point of track.events) {
          const e = rows[point.index];
          (e.lifeSupport ??= Object.create(null))[track.pid] = [
            point.state,
            point.source ?? null,
          ];
        }
      }
      tracks.push(...roundTracks);
      const observed = observe(sid, map, r.roundId, rows);
      const opportunitiesHere = opportunities(
        rows,
        map.participants,
        sid,
        r.mapId,
        map.name,
        map.patch,
        r.roundId,
      );
      for (const row of observed)
        observations.push(
          Object.assign(row, {
            contribution: collect(
              row,
              rows,
              opportunitiesHere,
              roundTracks,
              map.participants,
              r.economy,
            ),
          }),
        );
      if (r.economy) {
        const rows = ledgers.get(r.mapId) ?? [];
        rows.push(r.economy);
        ledgers.set(r.mapId, rows);
        delete r.economy;
      }
      cases.push(...opportunitiesHere);
      const counts: Record<string, number> = {};
      for (const f of r.frames) {
        const e = f.event;
        index.frames++;
        if (
          map.participants.length === 10 &&
          Object.keys(e.lanes).length === 10 &&
          map.participants.every((p) => Object.hasOwn(e.lanes, p.id))
        )
          index.full++;
        if (e.break === "Observation gap") index.gaps++;
        if (e.role) counts[e.role] = (counts[e.role] ?? 0) + 1;
      }
      index.stats.push({
        mapId: r.mapId,
        round: String(r.roundId),
        events: String(r.frames.length),
        ...Object.fromEntries(
          Object.entries(counts).map(([k, v]) => [k, String(v)]),
        ),
      });
      const packed = await changeSize(bytes.encode(JSON.stringify(r)), true);
      await put(keyOf(r.mapId, r.roundId), packed);
    },
    (pct) => {
      if (pct !== last) {
        last = pct;
        post({ pct });
      }
    },
  );
  if (!index.frames || maps.some((g) => !g.rounds.length))
    throw Error("invalid");
  for (const [gid, rows] of ledgers) {
    const game = maps.find((m) => m.mapId === gid)!;
    if (
      !rows.some((r) => r.observedPatch === game.patch) ||
      rows.some(
        (r) => r.observedPatch !== undefined && r.observedPatch !== game.patch,
      )
    ) {
      for (const row of rows) row.observedPatch = null;
      for (const row of observations) if (row.mapId === gid) row.patch = "";
    } else if (game.quality) game.quality.patchVerified = true;
    const data = bytes.encode(JSON.stringify(rows));
    await put("economy-1/" + gid, await changeSize(data, true));
  }
  for (const m of maps) finish(m, index.stats);
  await put("death-1", bytes.encode(JSON.stringify(cases)));
  remember(sid, cases);
  const derived = await changeSize(
    bytes.encode(
      JSON.stringify(
        observations.map(({ contribution, ...row }: Input) => row),
      ),
    ),
    true,
  );
  const metadata = bytes.encode(JSON.stringify(index));
  if (usage + derived.length + metadata.length + 32 <= cap)
    await put("scouting-1", derived);
  await put("index", metadata);
  await keepTracks(index, tracks, true);
  keepSeries(sid, observations);
  active = index;
  return { index, reused: false, received, usage, attempts };
}
async function loadRound(gid: string, n: number) {
  ensure();
  if (!active?.maps.find((g) => g.mapId === gid)?.rounds.includes(n))
    throw Error("invalid");
  if (current?.mapId === gid && current.roundId === n) return current;
  const data = await read(keyOf(gid, n));
  if (!data) throw Error("expired");
  const round: Round = json(await changeSize(data, false));
  if (round.mapId !== gid || round.roundId !== n) throw Error("invalid");
  current = round;
  return round;
}
let scope: Assignment[] = [];
const trackCache = new Map<string, { index: Summary; data: Uint8Array }>();
let result: { key: string; data: ReturnType<typeof aggregate> } | undefined;
const memo = new Map<string, unknown>();
let loaded: { id: string; rows: Track[]; sources: string[] } | undefined;
function clearResults() {
  result = undefined;
  memo.clear();
  loaded = undefined;
}
function rememberTracks(index: Summary, data: Uint8Array) {
  if (trackCache.get(index.sid)?.index.version !== index.version)
    clearResults();
  trackCache.delete(index.sid);
  trackCache.set(index.sid, { index, data });
  while (
    trackCache.size > 10 ||
    [...trackCache.values()].reduce((a, b) => a + b.data.length, 0) > cap / 3
  ) {
    const first = trackCache.keys().next().value!;
    clearResults();
    retainEvidence(first);
    trackCache.delete(first);
    scouting.delete(first);
    histories.delete(first);
  }
}
async function keepTracks(index: Summary, rows: Track[], persist: boolean) {
  const packed = await changeSize(bytes.encode(JSON.stringify(rows)), true);
  if (packed.length > cap / 3) throw Error("storage");
  rememberTracks(index, packed);
  if (persist && usage + packed.length + 16 <= cap)
    await put("tracks-5", packed);
}
function allowed(sid: string, mapId: string, team?: string) {
  return scope.some(
    (a) =>
      a.sid === sid &&
      a.mapId === mapId &&
      !a.pending &&
      (!team || a.team === team),
  );
}
async function tactics(v: {
  sid: string;
  mapId: string;
  filter: HeatFilter;
  branch?: number[];
  offset: number;
}) {
  ensure();
  const owner = trackCache.get(v.sid)?.index,
    map = owner?.maps.find((m) => m.mapId === v.mapId);
  const peer = v.filter.compare ? v.filter.against?.focus : undefined;
  if (
    !map ||
    !owner ||
    owner.sid !== v.sid ||
    !allowed(v.sid, v.mapId) ||
    (peer &&
      (v.filter.all ||
        !allowed(peer.sid, peer.mapId) ||
        !trackCache.has(peer.sid))) ||
    !Number.isSafeInteger(v.offset) ||
    v.offset < 0
  )
    throw Error("invalid");
  const key = JSON.stringify([v.sid, v.mapId, v.filter]);
  if (result?.key !== key) {
    const id = JSON.stringify([v.sid, v.mapId, v.filter.all, peer]);
    const previous = loaded?.id === id ? loaded : undefined;
    const rows: Track[] = previous?.rows ?? [];
    const sources: string[] = previous?.sources ?? [];
    if (!previous)
      for (const [sid, entry] of trackCache) {
        const ids = entry.index.maps
          .filter(
            (m) =>
              allowed(sid, m.mapId) &&
              ((sid === v.sid && m.mapId === map.mapId) ||
                (sid === peer?.sid && m.mapId === peer.mapId) ||
                (v.filter.all &&
                  map.quality?.patchVerified &&
                  map.patch &&
                  m.quality?.patchVerified &&
                  m.name === map.name &&
                  m.patch === map.patch)),
          )
          .map((m) => m.mapId);
        if (!ids.length) continue;
        sources.push(sid);
        const data: Track[] = json(await changeSize(entry.data, false));
        for (const row of data)
          if (ids.includes(row.mapId)) {
            if (
              ((sid !== v.sid && sid !== peer?.sid) ||
                scope.some((a) => a.team === row.team)) &&
              !allowed(sid, row.mapId, row.team)
            )
              continue;
            rows.push({ ...row, sid });
          }
        if (rows.reduce((n, r) => n + r.events.length, 0) > 300000)
          throw Error("storage");
      }
    ensure();
    loaded = { id, rows, sources };
    result = {
      key,
      data: aggregate(rows, v.filter, sources, { sid: v.sid, mapId: v.mapId }),
    };
  }
  if (
    v.branch &&
    (!Array.isArray(v.branch) ||
      v.branch.length !== 3 ||
      v.branch.some((n) => !Number.isSafeInteger(n) || n < 0))
  )
    throw Error("invalid");
  const data = result.data(v.offset, v.branch);
  if (bytes.encode(JSON.stringify(data)).length > 524288)
    throw Error("invalid");
  return data;
}
// Decrypted rounds are immutable. A weak key keeps adjacent pages and
// moment inspections on one event ordering without retaining evicted rounds.
const replayIndexes = new WeakMap<
  Round,
  {
    rows: ReturnType<typeof ordered>;
    kills: ReturnType<typeof eliminations>;
    frame?: ReturnType<typeof roundFrame>;
  }
>();
async function view(path: string) {
  ensure();
  const url = new URL(path, "https://device.invalid"),
    q = url.searchParams;
  if (
    !active ||
    url.origin !== "https://device.invalid" ||
    q.get("scopeId") !== "device"
  )
    throw Error("invalid");
  const n = Number(q.get("roundId")),
    gid = q.get("mapId")!;
  const m = active.maps.find((g) => g.mapId === gid)!;
  if (!allowed(active.sid, gid)) throw Error("invalid");
  const r = await loadRound(gid, n);
  let replay = replayIndexes.get(r);
  if (!replay) {
    const rows = ordered(r);
    replay = { rows, kills: eliminations(rows) };
    replayIndexes.set(r, replay);
  }
  const { rows, kills } = replay;
  const root = "/matches/" + active.sid;
  if (
    q.get("matchId") === active.sid &&
    url.pathname.endsWith("/analysis") &&
    url.pathname.startsWith("/deaths/")
  ) {
    const event = decodeURIComponent(url.pathname.split("/")[2]);
    const result = death(
      rows,
      rows.findIndex((e) => e.eventId === event),
      m.participants,
    );
    if (bytes.encode(JSON.stringify(result)).length > 524288)
      throw Error("invalid");
    return result;
  }
  if (
    q.get("matchId") === active.sid &&
    url.pathname.endsWith("/death-patterns") &&
    url.pathname.startsWith("/players/")
  ) {
    const player = decodeURIComponent(url.pathname.split("/")[2]);
    if (!m.participants.some((p) => p.id === player)) throw Error("invalid");
    const selected =
      q.get("history") === "true"
        ? [...histories.values()]
            .flat()
            .filter((r) => allowed(r.sid, r.mapId, r.team))
        : (histories.get(active.sid) ?? []);
    const report = patterns(selected, player);
    const offset = Number(q.get("start") ?? 0);
    const result = {
      excluded: report.excluded,
      total: report.patterns.length,
      series: new Set(
        selected.filter((o) => o.player === player).map((o) => o.sid),
      ).size,
      patterns: report.patterns.slice(offset, offset + 10),
    };
    if (bytes.encode(JSON.stringify(result)).length > 524288)
      throw Error("invalid");
    return result;
  }
  if (
    url.pathname.startsWith("/kills/") &&
    url.pathname.endsWith("/snapshot") &&
    q.get("matchId") === active.sid
  )
    return snapshot(
      rows,
      decodeURIComponent(url.pathname.split("/")[2]),
      Number(q.get("seconds")),
    );
  if (url.pathname === root + "/observations")
    return around(r, q.get("eventId")!, q.get("playerId")!);
  if (url.pathname !== root + "/replay/windows") throw Error("invalid");
  replay.frame ??= roundFrame(rows);
  const mask = [active.version, algorithm, active.heatVersion, gid, n].join(
    "-",
  );
  const cursor = q.get("cursor");
  const start = cursor
    ? Number(cursor.slice(mask.length + 1))
    : Number(q.get("start"));
  if (
    !Number.isInteger(start) ||
    start < 0 ||
    start >= r.frames.length ||
    (cursor && cursor !== mask + "-" + start)
  )
    throw Error("invalid");
  const page = {
    scopeId: "device",
    matchId: active.sid,
    mapId: gid,
    roundId: n,
    start,
    total: r.frames.length,
    mask,
    participants: m.participants,
    bounds: r.bounds,
    frame: replay.frame,
    kills,
    events: [] as any[],
    nextCursor: null as string | null,
    hasFacts: true,
    sourceVersions: ["GRID Starter · on device", rev],
    reason: "Observed event states. Map alignment is checked separately.",
  };
  const candidates = [];
  const timeline = q.get("timeline") === "true";
  for (const frame of rows.slice(start, start + 100)) {
    const event = timeline
      ? {
          ...(q.get("spatial") === "true"
            ? {
                samples: compact(frame.lanes),
                lifeSupport: frame.lifeSupport,
                full: frame.full,
                lifeBreaks: frame.lifeBreaks,
                objectiveConflict: frame.objectiveConflict,
              }
            : {}),
          positions: Object.keys(frame.lanes).filter(
            (pid) => frame.lanes[pid]?.position?.[2] === "Exact",
          ),
          ...Object.fromEntries(
            [
              "eventId",
              "tickNs",
              "time",
              "ordinal",
              "sequence",
              "session",
              "type",
              "role",
              "action",
              "order",
              "break",
              "paused",
              "elapsedMs",
            ].map((k) => [k, frame[k]]),
          ),
        }
      : frame;
    candidates.push(event);
  }
  const continuation = (count: number) =>
    start + count < r.frames.length ? mask + "-" + (start + count) : null;
  const length = prefixLength(
    candidates,
    (count) => reply({ ...page, nextCursor: continuation(count) }),
    continuation,
  );
  page.events = candidates.slice(0, length);
  if (!page.events.length) throw Error("invalid");
  page.nextCursor = continuation(length);
  return page;
}
async function run(cmd: string, value: any) {
  if (cmd === "connect") {
    await connect(value);
    return directory();
  }
  if (cmd === "directory") {
    ensure();
    if (Array.isArray(value?.catalog)) {
      if (
        value.catalog.length > 500 ||
        bytes.encode(JSON.stringify(value.catalog)).length > 524288
      )
        throw Error("invalid");
      const joined = localBrands(listing as Series[], value.catalog);
      ensure();
      if (bytes.encode(JSON.stringify(joined)).length > 524288)
        throw Error("invalid");
      return joined;
    }
    return listing.slice(value, value + 50);
  }
  if (cmd === "clear") {
    await connect(value, true);
    await commit((s) => s.clear());
    clearResults();
    active = undefined;
    current = undefined;
    histories.clear();
    trackCache.clear();
    scope = [];
    directoryGames.clear();
    universe = [];
    evidenceIndex.clear();
    invalidateFindings();
    scouting.clear();
    games = [];
    files.clear();
    usage = 0;
    return true;
  }
  if (cmd === "renew") {
    await connect(value);
    ensure();
    return true;
  }
  if (cmd === "scope") {
    ensure();
    if (JSON.stringify(scope) !== JSON.stringify(value.current ?? value))
      clearResults();
    const next = value.universe ?? value;
    if (JSON.stringify(next) !== JSON.stringify(universe)) {
      invalidateFindings();
      for (const id of evidenceIndex.keys())
        if (!next.some((a: Assignment) => a.sid === id && !a.pending))
          evidenceIndex.delete(id);
    }
    universe = next;
    scope = value.current ?? value;
    return [...trackCache.keys()];
  }
  if (cmd === "open") {
    ensure();
    if (!scope.some((a) => a.sid === value.sid)) throw Error("invalid");
    const held = trackCache.get(value.sid);
    const currentFull =
      active?.sid === value.sid && held?.index.version === active?.version;
    if (
      (value.compact || currentFull) &&
      held &&
      scouting.has(value.sid) &&
      !value.file
    ) {
      return {
        index: held.index,
        compact: !currentFull,
        reused: true,
        usage,
        received,
        attempts,
        retained: [...trackCache.keys()],
      };
    }
    const data = await openSeries(value.sid, value.file);
    return { ...data, retained: [...trackCache.keys()] };
  }
  if (cmd === "findings") return findings(value);
  if (cmd === "phase7") {
    ensure();
    const rows = [...scouting.values()]
      .flat()
      .filter((r) => allowed(r.sid, r.mapId, r.team));
    const result = phase7Observations(rows);
    if (bytes.encode(JSON.stringify(result)).length > 524288)
      throw Error("invalid");
    return result;
  }
  if (cmd === "scout") {
    ensure();
    const owner = trackCache.get(value.sid)?.index ?? active;
    if (
      !owner ||
      value.sid !== owner.sid ||
      !Number.isInteger(value.page) ||
      value.page < 0 ||
      ![value.q, value.other].every(
        (f) => Number.isInteger(f.n) && f.n >= 1 && f.n <= 10,
      )
    )
      throw Error("invalid");
    if (!scouting.has(owner.sid)) {
      if (owner.sid !== active?.sid) throw Error("invalid");
      const rows: TeamRound[] = [];
      for (const map of owner.maps)
        for (const n of map.rounds) {
          const r = await loadRound(map.mapId, n);
          if (active?.sid !== owner.sid) throw Error("expired");
          rows.push(...observe(owner.sid, map, n, ordered(r)));
        }
      keepSeries(owner.sid, rows);
    }
    const data = report(
      [...scouting.values()]
        .flat()
        .filter(
          (r) =>
            allowed(r.sid, r.mapId) &&
            (!scope.some((a) => a.team === r.team) ||
              allowed(r.sid, r.mapId, r.team)),
        ),
      value.q,
      value.other,
      value.page,
      value.coaching === true,
    );
    if (bytes.encode(JSON.stringify(data)).length > 524288)
      throw Error("invalid");
    return data;
  }
  if (cmd === "economy") {
    ensure();
    const owner = active;
    if (
      !owner ||
      value.sid !== owner.sid ||
      !allowed(owner.sid, value.mapId) ||
      !owner.maps.some((m) => m.mapId === value.mapId)
    )
      throw Error("invalid");
    const data = await read("economy-1/" + value.mapId);
    if (!data) throw Error("expired");
    const raw = await changeSize(data, false);
    if (owner !== active || raw.length > 524288) throw Error("invalid");
    return json(raw);
  }
  if (cmd === "moment") {
    ensure();
    const { sid, mapId, round, index, eventId } = value;
    const summary =
      trackCache.get(sid)?.index ?? (active?.sid === sid ? active : undefined);
    const compact = evidenceIndex.get(sid);
    if (
      !summary &&
      compact &&
      compact.version ===
        files.get("val/events_" + sid + "_grid.jsonl.zst")?.sha &&
      (json(compact.raw) as Input[]).some(
        (r) =>
          r.mapId === mapId &&
          r.round === round &&
          universe.some(
            (a) =>
              !a.pending &&
              a.sid === sid &&
              a.mapId === mapId &&
              a.team === r.team,
          ) &&
          r.contribution?.marks?.some(
            (f) => f.index === index && f.eventId === eventId,
          ),
      )
    )
      return { sid, mapId, round, index, eventId };
    const stats = summary?.stats.find(
      (r) => r.mapId === mapId && Number(r.round) === round,
    );
    if (
      !universe.some((a) => a.sid === sid && a.mapId === mapId && !a.pending) ||
      !summary ||
      !stats ||
      files.get("val/events_" + sid + "_grid.jsonl.zst")?.sha !==
        summary.version ||
      !validReference(
        { ...value, eventId: undefined },
        undefined,
        Number(stats.events),
      )
    )
      throw Error("invalid");
    // A position need not appear in combat history. Bind it to the same
    // authorized ordered frame used by replay before preview and launch.
    const anchored = scouting
      .get(sid)
      ?.some(
        (r) =>
          r.mapId === mapId &&
          r.round === round &&
          universe.some(
            (a) =>
              !a.pending &&
              a.sid === sid &&
              a.mapId === mapId &&
              a.team === r.team,
          ) &&
          r.contribution?.marks?.some(
            (f) => f.index === index && f.eventId === eventId,
          ),
      );
    if (
      !anchored &&
      !validReference(value, histories.get(sid), Number(stats.events))
    ) {
      if (!eventId || index == null || active?.sid !== sid)
        throw Error("invalid");
      const r = await loadRound(mapId, round);
      ensure();
      if (
        active !== summary ||
        !allowed(sid, mapId) ||
        (replayIndexes.get(r)?.rows ?? ordered(r))[index]?.eventId !== eventId
      )
        throw Error("invalid");
    }
    return { sid, mapId, round, index, eventId };
  }
  if (cmd === "tactics") return tactics(value);
  if (cmd === "view") return view(value);
  throw Error("invalid");
}
let queue = Promise.resolve();
let cancelled = false;
let generation = 0,
  scopeRevision: string | null = null,
  versioned = false;
const pending = new Set<string>(),
  stopped = new Set<string>();

self.onmessage = (e) => {
  const stamp: Stamp | undefined = e.data.stamp;
  if (e.data.cmd === "cancelRun") {
    const target = e.data.payload?.targetRun;
    const acknowledged = stamp?.runId === target && pending.has(target);
    if (acknowledged) {
      stopped.add(target);
      if (executing?.runId === target) transfer?.abort();
    }
    self.postMessage({
      command: "cancelRun",
      stamp,
      payload: { acknowledged },
    });
    return;
  }
  if (e.data.cmd === "invalidate") {
    if (
      Number.isSafeInteger(e.data.generation) &&
      e.data.generation > generation
    ) {
      generation = e.data.generation;
      scopeRevision = null;
      scope = [];
      universe = [];
      evidenceIndex.clear();
      invalidateFindings();
      clearResults();
      self.postMessage({
        command: "invalidate",
        generation,
        payload: { purged: true },
      });
    }
    return;
  }
  if (stamp) {
    versioned = true;
    if (e.data.cmd === "scope" && stamp.generation > generation)
      generation = stamp.generation;
    pending.add(stamp.runId);
  }
  if (e.data.cmd === "cancel") {
    cancelled = true;
    return;
  }
  queue = queue.then(async () => {
    const { id, cmd, value } = e.data;
    try {
      executing = stamp;
      requestId = id;
      if (
        versioned &&
        (!stamp ||
          stamp.origin !== "device" ||
          stamp.generation !== generation ||
          stopped.has(stamp.runId) ||
          (cmd !== "clear" && stamp.policyRevision !== rev) ||
          (cmd !== "scope" && scopeRevision !== stamp.scopeRevision))
      )
        throw Error("cancelled");
      if (stamp && cmd === "scope") {
        ensure();
        if (!stamp.scopeRevision) throw Error("invalid");
        if (scopeRevision !== stamp.scopeRevision) clearResults();
        scopeRevision = stamp.scopeRevision;
      }
      if (!["connect", "clear", "renew"].includes(cmd)) ensure();
      const cacheable = ["scout", "economy"].includes(cmd);
      const key = JSON.stringify([cmd, value]);
      const data =
        cacheable && memo.has(key) ? memo.get(key) : await run(cmd, value);
      if (cmd !== "clear") ensure();
      if (cacheable) {
        if (memo.size >= 6) memo.delete(memo.keys().next().value!);
        memo.set(key, data);
      }
      self.postMessage(boundedReply(reply(data)));
    } catch (err) {
      const error = err instanceof Error ? err.message : "";
      post({
        id,
        ...(err instanceof SourceFailure && { status: err.status }),
        error: [
          "cancelled",
          "expired",
          "quota",
          "integrity",
          "source",
          "timeout",
          "rights",
          "corrupt",
          "purge",
          "storage",
          "invalid",
        ].includes(error)
          ? error
          : "unavailable",
      });
    } finally {
      if (stamp) {
        stopped.delete(stamp.runId);
        pending.delete(stamp.runId);
      }
      executing = undefined;
      requestId = undefined;
      cancelled = false;
    }
  });
};
