import { Profile } from "./device-tactics";
import { observe, type TeamRound } from "./observed";
import { report } from "./scouting";
import type { Ledger } from "./economy";
import { death, opportunities, patterns, type Opportunity } from "./deaths";
import { ordered, eliminations, snapshot } from "./moments";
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
const post = (data: unknown) => self.postMessage(data);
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
type Person = {
  id: string;
  name: string;
  team: string;
  teamId: string;
  agent: string;
};
type Game = {
  mapId: string;
  name: string;
  patch: string;
  participants: Person[];
  rounds: number[];
};
type Summary = {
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
    !grant?.enabled ||
    grant.revision !== rev ||
    !["judge", "participant"].includes(grant.audience) ||
    !grant.material ||
    now() >= grant.until ||
    now() >= grant.cacheUntil ||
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
  if (db && grant.namespace !== g.namespace) throw Error("expired");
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
    until = grant.cacheUntil;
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
  usage += body.byteLength;
}
async function read(key: string) {
  ensure();
  const item = await request<Item | undefined>(store().get(key));
  if (!item || item.until <= now()) return;
  const { iv, body, until } = item;
  try {
    return new Uint8Array(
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
  } catch {
    throw Error("corrupt");
  }
}
async function remote(url: string, max: number) {
  ensure();
  if (++attempts > 18) throw Error("quota");
  const response = await fetch(url, {
    mode: "cors",
    redirect: "error",
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok || !response.body)
    throw Error(
      response.status === 429 || response.status === 403 ? "quota" : "source",
    );
  const reader = response.body.getReader(),
    out = new Uint8Array(max);
  let size = 0;
  try {
    while (true) {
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
  return {
    series: series.map((s) => ({
      id: s.series_id,
      date: s.scheduled_start,
      teams: s.teams,
      event: s.event,
      size: files.get(s.file)!.size,
    })),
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
const scouting = new Map<string, TeamRound[]>();
function keepSeries(sid: string, rows: TeamRound[]) {
  scouting.delete(sid);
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
  const existing = await read("index");
  current = undefined;
  profiles = undefined;
  active = undefined;
  if (existing && !file) {
    const index: Summary = json(existing);
    if (
      index.sid === sid &&
      index.version === ref.sha &&
      index.economyVersion === 2
    ) {
      active = index;
      if (!scouting.has(sid)) {
        const saved = await read("scouting-1");
        if (saved) keepSeries(sid, json(await changeSize(saved, false)));
      }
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
  const roster = csv(await source("meta/rosters.csv")).filter(
    (p) => p.series_id === sid && p.participation_status === "active",
  );
  const maps: Game[] = eligible.map((g) => {
    const participants = roster
      .filter((p) => p.game_id === g.game_id)
      .map((p) => ({
        id: p.player_id,
        name: p.player_name,
        team: p.team_name,
        teamId: p.team_id,
        agent: p.character_name,
      }));
    if (new Set(participants.map((p) => p.id)).size !== participants.length)
      throw Error("invalid");
    return {
      mapId: g.game_id,
      name: g.map,
      patch: g.patch,
      participants,
      rounds: [],
    };
  });
  const index: Summary = {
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
      observations.push(...observe(sid, map, r.roundId, ordered(r)));
      if (r.economy) {
        const rows = ledgers.get(r.mapId) ?? [];
        rows.push(r.economy);
        ledgers.set(r.mapId, rows);
        delete r.economy;
      }
      cases.push(
        ...opportunities(
          ordered(r),
          map.participants,
          sid,
          r.mapId,
          map.name,
          map.patch,
          r.roundId,
        ),
      );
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
    }
    const data = bytes.encode(JSON.stringify(rows));
    await put("economy-1/" + gid, await changeSize(data, true));
  }
  await put("death-1", bytes.encode(JSON.stringify(cases)));
  remember(sid, cases);
  const derived = await changeSize(
    bytes.encode(JSON.stringify(observations)),
    true,
  );
  const metadata = bytes.encode(JSON.stringify(index));
  if (usage + derived.length + metadata.length + 32 <= cap)
    await put("scouting-1", derived);
  await put("index", metadata);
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
let profiles:
  { owner: Summary; mapId: string; players: Map<string, Profile> } | undefined;
async function tactics(value: {
  sid: string;
  mapId: string;
  pid: string;
  offset: number;
}) {
  ensure();
  const owner = active;
  const map = owner?.maps.find((m) => m.mapId === value.mapId);
  if (
    !owner ||
    owner.sid !== value.sid ||
    !map ||
    !map.participants.some((p) => p.id === value.pid) ||
    !Number.isSafeInteger(value.offset) ||
    value.offset < 0
  )
    throw Error("invalid");
  if (profiles?.owner !== owner || profiles.mapId !== map.mapId) {
    const players = new Map(map.participants.map((p) => [p.id, new Profile()]));
    for (const n of map.rounds) {
      ensure();
      if (active !== owner) throw Error("expired");
      const rows = ordered(await loadRound(map.mapId, n));
      for (const [id, profile] of players) profile.add(rows, n, id);
    }
    if (active !== owner) throw Error("expired");
    profiles = { owner, mapId: map.mapId, players };
  }
  const result = profiles.players.get(value.pid)!.page(value.offset);
  if (bytes.encode(JSON.stringify(result)).length > 524288)
    throw Error("invalid");
  return result;
}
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
  const r = await loadRound(gid, n);
  const rows = ordered(r);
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
        ? [...histories.values()].flat()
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
  const mask = [active.version, algorithm, gid, n].join("-");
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
    kills: eliminations(rows),
    events: [] as any[],
    nextCursor: null as string | null,
    hasFacts: true,
    sourceVersions: ["GRID Starter · on device", rev],
    reason:
      "Observed event states. Raw XY only. Floor and map transform unverified.",
  };
  let left = 524288 - bytes.encode(JSON.stringify(page)).length - 256;
  for (const event of rows.slice(start, start + 100)) {
    left -= bytes.encode(JSON.stringify(event)).length + 1;
    if (left < 0) break;
    page.events.push(event);
  }
  if (!page.events.length) throw Error("invalid");
  const end = start + page.events.length;
  if (end < r.frames.length) page.nextCursor = mask + "-" + end;
  return page;
}
async function run(cmd: string, value: any) {
  if (cmd === "connect") {
    await connect(value);
    return directory();
  }
  if (cmd === "clear") {
    await connect(value, true);
    await commit((s) => s.clear());
    profiles = undefined;
    active = undefined;
    current = undefined;
    histories.clear();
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
  if (cmd === "open") return openSeries(value.sid, value.file);
  if (cmd === "scout") {
    ensure();
    const owner = active;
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
      const rows: TeamRound[] = [];
      for (const map of owner.maps)
        for (const n of map.rounds) {
          const r = await loadRound(map.mapId, n);
          if (active !== owner) throw Error("expired");
          rows.push(...observe(owner.sid, map, n, ordered(r)));
        }
      keepSeries(owner.sid, rows);
    }
    const data = report(
      [...scouting.values()].flat(),
      value.q,
      value.other,
      value.page,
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
      !owner.maps.some((m) => m.mapId === value.mapId)
    )
      throw Error("invalid");
    const data = await read("economy-1/" + value.mapId);
    if (!data) throw Error("expired");
    const raw = await changeSize(data, false);
    if (owner !== active || raw.length > 524288) throw Error("invalid");
    return json(raw);
  }
  if (cmd === "tactics") return tactics(value);
  if (cmd === "view") return view(value);
  throw Error("invalid");
}
self.onmessage = async (e) => {
  const { id, cmd, value } = e.data;
  try {
    const data = await run(cmd, value);
    if (cmd !== "clear") ensure();
    post({ id, data });
  } catch (err) {
    const error = err instanceof Error ? err.message : "";
    post({
      id,
      error: [
        "expired",
        "quota",
        "integrity",
        "source",
        "rights",
        "corrupt",
        "storage",
        "invalid",
      ].includes(error)
        ? error
        : "unavailable",
    });
  }
};
