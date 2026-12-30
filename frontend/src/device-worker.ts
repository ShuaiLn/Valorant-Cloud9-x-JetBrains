import { bindOutcomes } from "./echocore/simulation/history";
import { pack, unpack, cost } from "./echocore/findings/capacity";
import {
  boundedRequest,
  boundedReply,
  prefixLength,
} from "./echocore/services/envelope";
import { anchorCasts } from "./echocore/intelligence/followup";
import { weaponRecord } from "./echocore/intelligence/weapons";
import { annotate } from "./echocore/findings/observations";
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
import {
  GridSource,
  SourceFailure,
  rev,
  reserve,
  type Spending,
  type FileRef,
} from "./device-source";
const algorithm = "device-1";
const cap = 96 * 1024 * 1024;
const bytes = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
let executing: Stamp | undefined, requestId: number | undefined;
const post = (data: object) =>
  self.postMessage(
    boundedReply(
      executing ? { id: requestId, stamp: executing, ...data } : data,
    ),
  );
type Grant = {
  enabled: boolean;
  revision: string;
  audience: string;
  until: number;
  cacheUntil: number;
  cutoff: number;
  existingBudget?: boolean;
  material: string;
  namespace: string;
};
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
const source = new GridSource(ensure, hold);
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
    db.onversionchange = () => {
      cancelled = true;
      db.close();
    };
  }
  if (!deleting && g.material)
    vaultKey = await crypto.subtle.importKey(
      "raw",
      Uint8Array.from(g.material.match(/../g)!, (x) => parseInt(x, 16)),
      "AES-GCM",
      false,
      ["encrypt", "decrypt"],
    );
  if (!deleting) {
    await locked(async () => {
      if (!(await request(store().getKey(ledger)))) {
        if (g.existingBudget) throw Error("quota");
        await writeBudget({ attempts: 0, received: 0 });
      }
      const old = await budget();
      source.attempts = old.attempts;
      source.received = old.received;
    });
  }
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
async function scan() {
  const items = await request<Item[]>(store().getAll());
  if (
    items.some(
      (x) =>
        !Number.isFinite(x.until) ||
        typeof x.key !== "string" ||
        !(x.body instanceof ArrayBuffer),
    )
  ) {
    if (items.some((x) => x.key === ledger && !(x.body instanceof ArrayBuffer)))
      throw Error("quota");
    await commit((s) => {
      for (const x of items)
        if (
          x.key !== ledger &&
          (!Number.isFinite(x.until) || !(x.body instanceof ArrayBuffer))
        )
          s.delete(x.key);
    });
    throw Error("corrupt");
  }
  const expired = items.filter((x) => x.until <= now());
  if (expired.length)
    await commit((s) => expired.forEach((x) => s.delete(x.key)));
  return items
    .filter((x) => !expired.includes(x))
    .reduce((n, x) => n + x.body.byteLength, 0);
}
// The budget belongs to this code/origin vault, not the current Worker.
const ledger = "directory/transfer-v1";
async function locked<T>(fn: () => Promise<T>): Promise<T> {
  if (!navigator.locks) throw Error("storage");
  return await navigator.locks.request("echocore-grid-" + grant.namespace, fn);
}
async function budget(): Promise<Spending> {
  const item = await request<Item | undefined>(store().get(ledger));
  if (!item) throw Error("quota");
  if (!Number.isFinite(item.until) || item.until <= now()) throw Error("quota");
  try {
    const raw = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: item.iv.slice(),
        additionalData: bytes.encode(
          [rev, algorithm, ledger, item.until].join("/"),
        ),
      },
      vaultKey,
      item.body,
    );
    const value = json(new Uint8Array(raw));
    if (
      !Number.isSafeInteger(value.attempts) ||
      value.attempts < 0 ||
      !Number.isSafeInteger(value.received) ||
      value.received < 0
    )
      throw Error();
    return value;
  } catch {
    throw Error("quota");
  }
}
async function writeBudget(v: Spending) {
  const until = grant.cutoff;
  if (!Number.isFinite(until) || until <= now()) throw Error("expired");
  // Fixed-width encrypted counters keep a reservation from changing the storage charge.
  const item = await seal(
    ledger,
    bytes.encode(JSON.stringify(v).padEnd(64)),
    until,
  );
  ensure();
  await commit((s) => s.put(item));
}
// A bounded automatic recovery may only read already-authorized local units.
let localRecovery = false;
async function hold(max: number) {
  if (localRecovery) throw Error("missing");
  const spending = await locked(async () => {
    ensure();
    const v = reserve(await budget(), max);
    await writeBudget(v);
    return v;
  });
  return {
    spending,
    settle: async (actual: number) => {
      if (
        actual >= max ||
        cancelled ||
        (executing && stopped.has(executing.runId))
      )
        return spending;
      return locked(async () => {
        const current = await budget();
        if (current.attempts < spending.attempts || current.received < max)
          throw Error("quota");
        const v = { ...current, received: current.received - max + actual };
        await writeBudget(v);
        return v;
      });
    },
  };
}
let usage = 0;
async function seal(
  key: string,
  data: Uint8Array,
  until: number,
): Promise<Item> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: bytes.encode([rev, algorithm, key, until].join("/")),
    },
    vaultKey,
    data.slice(),
  );
  return { key, iv, body, until };
}
async function put(key: string, data: Uint8Array) {
  ensure();
  const { iv, body, until } = await seal(
    key,
    data,
    Math.min(grant.cacheUntil, cacheDeadline, now() + 86400),
  );
  if (usage + body.byteLength > cap) throw Error("storage");
  ensure();
  await commit((s) => s.put({ key, iv, body, until }));
  cacheDeadline = Math.min(cacheDeadline, until);
  usage += body.byteLength;
}
async function read(key: string) {
  ensure();
  const item = await request<Item | undefined>(store().get(key));
  if (!item || item.until <= now()) return;
  try {
    const plain = await decrypt(item);
    cacheDeadline = Math.min(cacheDeadline, item.until);
    return plain;
  } catch {
    try {
      await commit((s) => s.delete(key));
    } catch {
      throw Error("purge");
    }
    throw Error("corrupt");
  }
}
async function decrypt(item: Item) {
  const { iv, body, until, key } = item;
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
    return plain;
  } catch {
    throw Error("corrupt");
  }
}
function json(b: Uint8Array) {
  return JSON.parse(new TextDecoder().decode(b));
}
async function directoryFile(entries: Map<string, FileRef>, path: string) {
  const f = entries.get(path);
  if (!f) throw Error("source");
  const key = "directory/" + path;
  const prior = await read(key);
  const data = await source.file(f, prior);
  if (!prior) await put(key, data);
  return data;
}
let listing: unknown[] = [];
async function directory() {
  ensure();
  usage = await scan();
  const saved = await read("directory/tree");
  const raw = saved ?? (await source.manifest());
  const manifest = json(raw);
  if (manifest.sha !== rev || manifest.truncated) throw Error("integrity");
  const entries = new Map<string, FileRef>();
  for (const f of manifest.tree as FileRef[]) {
    if (
      !/^(LICENSE\.md|meta\/(?:games|rosters)\.csv|val\/(?:series\.csv|events_\d+_grid\.jsonl\.zst))$/.test(
        f.path,
      )
    )
      continue;
    if (entries.has(f.path)) throw Error("integrity");
    entries.set(f.path, f);
  }
  if (
    entries.get("LICENSE.md")?.sha !==
    "034c3a19e1e2f0c9120d908a9c41cd30d6a81be8"
  )
    throw Error("rights");
  if (!saved) await put("directory/tree", raw);
  let completed = 1;
  const progress = () => post({ units: { completed, total: 5 } });
  progress();
  await directoryFile(entries, "LICENSE.md");
  completed++;
  progress();
  const rows = csv(await directoryFile(entries, "meta/games.csv")).filter(
    (g) =>
      g.finished === "True" && g.session_valid === "True" && g.winner_team_id,
  );
  completed++;
  progress();
  const maps = directoryMaps(
    rows,
    csv(await directoryFile(entries, "meta/rosters.csv")),
  );
  completed++;
  progress();
  const ids = new Set(rows.map((g) => g.series_id));
  const series = csv(await directoryFile(entries, "val/series.csv"))
    .filter(
      (s) =>
        ids.has(s.series_id) &&
        entries.has(s.file) &&
        s.file === "val/events_" + s.series_id + "_grid.jsonl.zst",
    )
    .sort(
      (a, b) => Date.parse(b.scheduled_start) - Date.parse(a.scheduled_start),
    );
  const next = series.map((s) => ({
    id: s.series_id,
    date: s.scheduled_start,
    teams: s.teams,
    maps: maps.get(s.series_id),
    event: s.event,
    size: entries.get(s.file)!.size,
  }));
  if (!next.length || !maps.size || next.some((s) => !s.maps?.length))
    throw Error("source");
  const index = await cachedIndex();
  if (!index && !active) await purgeUnbound(entries);
  const cached = index && (await complete(index)) ? index.sid : undefined;
  ensure();
  files = entries;
  completed++;
  progress();
  games = rows;
  directoryGames = maps;
  listing = next;
  return {
    cached,
    series: listing.slice(0, 50),
    total: listing.length,
    usage,
    received: source.received,
    attempts: source.attempts,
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
const histories = new Map<string, Uint8Array>();
const scouting = new Map<string, Uint8Array>();
const evidenceIndex = new Map<string, { version: string; raw: Uint8Array }>();
const {
  dispatch: readFindings,
  cached: cachedFindings,
  invalidateFindings,
  meter,
} = runtime();
const expand = (block: Uint8Array) => unpack<Input[]>(block, meter);
const casesFor = async (sid: string) =>
  histories.has(sid) ? unpack<Opportunity[]>(histories.get(sid)!, meter) : [];
async function resident() {
  const rows: Input[] = [];
  for (const block of scouting.values()) {
    rows.push(...(await expand(block)));
    ensure();
  }
  return rows;
}
function releaseHistory(sid: string) {
  histories.delete(sid);
  meter.set("deaths/" + sid, 0);
}
function releaseEvidence(sid: string) {
  evidenceIndex.delete(sid);
  meter.set("index/" + sid, 0);
}
async function retainEvidence(sid: string) {
  const current = scouting.get(sid),
    version = trackCache.get(sid)?.index.version;
  if (!current) return;
  invalidateFindings();
  if (version && universe.some((a) => a.sid === sid && !a.pending)) {
    ensure();
    const rows = (await expand(current)).filter((r) =>
      universe.some(
        (a) =>
          !a.pending &&
          a.sid === sid &&
          a.team === r.team &&
          a.mapId === r.mapId,
      ),
    );
    const raw = await pack(rows, meter);
    ensure();
    meter.set(
      "index/" + sid,
      cost(JSON.stringify([sid, version]), [raw]),
      "core/" + sid,
    );
    evidenceIndex.set(sid, { version, raw });
  } else meter.set("core/" + sid, 0);
  scouting.delete(sid);
}
let universe: Assignment[] = [];

async function findings(value: any) {
  ensure();
  const members = universe.filter((a) => !a.pending);
  const version = (sid: string) =>
    trackCache.get(sid)?.index.version ?? evidenceIndex.get(sid)?.version;
  const valid = (sid: string) =>
    !!version(sid) &&
    version(sid) === files.get("val/events_" + sid + "_grid.jsonl.zst")?.sha;
  const authorized = members.filter((a) => valid(a.sid));
  const key = JSON.stringify([
    rev,
    universe,
    authorized.map((a) => version(a.sid)),
  ]);
  const hit = cachedFindings(value, key, ensure, () => 0, reply);
  if (hit) return hit;
  clearResults();
  const cached = [...evidenceIndex.entries()].filter(
    ([sid]) => valid(sid) && !scouting.has(sid),
  );
  const available = await resident();
  for (const [, entry] of cached) {
    available.push(...(await expand(entry.raw)));
    ensure();
  }
  const rows = available.filter((r) =>
    authorized.some(
      (a) => a.sid === r.sid && a.team === r.team && a.mapId === r.mapId,
    ),
  );
  const final =
    members.length > 0 &&
    rows.every((r) => !!r.contribution) &&
    members.length === universe.length &&
    members.every((a) => {
      const map = trackCache
        .get(a.sid)
        ?.index.maps.find((m) => m.mapId === a.mapId);
      return !map
        ? !!evidenceIndex.has(a.sid) &&
            rows.some(
              (r) =>
                r.sid === a.sid &&
                r.team === a.team &&
                r.mapId === a.mapId &&
                r.contribution,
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
  return readFindings(value, key, final, rows, ensure, () => 0, reply);
}

async function keepSeries(sid: string, rows: Input[]) {
  bindOutcomes(rows);
  const block = await pack(rows, meter);
  ensure();
  invalidateFindings();
  clearResults();
  if (!scouting.has(sid) && scouting.size >= 10)
    await retainEvidence(
      [...scouting.keys()].find((id) => id !== active?.sid)!,
    );
  meter.set("core/" + sid, cost(sid, [block]), "index/" + sid);
  evidenceIndex.delete(sid);
  scouting.delete(sid);
  scouting.set(sid, block);
}
async function remember(sid: string, rows: Opportunity[]) {
  const block = await pack(rows, meter);
  ensure();
  invalidateFindings();
  clearResults();
  meter.set("deaths/" + sid, cost(sid, [block]));
  histories.set(sid, block);
  if (histories.size > 10)
    releaseHistory([...histories.keys()].find((id) => id !== active?.sid)!);
}
// A checked header can identify missing partitions. It cannot certify them.
async function cachedIndex() {
  try {
    const data = await read("index");
    if (data) return json(data) as Summary;
  } catch (error) {
    if (!(error instanceof Error) || error.message !== "corrupt") throw error;
  }
}
async function complete(index: Summary) {
  const keys = new Set(await request(store().getAllKeys()));
  return index.maps.every((m) =>
    m.rounds.every((n) => keys.has(keyOf(m.mapId, n))),
  );
}
// The index bound all derived records to one historical game. Without it,
// only directory units, the allowance and a separately pinned input survive.
async function purgeUnbound(entries: Map<string, FileRef>) {
  await locked(async () => {
    const keys = await request(store().getAllKeys());
    if (keys.includes("index")) return;
    const orphaned = keys.filter((k) => !String(k).startsWith("directory/"));
    if (!orphaned.length) return;
    let keep: IDBValidKey | undefined;
    const raw = orphaned.filter((k) => String(k).startsWith("raw/"));
    if (raw.length === 1) {
      const ref = [...entries.values()].find(
        (f) => f.path.startsWith("val/events_") && "raw/" + f.sha === raw[0],
      );
      if (ref) {
        try {
          const data = await read(String(raw[0]));
          if (data) {
            await source.file(ref, data);
            keep = raw[0];
          }
        } catch (error) {
          if (
            !(error instanceof Error) ||
            !["corrupt", "integrity"].includes(error.message)
          )
            throw error;
        }
      }
    }
    ensure();
    await commit((s) => {
      for (const key of orphaned) if (key !== keep) s.delete(key);
    });
    usage = await scan();
  });
}
const requiredDirectory = [
  "tree",
  "LICENSE.md",
  "meta/games.csv",
  "meta/rosters.csv",
  "val/series.csv",
].map((path) => "directory/" + path);
async function verified(key: string) {
  ensure();
  try {
    return !!(await read(key));
  } catch (error) {
    if (error instanceof Error && error.message === "corrupt") return false;
    throw error;
  }
}
async function healthy(deep = false) {
  ensure();
  if (!listing.length || !directoryGames.size || !files.size || !games.length)
    return false;
  const keys = new Set(await request(store().getAllKeys()));
  const required = [...requiredDirectory];
  if (active) {
    if (
      files.get("val/events_" + active.sid + "_grid.jsonl.zst")?.sha !==
      active.version
    )
      return false;
    required.push(
      "index",
      ...active.maps.flatMap((m) => m.rounds.map((n) => keyOf(m.mapId, n))),
    );
  }
  if (required.some((k) => !keys.has(k))) return false;
  if (deep) {
    for (const k of required) if (!(await verified(k))) return false;
    const data = active && (await read("index"));
    if (active && (!data || json(data).version !== active.version))
      return false;
  }
  ensure();
  return true;
}
type Swap = {
  id: string;
  index: Summary;
  items: Map<string, Item>;
  generation: number;
  scope: string | null;
  previous?: string;
  round?: Round;
  deadline: number;
};
let staged: Swap | undefined;
let swapTimer: ReturnType<typeof setTimeout> | undefined;
function discardSwap() {
  clearTimeout(swapTimer);
  staged = undefined;
}
let replacing: IDBTransaction | undefined;
async function publish(id: string) {
  const next = staged;
  if (!next || id !== next.id) throw Error("cancelled");
  const { items, index } = next;
  const check = () => {
    ensure();
    if (
      staged !== next ||
      generation !== next.generation ||
      scopeRevision !== next.scope ||
      Date.now() >= next.deadline
    )
      throw Error("cancelled");
    if (
      files.get("val/events_" + index.sid + "_grid.jsonl.zst")?.sha !==
        index.version ||
      !scope.some((a) => a.sid === index.sid) ||
      !items.has("index") ||
      index.maps.some((m) =>
        m.rounds.some((n) => !items.has(keyOf(m.mapId, n))),
      )
    )
      throw Error("integrity");
  };
  try {
    await locked(async () => {
      check();
      const prior = await read("index");
      if ((prior ? json(prior).version : undefined) !== next.previous)
        throw Error("cancelled");
      for (const item of items.values()) {
        check();
        if (item.until <= now()) throw Error("expired");
        await decrypt(item);
      }
      const keys = await request(store().getAllKeys());
      let size = 0;
      for (const key of keys)
        if (String(key).startsWith("directory/")) {
          const item = await request<Item>(store().get(key));
          size += item.body.byteLength;
        }
      for (const v of items.values()) size += v.body.byteLength;
      if (size > cap) throw Error("storage");
      check();
      const old = active;
      active = undefined;
      current = undefined;
      try {
        await commit((s) => {
          replacing = s.transaction;
          for (const k of keys)
            if (!String(k).startsWith("directory/")) s.delete(k);
          for (const item of items.values())
            if (item.key !== "index") s.put(item);
          s.put(items.get("index")!);
        });
      } catch (error) {
        active = old;
        throw error;
      } finally {
        replacing = undefined;
      }
      clearResults();
      active = index;
      usage = size;
    });
    return true;
  } finally {
    discardSwap();
  }
}
async function openSeries(
  sid: string,
  file?: File,
  compact = false,
  defer = false,
) {
  discardSwap();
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
  post({ stage: "device.cache" });
  const existing = await cachedIndex();
  // Keep the current replay usable until the replacement is verified.
  function replaceReplay() {
    current = undefined;
    clearResults();
    active = undefined;
  }
  if (existing && !file) {
    const index = existing;
    if (
      index.sid === sid &&
      index.version === ref.sha &&
      index.heatVersion === 5 &&
      index.economyVersion === 2
    ) {
      replaceReplay();
      active = index;
      if (!(await healthy(true))) {
        await run("repair", { sid, localOnly: localRecovery });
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
        await remember(sid, opportunitiesHere);
      }
      if (!scouting.has(sid)) {
        const inputs: Input[] = [];
        const deaths = await casesFor(sid);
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
            const native = await loadRound(m.mapId, n);
            const rows = ordered(native);
            const tracks = buildTrack(m, n, rows);
            const same = cached.filter(
              (x) => x.mapId === m.mapId && x.round === n,
            );
            for (const r of same.length ? same : observe(sid, m, n, rows)) {
              anchorCasts(r, rows, m.participants);
              inputs.push({
                ...r,
                weapon: weaponRecord(
                  r,
                  rows,
                  m.participants,
                  ledgers.find((l) => l.round === n),
                  native.frames,
                ),
                contribution: annotate(
                  r,
                  rows,
                  deaths,
                  tracks,
                  m.participants,
                  ledgers.find((l) => l.round === n),
                ),
              });
            }
          }
        }
        await keepSeries(sid, inputs);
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
          await rememberTracks(index, stored);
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
      return {
        index,
        reused: true,
        received: source.received,
        usage,
        attempts: source.attempts,
      };
    }
  }
  const space = await navigator.storage.estimate();
  if (space.quota && space.quota - (space.usage ?? 0) < cap)
    throw Error("storage");
  const prior = file
    ? new Uint8Array(await file.arrayBuffer())
    : await read("raw/" + ref.sha);
  post({ stage: "device.open" });
  const data = await source.file(ref, prior);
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
  // Compact background loads never displace the currently published replay.
  const background = compact && !!existing && existing.sid !== sid;
  const items = new Map<string, Item>();
  let candidateSize = 0;
  async function stage(key: string, data: Uint8Array) {
    if (background) return;
    ensure();
    const item = await seal(
      key,
      data,
      Math.min(grant.cacheUntil, cacheDeadline, now() + 86400),
    );
    candidateSize += item.body.byteLength;
    if (usage + candidateSize > cap) throw Error("storage");
    items.set(key, item);
  }
  await stage("raw/" + ref.sha, data);
  let last = -1;
  const tracks: Track[] = [];
  let points = 0;
  const cases: Opportunity[] = [];
  const observations: TeamRound[] = [];
  const originals = new WeakMap<TeamRound, TeamRound["casts"]>();
  const ledgers = new Map<string, Ledger[]>();
  post({ stage: "device.decode" });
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
      for (const row of observed) {
        originals.set(row, row.casts);
        anchorCasts(row, rows, map.participants);
        observations.push(
          Object.assign(row, {
            weapon: weaponRecord(
              row,
              rows,
              map.participants,
              r.economy,
              r.frames,
            ),
            contribution: annotate(
              row,
              rows,
              opportunitiesHere,
              roundTracks,
              map.participants,
              r.economy,
            ),
          }),
        );
      }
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
      await stage(keyOf(r.mapId, r.roundId), packed);
    },
    (pct) => {
      if (pct !== last) {
        last = pct;
        post({ pct });
      }
    },
  );
  post({ stage: "device.store" });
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
    await stage("economy-1/" + gid, await changeSize(data, true));
  }
  for (const m of maps) finish(m, index.stats);
  await stage("death-1", bytes.encode(JSON.stringify(cases)));
  await remember(sid, cases);
  const derived = await changeSize(
    bytes.encode(
      JSON.stringify(
        observations.map((input: Input) => {
          const { contribution, weapon, ...row } = input;
          return { ...row, casts: originals.get(input) ?? row.casts };
        }),
      ),
    ),
    true,
  );
  const metadata = bytes.encode(JSON.stringify(index));
  if (usage + candidateSize + derived.length + metadata.length + 32 <= cap)
    await stage("scouting-1", derived);
  await stage("index", metadata);
  const positions = await changeSize(
    bytes.encode(JSON.stringify(tracks)),
    true,
  );
  if (positions.length > cap / 3) throw Error("storage");
  if (usage + candidateSize + positions.length + 16 <= cap)
    await stage("tracks-5", positions);
  await rememberTracks(index, positions);
  for (const row of observations) originals.delete(row);
  await keepSeries(sid, observations);
  ensure();
  let swap: string | undefined;
  if (!background) {
    const id = crypto.randomUUID();
    staged = {
      id,
      index,
      items,
      generation,
      scope: scopeRevision,
      previous: existing?.version,
      deadline: Date.now() + 75000,
    };
    swapTimer = setTimeout(discardSwap, 75000);
    if (defer) swap = id;
    else await publish(id);
  }
  return {
    compact: background,
    swap,
    index,
    reused: false,
    received: source.received,
    usage,
    attempts: source.attempts,
  };
}
async function loadRound(gid: string, n: number) {
  ensure();
  if (!active?.maps.find((g) => g.mapId === gid)?.rounds.includes(n))
    throw Error("invalid");
  if (current?.mapId === gid && current.roundId === n) return current;
  const index = await read("index");
  if (!index || json(index).version !== active.version) throw Error("missing");
  const data = await read(keyOf(gid, n));
  if (!data) throw Error("missing");
  const round: Round = json(await changeSize(data, false));
  if (round.mapId !== gid || round.roundId !== n) throw Error("invalid");
  current = round;
  return round;
}
let scope: Assignment[] = [];
const trackCache = new Map<string, { index: Summary; data: Uint8Array }>();
const memo = new Map<string, Uint8Array>();
function clearResults() {
  memo.clear();
  meter.set("memo", 0);
}
async function rememberTracks(index: Summary, data: Uint8Array) {
  if (trackCache.get(index.sid)?.index.version !== index.version)
    clearResults();
  const previous = trackCache.get(index.sid)?.data.length ?? 0;
  while (
    trackCache.size + Number(!trackCache.has(index.sid)) > 10 ||
    [...trackCache.values()].reduce((a, b) => a + b.data.length, 0) -
      previous +
      data.length >
      cap / 3
  ) {
    const first = [...trackCache.keys()].find(
      (sid) => sid !== active?.sid && sid !== index.sid,
    );
    if (!first) throw Error("storage");
    clearResults();
    await retainEvidence(first);
    trackCache.delete(first);
    releaseHistory(first);
  }
  ensure();
  trackCache.delete(index.sid);
  trackCache.set(index.sid, { index, data });
}
async function keepTracks(index: Summary, rows: Track[], persist: boolean) {
  const packed = await changeSize(bytes.encode(JSON.stringify(rows)), true);
  if (packed.length > cap / 3) throw Error("storage");
  await rememberTracks(index, packed);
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
  // Expanded position tracks and the aggregate closure are scratch only.
  const rows: Track[] = [];
  const sources: string[] = [];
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
  const project = aggregate(rows, v.filter, sources, {
    sid: v.sid,
    mapId: v.mapId,
  });
  if (
    v.branch &&
    (!Array.isArray(v.branch) ||
      v.branch.length !== 3 ||
      v.branch.some((n) => !Number.isSafeInteger(n) || n < 0))
  )
    throw Error("invalid");
  const data = project(v.offset, v.branch);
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
function published() {
  return active;
}
async function view(path: string, swap?: string) {
  const candidate = swap && staged?.id === swap ? staged : undefined;
  if (swap && !candidate) throw Error("cancelled");
  const active = candidate?.index ?? published();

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
  let r: Round;
  if (candidate) {
    const item = candidate.items.get(keyOf(gid, n));
    if (!item || item.until <= now()) throw Error("missing");
    if (candidate.round?.mapId !== gid || candidate.round.roundId !== n) {
      const row: Round = json(await changeSize(await decrypt(item), false));
      if (row.mapId !== gid || row.roundId !== n) throw Error("integrity");
      candidate.round = row;
    }
    r = candidate.round;
  } else r = await loadRound(gid, n);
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
        ? (await Promise.all([...histories.keys()].map(casesFor)))
            .flat()
            .filter((r) => allowed(r.sid, r.mapId, r.team))
        : await casesFor(active.sid);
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
  if (cmd === "health") return healthy(value?.deep === true);
  if (cmd === "repair") {
    const owner = active;
    if (
      !owner ||
      owner.sid !== value.sid ||
      !scope.some((a) => a.sid === owner.sid && !a.pending)
    )
      throw Error("missing");
    const version = files.get(
      "val/events_" + owner.sid + "_grid.jsonl.zst",
    )?.sha;
    if (!version || owner.version !== version) throw Error("integrity");
    current = undefined;
    // Cache corruption is confined to the failed unit. Keep all other
    // committed encrypted records and source holds.
    for (const key of requiredDirectory)
      if (!(await verified(key))) {
        await directory();
        break;
      }
    if (!(await verified("index"))) {
      usage = await scan();
      await put("index", bytes.encode(JSON.stringify(owner)));
    }
    const index = await read("index");
    if (!index || json(index).version !== version) throw Error("cancelled");
    const absent = new Set<string>();
    for (const m of owner.maps)
      for (const n of m.rounds) {
        const key = keyOf(m.mapId, n);
        if (!(await verified(key))) absent.add(key);
        else if (m.mapId === value.mapId && n === value.round) {
          try {
            await loadRound(m.mapId, n);
          } catch (error) {
            if (
              !(error instanceof Error) ||
              !["missing", "corrupt", "invalid"].includes(error.message)
            )
              throw error;
            absent.add(key);
          }
        }
      }
    if (absent.size) {
      const ref = files.get("val/events_" + owner.sid + "_grid.jsonl.zst")!;
      let cached: Uint8Array | undefined;
      try {
        cached = await read("raw/" + version);
      } catch (error) {
        if (!(error instanceof Error) || error.message !== "corrupt")
          throw error;
      }
      if (!cached && value.localOnly) throw Error("missing");
      const raw = await source.file(ref, cached);
      const missing = new Map<string, Item>();
      const cutoff = Math.min(cacheDeadline, grant.cacheUntil, now() + 86400);
      if (!cached)
        missing.set(
          "raw/" + version,
          await seal("raw/" + version, raw, cutoff),
        );
      post({ stage: "device.decode" });
      await decode(
        raw,
        games.filter((g) => g.series_id === owner.sid),
        async (r) => {
          ensure();
          const key = keyOf(r.mapId, r.roundId);
          if (!absent.has(key)) return;
          const map = structuredClone(
            owner.maps.find((m) => m.mapId === r.mapId)!,
          );
          const rows = ordered(r);
          for (const track of buildTrack(
            map,
            r.roundId,
            rows,
            measure(map, r),
          )) {
            for (const point of track.events) {
              const event = rows[point.index];
              (event.lifeSupport ??= Object.create(null))[track.pid] = [
                point.state,
                point.source ?? null,
              ];
            }
          }
          const block = await changeSize(bytes.encode(JSON.stringify(r)), true);
          missing.set(key, await seal(key, block, cutoff));
          absent.delete(key);
        },
        (pct) => post({ pct }),
      );
      if (absent.size) throw Error("integrity");
      await locked(async () => {
        const same = await read("index");
        if (!same || json(same).version !== version) throw Error("cancelled");
        const total =
          (await scan()) +
          [...missing.values()].reduce((s, x) => s + x.body.byteLength, 0);
        if (total > cap) throw Error("storage");
        ensure();
        await commit((s) => missing.forEach((item) => s.put(item)));
        usage = total;
      });
    }
    ensure();
    if (!(await healthy(true))) throw Error("missing");
    current = undefined;
    clearResults();
    return {
      sid: owner.sid,
      version,
      usage,
      received: source.received,
      attempts: source.attempts,
    };
  }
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
    discardSwap();
    await connect(value, true);
    await commit((s) => s.clear());
    clearResults();
    active = undefined;
    current = undefined;
    for (const sid of histories.keys()) releaseHistory(sid);
    trackCache.clear();
    scope = [];
    directoryGames.clear();
    universe = [];
    for (const sid of evidenceIndex.keys()) releaseEvidence(sid);
    invalidateFindings();
    for (const sid of scouting.keys()) meter.set("core/" + sid, 0);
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
    if (staged?.scope !== scopeRevision) discardSwap();
    if (JSON.stringify(scope) !== JSON.stringify(value.current ?? value))
      clearResults();
    const next = value.universe ?? value;
    if (JSON.stringify(next) !== JSON.stringify(universe)) {
      invalidateFindings();
      for (const id of evidenceIndex.keys())
        if (!next.some((a: Assignment) => a.sid === id && !a.pending))
          releaseEvidence(id);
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
      trackCache.delete(value.sid);
      trackCache.set(value.sid, held);
      return {
        index: held.index,
        compact: !currentFull,
        reused: true,
        usage,
        received: source.received,
        attempts: source.attempts,
        retained: [...trackCache.keys()],
      };
    }
    const data = await openSeries(
      value.sid,
      value.file,
      value.compact,
      value.defer,
    );
    return { ...data, retained: [...trackCache.keys()] };
  }
  if (cmd === "findings" || cmd === "observations")
    return findings({ ...value, observations: cmd === "observations" });
  if (cmd === "phase7") {
    ensure();
    const rows = (await resident())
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
          if (active?.sid !== owner.sid) throw Error("cancelled");
          rows.push(...observe(owner.sid, map, n, ordered(r)));
        }
      await keepSeries(owner.sid, rows);
    }
    const data = report(
      (await resident())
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
    // An absent optional economy projection is not a lost replay.
    if (!data) throw Error("unavailable");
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
      (await expand(compact.raw)).some(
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
          (r.contribution?.marks?.some(
            (f) => f.index === index && f.eventId === eventId,
          ) ||
            (r.weapon?.patch === r.patch &&
              [r.weapon?.anchor, ...(r.weapon?.events ?? [])].some(
                (f) => f && f.index === index && f.eventId === eventId,
              ))),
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
    const anchored =
      scouting.has(sid) &&
      (await expand(scouting.get(sid)!)).some(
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
          (r.contribution?.marks?.some(
            (f) => f.index === index && f.eventId === eventId,
          ) ||
            (r.weapon?.patch === r.patch &&
              [r.weapon?.anchor, ...(r.weapon?.events ?? [])].some(
                (f) => f && f.index === index && f.eventId === eventId,
              ))),
      );
    if (
      !anchored &&
      !validReference(value, await casesFor(sid), Number(stats.events))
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
  if (cmd === "swap") {
    if (value.drop) {
      if (staged?.id === value.id) discardSwap();
      return true;
    }
    return publish(value.id);
  }
  if (cmd === "view")
    return typeof value === "string"
      ? view(value)
      : view(value.path, value.swap);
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
  try {
    boundedRequest(e.data);
  } catch {
    self.postMessage({ id: e.data?.id, error: "storage" });
    return;
  }
  const stamp: Stamp | undefined = e.data.stamp;
  if (e.data.cmd === "cancelRun") {
    const target = e.data.payload?.targetRun;
    const acknowledged = stamp?.runId === target && pending.has(target);
    if (acknowledged) {
      stopped.add(target);
      if (executing?.runId === target) {
        source.abort();
        try {
          replacing?.abort();
        } catch {
          /* Commit already settled. */
        }
      }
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
      source.abort();
      discardSwap();
      try {
        replacing?.abort();
      } catch {
        /* Commit already settled. */
      }
      generation = e.data.generation;
      scopeRevision = null;
      scope = [];
      universe = [];
      for (const sid of evidenceIndex.keys()) releaseEvidence(sid);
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
    source.abort();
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
      const cacheable = ["scout", "economy", "tactics"].includes(cmd);
      const key = JSON.stringify([cmd, value]);
      const hit = cacheable ? memo.get(key) : undefined;
      localRecovery =
        ["repair", "connect", "open"].includes(cmd) &&
        value?.localOnly === true;
      const data = hit ? await unpack(hit, meter) : await run(cmd, value);
      if (cmd !== "clear") ensure();
      if (cacheable && !hit) {
        const block = await pack(data, meter);
        ensure();
        if (memo.size >= 6) memo.delete(memo.keys().next().value!);
        const size = [...memo].reduce(
          (n, [k, b]) => n + cost(k, [b]),
          cost(key, [block]),
        );
        try {
          meter.set("memo", size);
          memo.set(key, block);
        } catch {
          clearResults();
        }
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
          "access",
          "quota",
          "integrity",
          "source",
          "timeout",
          "rights",
          "missing",
          "corrupt",
          "purge",
          "storage",
          "invalid",
          "evidence",
        ].includes(error)
          ? error
          : "unavailable",
      });
    } finally {
      if (stamp) {
        stopped.delete(stamp.runId);
        pending.delete(stamp.runId);
      }
      localRecovery = false;
      executing = undefined;
      requestId = undefined;
      cancelled = false;
    }
  });
};
