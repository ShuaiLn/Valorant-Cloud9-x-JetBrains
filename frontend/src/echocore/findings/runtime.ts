import { analyze, inspect, pages } from "../intelligence/model";
import { prefixLength } from "../services/envelope";
import { rank, merge, digest, type Merged, type Input } from "./merge";
import { chronological, type Focus } from "./reference";
const bytes = new TextEncoder();
const indexLimit = 8 * 1024 * 1024;
export type Request = {
  analysis?: import("../intelligence/model").Query;
  focus: Focus;
  revision?: string;
  id?: string;
  offset?: number;
};
export function runtime() {
  let projection: { key: string; parts: ReturnType<typeof pages> } | undefined;
  let contributions: { key: string; items: Merged; size: number } | undefined;
  let ranking:
    | { revision: string; items: ReturnType<typeof rank>; final: boolean }
    | undefined;
  function invalidateFindings() {
    projection = undefined;
    contributions = undefined;
    ranking = undefined;
  }
  async function read(
    value: Request,
    key: string,
    final: boolean,
    rows: Input[],
    ensure: () => void,
    indexBytes: () => number,
    envelope: (data: unknown) => unknown = (result) => ({ result }),
  ) {
    ensure();
    if (
      ![
        "general",
        "attack",
        "defense",
        "operator",
        "utility",
        "economy",
        "composition",
      ].includes(value.focus)
    )
      throw Error("invalid");
    const offset = value.offset ?? 0;
    if (offset && !value.revision) throw Error("invalid");
    if (!Number.isSafeInteger(offset) || offset < 0) throw Error("invalid");
    if (contributions?.key !== key) {
      const items = await merge(rows);
      let size = indexBytes();
      for (const x of items) {
        size += bytes.encode(
          JSON.stringify(
            [x.id, x.sentence, x.examples, x.relation, x.base],
            (_k, v) => (typeof v === "bigint" ? v.toString() : v),
          ),
        ).length;
        if (size > indexLimit) throw Error("storage");
      }
      ensure();
      contributions = { key, items, size };
      projection = undefined;
      ranking = undefined;
    }
    const revision = await digest(["reference-v2", key, value.focus, final]);
    ensure();
    if (value.revision && value.revision !== revision) throw Error("cancelled");
    if (ranking?.revision !== revision) {
      const items = rank(contributions.items, value.focus);
      if (!final)
        items.sort(
          (a, b) =>
            chronological(a.first, b.first) ||
            (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
        );
      ranking = { revision, items, final };
    }
    if (value.analysis) {
      if (value.revision !== revision) throw Error("expired");
      const binding = JSON.stringify([revision, value.analysis]);
      if (projection?.key !== binding) {
        projection = undefined;
        const parts = pages(
          analyze(rows, ranking.items, value.analysis, final),
        );
        let size = contributions.size;
        for (const part of parts) {
          size += bytes.encode(JSON.stringify(part)).length;
          if (size > indexLimit) throw Error("storage");
        }
        projection = { key: binding, parts };
      }
      const batch = projection.parts[offset];
      if (!batch) throw Error("invalid");
      return { ...batch, rows: undefined, revision };
    }
    if (value.id) {
      const found = ranking.items.find((x) => x.id === value.id);
      if (!found || value.revision !== revision) throw Error("invalid");
      const links = found.examples
        .slice(offset, offset + 8)
        .map(({ sid, mapId, round, eventId, index }) => ({
          sid,
          mapId,
          round,
          eventId,
          index,
        }));
      const detail = {
        rows: undefined,
        revision,
        ...inspect(rows, ranking.items, found, offset, final),
        links,
        next:
          offset + links.length < found.examples.length
            ? offset + links.length
            : null,
        observed: found.positive.size,
        known: found.opportunities
          ? [...found.positive].filter((u) => found.opportunities!.has(u))
              .length
          : null,
        total: found.opportunities?.size ?? null,
        association: found.matched
          ? (100 * found.matched.signed) / found.matched.result.eligible
          : null,
      };
      if (bytes.encode(JSON.stringify(detail)).length > 510000)
        throw Error("storage");
      return detail;
    }
    const rowsPage = ranking.items.slice(offset, offset + 100).map((x) => ({
      id: x.id,
      sentence: x.sentence,
      score: final ? x.result.display : null,
    }));
    const total = ranking.items.length;
    const next = (n: number) => (offset + n < total ? offset + n : null);
    const n = prefixLength(
      rowsPage,
      (count) => envelope({ revision, final, rows: [], next: next(count) }),
      next,
    );
    return { revision, final, rows: rowsPage.slice(0, n), next: next(n) };
  }
  return { read, invalidateFindings };
}
