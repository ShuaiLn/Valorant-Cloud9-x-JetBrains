// Only verified, size-bounded GRID blobs reach this decoder.
import { Decompress } from "fzstd";
import { capture, type Ledger } from "./economy";

export type RecordRow = Record<string, string>;
type Obj = Record<string, any>;
const encoder = new TextEncoder();
export function csv(bytes: Uint8Array) {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  let quoted = false,
    field = "",
    line: string[] = [],
    keys: string[] = [];
  const rows: RecordRow[] = [];
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i] ?? "\n";
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (ch === "," || ch === "\n")) {
      line.push(field.replace(/\r$/, ""));
      field = "";
      if (ch === "\n") {
        if (!keys.length) keys = line;
        else if (line.length > 1) {
          if (line.length !== keys.length) throw Error();
          const row = Object.fromEntries(keys.map((k, j) => [k, line[j]]));
          if (!row.title || row.title === "val") rows.push(row);
        }
        line = [];
      }
    } else field += ch;
  }
  if (quoted || !rows.length) throw Error();
  return rows;
}

export function clock(raw: string) {
  const m =
    /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,9}))?(Z|[+-]\d\d:\d\d)$/.exec(
      raw,
    );
  if (!m) throw Error();
  const d = m[2] ?? "";
  return {
    tick: BigInt(Date.parse(m[1] + m[3])) * 1000000n + BigInt(d.padEnd(9, "0")),
    precisionNs: 10 ** (9 - d.length),
  };
}
const objective: RecordRow = {
  pickupBomb: "Pickup",
  dropBomb: "Drop",
  transferBomb: "Transfer",
  beginPlantBomb: "Plant start",
  stopPlantBomb: "Plant stop",
  cancelPlantBomb: "Plant cancelled",
  plantBomb: "Planted",
  beginDefuseBomb: "Defuse start",
  reachDefuseBombCheckpoint: "Defuse checkpoint",
  stopDefuseBomb: "Defuse stop",
  cancelDefuseBomb: "Defuse cancelled",
  defuseBomb: "Defused",
  explodeBomb: "Detonated",
};
const baseFields = [
  "alive",
  "position",
  "currentHealth",
  "currentArmor",
  "side",
  "money",
  "orientation",
  "loadoutValue",
];
const extra = [
  "name",
  "character",
  "inventory",
  "abilities",
  "statusEffects",
  "loadoutValue",
  "participationStatus",
];
export type NativeFrame = { event: Obj; detail: Record<string, Obj> };
export type Round = {
  economy?: Ledger;
  mapId: string;
  roundId: number;
  frames: NativeFrame[];
  bounds: number[][] | null;
};
function scalar(k: string, v: any) {
  if (k === "position")
    return Number.isFinite(v?.x) && Number.isFinite(v?.y) ? [v.x, v.y] : null;
  if (k === "character") return v?.name ?? null;
  if (k === "alive") return typeof v === "boolean" ? v : null;
  if (["currentHealth", "currentArmor", "money", "loadoutValue"].includes(k))
    return Number.isSafeInteger(v) && v >= 0 ? v : null;
  return v ?? null;
}
function action(e: Obj) {
  const k = e.type;
  const role =
    k === "player-used-ability"
      ? "Cast"
      : k.includes("Bomb")
        ? "Spike"
        : /^player-(?:self|team)?killed-player$/.test(k)
          ? "Elimination"
          : k.includes("damaged")
            ? "Damage"
            : /assist/i.test(k)
              ? "Assist"
              : /heal/i.test(k)
                ? "Recovery"
                : null;
  const a: Obj = {};
  if (role || k === "team-won-round") {
    if (e.actor?.id) a.actor = e.actor.id;
    if (e.target?.id) a.target = e.target.id;
    const game = e.actor?.stateDelta?.game;
    if (role === "Cast" && e.target?.state?.name)
      a.ability = e.target.state.name;
    if (role === "Spike")
      a.objective =
        objective[k.replace(/^player-completed-/, "")] ??
        "Unclassified objective";
    if (role === "Elimination") {
      const used = Object.entries(game?.weaponKills ?? {}).filter(
        ([, v]) => Number.isSafeInteger(v) && Number(v) > 0,
      );
      if (used.length === 1) a.item = used[0][0];
    }
    if (role === "Damage") {
      const amount = e.target?.stateDelta?.game?.damageTaken;
      if (Number.isSafeInteger(amount) && amount > 0) {
        a.damage = amount;
        const sources = (game?.damageDealtSources ?? []).filter(
          (s: Obj) => s.damageAmount > 0,
        );
        if (sources.length === 1 && amount === sources[0].damageAmount) {
          const source = sources[0].source;
          if (typeof source === "string" || source?.name)
            a.source = source?.name ?? source;
        }
      }
    }
  }
  return { role, action: a };
}
function collection(previous: Obj | undefined, list: Obj[], at: number) {
  if (!Array.isArray(list)) return null;
  const out: Obj = { ...previous };
  for (const item of list) {
    if (
      typeof item?.id !== "string" ||
      (item.quantity !== undefined &&
        (!Number.isInteger(item.quantity) || item.quantity < 0))
    )
      return null;
    if (item.deleted || item.quantity === 0) {
      delete out[item.id];
      continue;
    }
    const next = { ...out[item.id] };
    for (const key of [
      "name",
      "quantity",
      "equipped",
      "stashed",
      "ready",
      "charges",
      "cooldown",
      "duration",
    ])
      if (key in item) next[key] = [item[key], at];
    out[item.id] = next;
  }
  return out;
}
class Decoder {
  session = 0;
  seq = -1;
  seen = new Set<string>();
  gid = "";
  number = 0;
  round?: Round;
  previous?: { tick: bigint; seq: number; session: number; paused: boolean };
  state = new Map<string, Obj>();
  freeze?: bigint;
  spike?: Obj;
  terminal = false;
  planted = false;
  conflict = false;
  valid: Set<string>;
  constructor(
    games: RecordRow[],
    private emit: (round: Round) => void,
  ) {
    this.valid = new Set(games.map((g) => g.session + "/" + g.game_id));
  }
  flush() {
    const r = this.round;
    if (!r) return;
    for (const [i, f] of r.frames.entries()) {
      const e = f.event;
      e.objectiveConflict = this.conflict;
      if (
        e.order !== "Conflicting" &&
        [r.frames[i - 1], r.frames[i + 1]].some(
          (v) => v?.event.tickNs === e.tickNs,
        )
      )
        e.order = "Bounded";
    }
    this.emit(r);
    this.round = undefined;
  }
  line(text: string) {
    if (!text.trim()) return;
    const raw = JSON.parse(text);
    const { tick, precisionNs } = clock(raw.occurredAt);
    const seq = raw.sequenceNumber;
    if (!Number.isSafeInteger(seq) || !Array.isArray(raw.events)) throw Error();
    if (
      raw.events.some(
        (e: Obj) => e.type === "grid-started-feed" && !this.seen.has(e.id),
      )
    ) {
      this.session++;
      this.seq = -1;
      this.gid = "";
      this.number = 0;
    }
    if (seq < this.seq) throw Error();
    this.seq = seq;
    for (const [ordinal, e] of raw.events.entries()) {
      if (!e.id || !e.type) throw Error();
      if (this.seen.has(e.id)) throw Error("Unverified duplicate");
      this.seen.add(e.id);
      const st = e.seriesState,
        g = st?.games?.at(-1);
      if (
        !g ||
        st.valid === false ||
        !this.valid.has(this.session + "/" + g.id)
      )
        continue;
      if (this.gid !== g.id) {
        this.gid = g.id;
        this.number = 0;
      }
      const n = g.segments
        ?.filter((s: Obj) => s.type === "round")
        .at(-1)?.sequenceNumber;
      if (n !== undefined) this.number = n;
      if (!this.number) continue;
      if (!Number.isSafeInteger(this.number) || this.number < 1) throw Error();
      const old = this.previous,
        paused = !!g.paused;
      const fresh =
        !this.round ||
        this.round.mapId !== g.id ||
        this.round.roundId !== this.number;
      if (fresh) {
        this.flush();
        this.round = {
          mapId: g.id,
          roundId: this.number,
          frames: [],
          bounds: null,
        };
        this.freeze = undefined;
        this.terminal = this.planted = this.conflict = false;
      }
      const r = this.round!;
      const cut = !old
        ? null
        : fresh || old.session !== this.session
          ? "New segment"
          : tick < old.tick
            ? "Clock reversal"
            : seq > old.seq + 1
              ? "Sequence gap"
              : tick - old.tick > 3000000000n
                ? "Observation gap"
                : null;
      if (cut === "Clock reversal" || cut === "Sequence gap") {
        this.freeze = undefined;
        this.conflict = true;
      }
      if (paused) this.freeze = undefined;
      if (e.type === "round-ended-freezetime" && !paused) this.freeze = tick;
      if (cut || paused || old?.paused || fresh) {
        this.state.clear();
        this.spike = undefined;
      }
      this.previous = { tick, session: this.session, seq, paused };
      const i = r.frames.length;
      // Freeze the prefix before applying this event. A cast target's charge
      // value belongs to the event and cannot prove prior availability.
      const prior =
        !cut &&
        !paused &&
        !old?.paused &&
        old &&
        old.tick < tick &&
        e.type === "player-used-ability"
          ? this.state.get(e.actor?.id)?.abilities?.[0]?.[e.target?.id]
          : undefined;
      const readyBefore =
        !!prior &&
        prior.ready?.[0] === true &&
        Number.isSafeInteger(prior.charges?.[0]) &&
        prior.charges[0] > 0 &&
        ["ready", "charges", "name"].every((k) => prior[k]?.[1] === i - 1) &&
        !!prior.name[0] &&
        prior.name[0] === e.target?.state?.name;
      capture(
        (r.economy ??= { round: r.roundId, moves: [] }),
        e,
        g,
        i,
        raw.occurredAt,
      );
      const full = e.includesFullState === true;
      if (full) this.state.clear();
      const ids = new Set<string>();
      // Preserve invalidations before scalar() collapses nulls and negative
      // damage remainders. An omitted field in a delta has different semantics.
      const lifeBreaks: string[] = [];
      for (const team of g.teams ?? [])
        for (const player of team.players ?? []) {
          const pid = player.id;
          if (!pid || !team.id || ids.has(pid)) throw Error();
          ids.add(pid);
          if (
            player.deleted ||
            ("alive" in player && typeof player.alive !== "boolean") ||
            ("currentHealth" in player &&
              (!Number.isSafeInteger(player.currentHealth) ||
                player.currentHealth <= 0))
          )
            lifeBreaks.push(pid);
          if (player.deleted) {
            this.state.delete(pid);
            continue;
          }
          const lane = this.state.get(pid) ?? Object.create(null);
          if (lane.team && lane.team[0] !== team.id) throw Error();
          if (player.alive === true && lane.alive?.[0] !== true)
            for (const k of [...baseFields, ...extra])
              if (!["name", "character", "participationStatus"].includes(k))
                delete lane[k];
          lane.team = [team.id, i];
          if (team.side != null) lane.side = [team.side, i];
          for (const key of [...baseFields, ...extra]) {
            if (!(key in player)) continue;
            let v = player[key];
            if (["inventory", "abilities", "statusEffects"].includes(key)) {
              if (key === "inventory") {
                if (!full && v && !v.items) continue;
                v = v?.items;
              }
              v = collection(lane[key]?.[0], v, i);
            } else v = scalar(key, v);
            lane[key] = [v, i];
          }
          this.state.set(pid, lane);
        }
      const measure = (pair: any[]) => {
        if (!pair || pair[0] == null) return null;
        const [v, at] = pair,
          src = r.frames[at]?.event;
        const elapsed = src ? Number(BigInt(src.tickNs) - tick) / 1e6 : 0;
        if (elapsed < -3000) return null;
        return [
          v,
          elapsed,
          at === i
            ? "Exact"
            : !elapsed
              ? "Coincident"
              : elapsed >= -1000
                ? "Nearby"
                : "Faded",
          at,
          src?.precisionNs ?? precisionNs,
        ];
      };
      const detail: Record<string, Obj> = Object.create(null),
        lanes: Obj = Object.create(null);
      for (const [pid, lane] of this.state) {
        const fields: Obj = {};
        for (const k of baseFields) fields[k] = measure(lane[k]);
        fields.possession = null;
        for (const item of Object.values<Obj>(lane.inventory?.[0] ?? {})) {
          const name = measure(item.name),
            qty = measure(item.quantity);
          if (
            name &&
            String(name[0]).toLowerCase() === "operator" &&
            qty?.[0] === 1 &&
            qty[3] === name[3]
          )
            fields.possession = name;
        }
        lanes[pid] = fields;
        if (fields.position?.[2] === "Exact") {
          const p = fields.position[0];
          if (!r.bounds) r.bounds = [[...p], [...p]];
          for (let j = 0; j < 2; j++) {
            r.bounds[0][j] = Math.min(r.bounds[0][j], p[j]);
            r.bounds[1][j] = Math.max(r.bounds[1][j], p[j]);
          }
        }
        // Keep nested field stamps for selected-player reads. Never serialize these in a page.
        detail[pid] = Object.fromEntries(
          extra.map((k) => [k, lane[k] ?? null]),
        );
      }
      const evidence = action(e);
      if (evidence.role === "Spike") {
        const act = evidence.action.objective;
        if (act === "Planted") {
          this.conflict ||= this.planted || this.terminal;
          this.planted = true;
        }
        if (["Defused", "Detonated"].includes(act)) {
          this.conflict ||= this.terminal;
          this.terminal = true;
        }
        this.spike = {
          actor: evidence.action.actor,
          action: act,
          time: raw.occurredAt,
          eventId: e.id,
        };
      }
      const event = {
        eventId: e.id,
        time: raw.occurredAt,
        tickNs: String(tick),
        precisionNs,
        session: this.session,
        sequence: seq,
        ordinal,
        type: e.type,
        order:
          cut === "Clock reversal"
            ? "Conflicting"
            : cut
              ? "Unknown"
              : "Verified",
        break: cut,
        ...(full ? { full: true } : {}),
        ...(lifeBreaks.length ? { lifeBreaks } : {}),
        paused,
        clockSeconds: g.clock?.currentSeconds ?? null,
        elapsedMs:
          this.freeze === undefined ? null : Number(tick - this.freeze) / 1e6,
        lanes,
        ...evidence,
        ...(readyBefore ? { readyBefore: true } : {}),
        lastSpikeEvent: this.spike,
      };
      if (i >= 1500 || encoder.encode(JSON.stringify(event)).length > 480000)
        throw Error();
      r.frames.push({ event, detail });
    }
  }
}
export async function decode(
  blob: Uint8Array,
  games: RecordRow[],
  save: (r: Round) => Promise<void>,
  progress: (n: number) => void,
) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let remainder = "",
    total = 0;
  const ready: Round[] = [];
  const index = new Decoder(games, (r) => ready.push(r));
  const z = new Decompress((chunk) => {
    total += chunk.length;
    if (total > 1024 * 1024 * 1024) throw Error();
    const lines = (remainder + decoder.decode(chunk, { stream: true })).split(
      "\n",
    );
    remainder = lines.pop()!;
    if (remainder.length > 8 * 1024 * 1024) throw Error();
    for (const line of lines) index.line(line);
  });
  const step = 16384;
  for (let start = 0; start < blob.length; start += step) {
    z.push(blob.subarray(start, start + step), start + step >= blob.length);
    while (ready.length) await save(ready.shift()!);
    progress(Math.min(100, Math.floor(((start + step) * 100) / blob.length)));
  }
  index.line(remainder + decoder.decode());
  index.flush();
  while (ready.length) await save(ready.shift()!);
}

