import { analyze, inspect, pages } from "../intelligence/model";
import { prefixLength } from "../services/envelope";
import {
  rank,
  merge,
  digest,
  type Merged,
  type Input,
  type Row,
} from "./merge";
import { chronological, type Focus } from "./reference";
const bytes = new TextEncoder();
const indexLimit = 8 * 1024 * 1024;
export type Request = {
  observations?: boolean;
  snapshot?: string;
  analysis?: import("../intelligence/model").Query;
  focus: Focus;
  revision?: string;
  id?: string;
  offset?: number;
};
// Keep large indexes lossless in Worker RAM. Never persist them or relax the
// independent wire cap. Only a new focus, detail or projection needs expansion.
type Index = {
  key: string;
  size: number;
  items?: Merged;
  packed?: Uint8Array[];
};
async function retain(
  key: string,
  items: Merged,
  base: number,
  ensure: () => void,
): Promise<Index> {
  let size = base;
  const encode = (_k: string, v: unknown) =>
    typeof v === "bigint"
      ? { $integer: String(v) }
      : v instanceof Set
        ? { $set: [...v] }
        : v;
  const packed: Uint8Array[] = [];
  for (let i = 0; i < items.length; i += 128) {
    const chunk = bytes.encode(JSON.stringify(items.slice(i, i + 128), encode));
    size += chunk.length;
    if (size > indexLimit / 2) break;
  }
  if (size <= indexLimit / 2) return { key, size, items };
  size = base;
  for (let i = 0; i < items.length; i += 256) {
    ensure();
    const chunk = JSON.stringify(items.slice(i, i + 256), encode);
    const stream = new Blob([chunk])
      .stream()
      .pipeThrough(new CompressionStream("gzip"));
    const block = new Uint8Array(await new Response(stream).arrayBuffer());
    size += block.byteLength;
    if (size > indexLimit) throw Error("storage");
    packed.push(block);
  }
  ensure();
  return { key, size, packed };
}
async function restore(index: Index, ensure: () => void) {
  if (index.items) return index.items;
  const items: Merged[number][] = [];
  for (const block of index.packed!) {
    ensure();
    const stream = new Blob([block.slice()])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"));
    const text = await new Response(stream).text();
    items.push(
      ...JSON.parse(text, (_k, v) =>
        v?.$integer !== undefined
          ? BigInt(v.$integer)
          : v?.$set
            ? new Set(v.$set)
            : v,
      ),
    );
  }
  ensure();
  return items;
}
export function runtime() {
  let projection: { key: string; parts: ReturnType<typeof pages> } | undefined;
  let contributions: Index | undefined;
  let ranking:
    | {
        revision: string;
        summary: Row[];
        size: number;
        items?: ReturnType<typeof rank>;
      }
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
    const incomplete = rows.some((r) => !r.contribution);
    if (incomplete) final = false;
    const offset = value.offset ?? 0;
    if (offset && !(value.observations ? value.snapshot : value.revision))
      throw Error("invalid");
    if (!Number.isSafeInteger(offset) || offset < 0) throw Error("invalid");
    // Unranked projections use the same scoped rounds, never a ranking cursor.
    if (value.observations) {
      if (!value.analysis || value.revision || value.id) throw Error("invalid");
      const snapshot = await digest([
        "observations-v1",
        key,
        final,
        value.analysis,
      ]);
      ensure();
      if (offset && value.snapshot !== snapshot) throw Error("cancelled");
      const batch = project(
        snapshot,
        [],
        contributions?.key === key
          ? (ranking?.size ?? contributions.size)
          : indexBytes(),
      );
      const observations: typeof batch & {
        snapshot: string;
        final: boolean;
        rows?: never;
        revision?: never;
      } = { ...batch, snapshot, final };
      return observations;
    }
    function project(
      binding: string,
      items: ReturnType<typeof rank>,
      size: number,
    ) {
      if (!rows.length) throw Error("evidence");
      if (projection?.key !== binding) {
        projection = undefined;
        const parts = pages(analyze(rows, items, value.analysis!, final));
        for (const part of parts) {
          size += bytes.encode(JSON.stringify(part)).length;
          if (size > indexLimit) throw Error("storage");
        }
        ensure();
        projection = { key: binding, parts };
      }
      const batch = projection.parts[offset];
      if (!batch) throw Error("invalid");
      return batch;
    }
    const revision = await digest(["reference-v2", key, value.focus, final]);
    ensure();
    if (value.revision && value.revision !== revision) throw Error("cancelled");
    const binding = JSON.stringify([revision, value.analysis]);
    if (value.analysis) {
      if (value.revision !== revision) throw Error("expired");
      if (projection?.key === binding) {
        const batch = projection.parts[offset];
        if (!batch) throw Error("invalid");
        return { ...batch, rows: undefined, revision };
      }
    }
    let merged: Merged[number][] | undefined;
    if (contributions?.key !== key) {
      invalidateFindings();
      const items = await merge(rows);
      ensure();
      contributions = await retain(key, items, indexBytes(), ensure);
      merged = items;
    }
    let items = ranking?.revision === revision ? ranking.items : undefined;
    if (
      ranking?.revision !== revision ||
      ((value.id || value.analysis) && !items)
    ) {
      if (ranking?.revision !== revision) projection = undefined;
      items = rank(
        merged ?? (await restore(contributions, ensure)),
        value.focus,
      );
      if (!final)
        items.sort(
          (a, b) =>
            chronological(a.first, b.first) ||
            (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
        );
      if (ranking?.revision !== revision) {
        const summary = items.map((x) => ({
          id: x.id,
          sentence: x.sentence,
          score: final ? x.result.display : null,
        }));
        const size =
          contributions.size + bytes.encode(JSON.stringify(summary)).length;
        if (size > indexLimit) throw Error("storage");
        ensure();
        ranking = {
          revision,
          summary,
          size,
          items: contributions.packed ? undefined : items,
        };
      }
    }
    if (value.analysis) {
      const batch = project(binding, items!, ranking.size);
      return { ...batch, rows: undefined, revision };
    }
    if (value.id) {
      const found = items!.find((x) => x.id === value.id);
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
        ...inspect(rows, items!, found, offset, final),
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
    const rowsPage = ranking.summary.slice(offset, offset + 100);
    const total = ranking.summary.length;
    const next = (n: number) => (offset + n < total ? offset + n : null);
    const n = prefixLength(
      rowsPage,
      (count) =>
        envelope({
          revision,
          final,
          ...(incomplete ? { incomplete: true } : {}),
          rows: [],
          next: next(count),
        }),
      next,
    );
    return {
      revision,
      final,
      ...(incomplete ? { incomplete: true } : {}),
      rows: rowsPage.slice(0, n),
      next: next(n),
    };
  }
  return { read, invalidateFindings };
}
