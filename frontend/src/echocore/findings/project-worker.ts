// Project-only worker. Receives existing, reauthorized local replay pages.
import { anchorCasts } from "../intelligence/followup";
import { weaponRecord } from "../intelligence/weapons";
import { observe } from "../../observed";
import { pack, unpack, cost } from "./capacity";
import { boundedReply, boundedRequest } from "../services/envelope";
import { opportunities } from "../../deaths";
import { buildTrack } from "../../device-tactics";
import { annotate } from "./observations";
import { runtime } from "./runtime";
import type { Input } from "./merge";
import { bindOutcomes } from "../simulation/history";
const full = new Set<string>();
let bound = false;
const engine = runtime();
const blocks: Uint8Array[] = [];
let complete = true;
let assembling: { key: string; events: Record<string, any>[] } | undefined;
self.onmessage = async ({ data }) => {
  try {
    boundedRequest(data);
    const { game, round, until } = data;
    function ensure() {
      if (!Number.isFinite(until) || Date.now() >= until * 1000)
        throw Error("expired");
    }
    ensure();
    if (game) {
      const start = data.start ?? 0,
        total = data.total ?? data.events.length;
      const key = JSON.stringify([game, round, until, total]);
      if (
        !Array.isArray(data.events) ||
        !data.events.length ||
        data.events.length > 100 ||
        !Number.isSafeInteger(total) ||
        total > 30000 ||
        !Number.isSafeInteger(start) ||
        start < 0 ||
        start + data.events.length > total ||
        bound
      )
        throw Error("invalid");
      if (start === 0) assembling = { key, events: [] };
      if (assembling?.key !== key || assembling.events.length !== start)
        throw Error("invalid");
      assembling.events.push(...data.events);
      if (assembling.events.length < total) {
        self.postMessage({ ok: true });
        return;
      }
      const events = assembling.events;
      assembling = undefined;
      const inputs: Input[] = [];
      if (game.fullSeries) full.add(game.sid);
      const deaths = opportunities(
        events,
        game.participants,
        game.sid,
        game.mapId,
        game.name,
        game.patch,
        round,
      );
      const tracks = buildTrack(game, round, events);
      const observed = observe(game.sid, game, round, events);
      if (
        Object.keys(game.members).some(
          (id) => !observed.some((r) => r.team === id),
        )
      )
        complete = false;
      for (const r of observed) {
        if (!Object.hasOwn(game.members, r.team)) continue;
        anchorCasts(r, events, game.participants);
        const row = {
          ...r,
          weapon: weaponRecord(r, events, game.participants),
          contribution: annotate(r, events, deaths, tracks, game.participants),
        };
        if (!row.contribution) complete = false;
        inputs.push(row);
      }
      const block = await pack(inputs, engine.meter);
      ensure();
      engine.invalidateFindings();
      engine.meter.set(
        "evidence",
        cost(JSON.stringify([...full]), [...blocks, block]),
      );
      blocks.push(block);
      self.postMessage({ ok: true });
    } else {
      if (assembling) throw Error("invalid");
      const hit = engine.cached(data.request, data.binding, ensure, () =>
        cost(JSON.stringify([...full]), blocks),
      );
      if (hit) {
        const result = await hit;
        ensure();
        self.postMessage(boundedReply({ result }));
        return;
      }
      const inputs: Input[] = [];
      for (const block of blocks) {
        ensure();
        inputs.push(...(await unpack<Input[]>(block, engine.meter)));
      }
      if (complete && data.final) {
        bindOutcomes(inputs.filter((r) => full.has(r.sid)));
        bound = true;
      }
      const result = await engine.dispatch(
        data.request,
        data.binding,
        data.final && complete,
        inputs,
        ensure,
        () => cost(JSON.stringify([...full]), blocks),
      );
      // Keep the bounded, grant-checked observations for on-demand inspection.
      ensure();
      self.postMessage(boundedReply({ result }));
    }
  } catch (e) {
    assembling = undefined;
    const code = e instanceof Error ? e.message : "";
    self.postMessage({
      failed: ["evidence", "storage", "expired", "cancelled"].includes(code)
        ? code
        : "invalid",
    });
  }
};
