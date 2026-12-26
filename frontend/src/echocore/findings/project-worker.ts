// Project-only worker. Receives existing, reauthorized local replay pages.
import { observe } from "../../observed";
import { boundedReply } from "../services/envelope";
import { opportunities } from "../../deaths";
import { buildTrack } from "../../device-tactics";
import { annotate } from "./observations";
import { runtime } from "./runtime";
import type { Input } from "./merge";
import { bindOutcomes } from "../simulation/history";
const full = new Set<string>();
let bound = false;
const engine = runtime();
let inputs: Input[] = [],
  size = 0,
  complete = true;
self.onmessage = async ({ data }) => {
  try {
    const { game, round, events, until } = data;
    function ensure() {
      if (!Number.isFinite(until) || Date.now() >= until * 1000)
        throw Error("expired");
    }
    ensure();
    if (game) {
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
        const row = {
          ...r,
          contribution: annotate(r, events, deaths, tracks, game.participants),
        };
        if (!row.contribution) complete = false;
        size += new TextEncoder().encode(JSON.stringify(row)).length;
        if (size > 8 * 1024 * 1024) throw Error("storage");
        inputs.push(row);
      }
      self.postMessage({ ok: true });
    } else {
      if (!bound && complete && data.final) {
        bindOutcomes(inputs.filter((r) => full.has(r.sid)));
        bound = true;
      }
      const result = await engine.read(
        data.request,
        data.binding,
        data.final && complete,
        inputs,
        ensure,
        () => size,
      );
      // Keep the bounded, grant-checked observations for on-demand inspection.
      ensure();
      self.postMessage(boundedReply({ result }));
    }
  } catch (e) {
    const code = e instanceof Error ? e.message : "";
    self.postMessage({
      failed: ["evidence", "storage", "expired", "cancelled"].includes(code)
        ? code
        : "invalid",
    });
  }
};
