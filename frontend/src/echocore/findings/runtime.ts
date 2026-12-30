import {
  advanced,
  type Request as OperatorRequest,
} from "../intelligence/advanced";
import {
  associations,
  type AssociationQuery,
} from "../intelligence/associations";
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
import {
  chronological,
  prepare,
  type Components,
  type Focus,
} from "./reference";
import { Capacity, pack, unpack, cost } from "./capacity";
const bytes = new TextEncoder();
export type Request = {
  advanced?: OperatorRequest;
  utility?: AssociationQuery;
  observations?: boolean;
  snapshot?: string;
  analysis?: import("../intelligence/model").Query;
  focus: Focus;
  revision?: string;
  id?: string;
  offset?: number;
};
// Intern the shared eligibility sets once. First is the first chronological
// evidence reference and can be recovered without storing it twice.
type Index = { key: string; dictionary: Uint8Array; blocks: Uint8Array[] };
type Compact = Omit<
  Merged[number],
  "opportunities" | "first" | "positive" | "base"
> & {
  components: Components;
  pool?: number;
};
export function runtime(meter = new Capacity()) {
  const links = associations(meter);
  let projection:
    | { scope: string; final: boolean; key: string; parts: Uint8Array[] }
    | undefined;
  let contributions: Index | undefined;
  let ranking:
    | {
        final: boolean;
        incomplete: boolean;
        revision: string;
        summary: Uint8Array[];
        count: number;
        ranked: number;
      }
    | undefined;
  function discardProjection() {
    projection = undefined;
    meter.set("projection", 0);
  }
  function invalidateFindings() {
    links.clear();
    discardProjection();
    contributions = undefined;
    ranking = undefined;
    for (const owner of ["ranking", "dictionary", "contributions"])
      meter.set(owner, 0);
  }
  async function retain(key: string, items: Merged, ensure: () => void) {
    const pools = new Map<Set<string>, number>();
    const blocks: Uint8Array[] = [];
    try {
      for (let i = 0; i < items.length; i += 256) {
        ensure();
        const chunk = items
          .slice(i, i + 256)
          .map(({ first, opportunities, positive, base, ...row }) => {
            if (opportunities && !pools.has(opportunities))
              pools.set(opportunities, pools.size);
            return {
              ...row,
              components: base.components,
              pool: opportunities && pools.get(opportunities),
            };
          });
        blocks.push(await pack(chunk, meter, true));
        ensure();
        meter.set("contributions", cost(key, blocks));
      }
      const dictionary = await pack([...pools.keys()], meter, true);
      ensure();
      meter.set("dictionary", dictionary.length);
      if (!blocks.length) meter.set("contributions", cost(key, blocks));
      return { key, dictionary, blocks };
    } catch (error) {
      invalidateFindings();
      throw error;
    }
  }
  async function restore(index: Index, ensure: () => void) {
    const pools = await unpack<Set<string>[]>(index.dictionary, meter, true);
    const items: Merged[number][] = [];
    for (const block of index.blocks) {
      ensure();
      for (const { pool, components, ...row } of await unpack<Compact[]>(
        block,
        meter,
        true,
      )) {
        items.push({
          ...row,
          first: row.examples[0],
          positive: new Set(row.examples.map((e) => e.unit)),
          base: prepare(components),
          opportunities: pool === undefined ? undefined : pools[pool],
        });
      }
    }
    ensure();
    return items;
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
    if (
      (contributions && contributions.key !== key) ||
      (projection && projection.scope !== key)
    )
      invalidateFindings();
    meter.set("evidence", indexBytes());
    const incomplete =
      !rows.length && contributions?.key === key && ranking
        ? ranking.incomplete
        : rows.some((r) => !r.contribution);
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
      const batch = await project(snapshot, []);
      const observations: typeof batch & {
        snapshot: string;
        final: boolean;
        rows?: never;
        revision?: never;
      } = { ...batch, snapshot, final };
      return observations;
    }
    async function project(binding: string, items: ReturnType<typeof rank>) {
      if (projection?.key !== binding) {
        if (!rows.length) throw Error("evidence");
        discardProjection();
        const parts: Uint8Array[] = [];
        try {
          for (const part of pages(
            analyze(rows, items, value.analysis!, final),
          )) {
            parts.push(await pack(part, meter));
            ensure();
            meter.set(
              "projection",
              cost(binding, parts) +
                (contributions?.key === key ? 0 : cost(key, [])),
            );
          }
          projection = { key: binding, parts, scope: key, final };
        } catch (error) {
          discardProjection();
          throw error;
        }
      }
      const part = projection.parts[offset];
      if (!part) throw Error("invalid");
      const batch = await unpack<ReturnType<typeof pages>[number]>(part, meter);
      ensure();
      return batch;
    }
    const revision = await digest(["reference-v2", key, value.focus, final]);
    ensure();
    if (value.revision && value.revision !== revision) throw Error("cancelled");
    const binding = JSON.stringify([revision, value.analysis]);
    if (value.analysis) {
      if (value.revision !== revision) throw Error("expired");
      if (projection?.key === binding) {
        const batch = await project(binding, []);
        return { ...batch, rows: undefined, revision };
      }
    }
    let merged: Merged[number][] | undefined;
    if (contributions?.key !== key) {
      invalidateFindings();
      const items = await merge(rows);
      ensure();
      contributions = await retain(key, items, ensure);
      merged = items;
    }
    let items: ReturnType<typeof rank> | undefined;
    if (ranking?.revision !== revision || value.id || value.analysis) {
      if (ranking?.revision !== revision) {
        discardProjection();
        ranking = undefined;
        meter.set("ranking", 0);
      }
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
        const summary: Uint8Array[] = [];
        try {
          for (let i = 0; i < items.length; i += 256) {
            summary.push(
              await pack(
                items.slice(i, i + 256).map((x) => ({
                  id: x.id,
                  sentence: x.sentence,
                  score: final ? x.result.display : null,
                })),
                meter,
              ),
            );
            ensure();
            meter.set("ranking", cost(revision, summary));
          }
          meter.set("ranking", cost(revision, summary));
          ranking = {
            revision,
            summary,
            count: items.length,
            ranked: final ? items.filter((i) => i.rank !== null).length : 0,
            final,
            incomplete,
          };
        } catch (error) {
          meter.set("ranking", 0);
          throw error;
        }
      }
    }
    if (value.analysis) {
      const batch = await project(binding, items!);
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
    const total = ranking.count;
    const rowsPage: Row[] = [];
    for (let i = offset; i < Math.min(offset + 100, total);) {
      const block = await unpack<Row[]>(
        ranking.summary[Math.floor(i / 256)],
        meter,
      );
      ensure();
      const slice = block.slice(i % 256, (i % 256) + 100 - rowsPage.length);
      rowsPage.push(...slice);
      i += slice.length;
    }
    const next = (n: number) => (offset + n < total ? offset + n : null);
    const n = prefixLength(
      rowsPage,
      (count) =>
        envelope({
          revision,
          final,
          ranked: ranking!.ranked,
          population: total,
          ...(incomplete ? { incomplete: true } : {}),
          rows: [],
          next: next(count),
        }),
      next,
    );
    return {
      revision,
      final,
      ranked: ranking.ranked,
      population: total,
      ...(incomplete ? { incomplete: true } : {}),
      rows: rowsPage.slice(0, n),
      next: next(n),
    };
  }
  // Paged reads must not decompress all selected series for each continuation.
  // Callers recheck the grant, content versions and membership before lookup.
  function cached(
    value: Request,
    key: string,
    ensure: () => void,
    indexBytes: () => number,
    envelope?: (data: unknown) => unknown,
  ) {
    ensure();
    if (value.id || value.advanced || value.utility) return;
    if (value.analysis) {
      if (projection?.scope !== key) return;
      if (value.observations) {
        if (
          !value.snapshot ||
          projection.key !== value.snapshot ||
          !value.offset
        )
          return;
      } else if (
        !value.revision ||
        projection.key !== JSON.stringify([value.revision, value.analysis])
      )
        return;
      return read(
        value,
        key,
        projection.final,
        [],
        ensure,
        indexBytes,
        envelope,
      );
    }
    if (
      !value.observations &&
      contributions?.key === key &&
      ranking?.revision === value.revision &&
      ranking
    )
      return read(value, key, ranking.final, [], ensure, indexBytes, envelope);
  }
  async function dispatch(...args: Parameters<typeof read>) {
    const [
      value,
      key,
      complete,
      rows,
      ensure,
      indexBytes,
      envelope = (result: unknown) => ({ result }),
    ] = args;
    if (value.utility) {
      if (value.id || value.advanced || value.analysis || value.revision)
        throw Error("invalid");
      meter.set("evidence", indexBytes());
      return links.read(
        rows,
        key,
        complete,
        value.utility,
        value.offset ?? 0,
        value.snapshot,
        ensure,
        envelope,
      );
    }
    if (!value.advanced) return read(...args);
    ensure();
    meter.set("evidence", indexBytes());
    const final = complete && rows.every((r) => !!r.contribution);
    const offset = value.offset ?? 0;
    if (value.advanced) {
      if (
        !Number.isSafeInteger(offset) ||
        offset < 0 ||
        value.analysis ||
        value.id ||
        value.revision
      )
        throw Error("invalid");
      const snapshot = await digest([
        "operator-v1",
        key,
        final,
        value.advanced,
      ]);
      ensure();
      if (offset && snapshot !== value.snapshot) throw Error("cancelled");
      const { refs, ...head } = await advanced(rows, value.advanced, final);
      ensure();
      if (offset && offset >= refs.length) throw Error("invalid");
      const page = {
        snapshot,
        offset,
        head: offset ? undefined : head,
        refs: refs.slice(offset, offset + 100),
        next: offset + 100 < refs.length ? offset + 100 : null,
      };
      const size = bytes.encode(JSON.stringify(envelope(page))).byteLength;
      meter.temporary(size);
      try {
        if (size > 524288) throw Error("storage");
        return page;
      } finally {
        meter.temporary(-size);
      }
    }
    throw Error("invalid");
  }
  return {
    dispatch,
    read,
    cached,
    invalidateFindings,
    meter,
    discardProjection,
  };
}