export function around(r: Round, eid: string, pid: string) {
  const at = r.frames.findIndex((f) => f.event.eventId === eid);
  if (at < 0 || !r.frames[at].event.lanes[pid]) throw Error();
  const frame = (i: number) => {
    const f = r.frames[i];
    if (
      !f ||
      (i !== at &&
        (r.frames[Math.max(i, at)].event.break ||
          r.frames[i].event.paused ||
          r.frames[at].event.paused))
    )
      return null;
    const e = f.event;
    const field = (v: any[]) =>
      v
        ? {
            value: v[0],
            status: v[2],
            precisionNs: v[4],
            at: r.frames[v[3]].event.eventId,
            offsetMs: v[1],
          }
        : { value: null, status: "Unknown" };
    const reading = (pair: any[]) => {
      if (!pair || pair[0] == null) return field(null!);
      const [v, j] = pair,
        src = r.frames[j].event,
        ms = Number(BigInt(src.tickNs) - BigInt(e.tickNs)) / 1e6;
      return ms < -3000
        ? field(null!)
        : field([
            v,
            ms,
            j === i
              ? "Exact"
              : !ms
                ? "Coincident"
                : ms >= -1000
                  ? "Nearby"
                  : "Faded",
            j,
            src.precisionNs,
          ]);
    };
    const fields: Obj = Object.fromEntries(
      Object.entries<any>(e.lanes[pid] ?? {}).map(([k, v]) => [k, field(v)]),
    );
    for (const [k, pair] of Object.entries<any>(f.detail[pid] ?? {})) {
      const v = reading(pair);
      if (v.value && ["inventory", "abilities", "statusEffects"].includes(k)) {
        v.value = Object.fromEntries(
          Object.entries<Obj>(v.value).map(([id, item]) => [
            id,
            Object.fromEntries(
              Object.entries<any>(item).map(([name, p]) => [name, reading(p)]),
            ),
          ]),
        );
      }
      fields[k] = v;
    }
    return {
      time: e.time,
      offsetMs:
        Number(BigInt(e.tickNs) - BigInt(r.frames[at].event.tickNs)) / 1e6,
      lanes: e.lanes[pid] ? [{ id: pid, fields }] : [],
    };
  };
  return {
    detail: { before: frame(at - 1), at: frame(at), after: frame(at + 1) },
  };
}
