import type { Moment } from "../intelligence/model";
import { automatic, type Page, type Row } from "../findings/merge";

export type Entry = {
  id: string;
  row?: Row;
  manual?: boolean;
  evidence?: {
    scope: string;
    revision: string;
    until: number;
    anchor: Moment;
    qualifier: string;
  };
  moved?: boolean;
  note?: string;
  hypothesis?: string;
  report?: { version: string; expires: number; section: string };
  counter?: { team: string; text: string; rounds: Moment[] };
  comparison?: { moment: Moment; team: string; text: string };
};
export type Draft = {
  scope: string;
  revision?: string;
  items: Entry[];
  removed: Entry[];
  dirty: boolean;
};
export const empty = (scope: string): Draft => ({
  scope,
  items: [],
  removed: [],
  dirty: false,
});

export function remove(d: Draft, item: Entry): Draft {
  return {
    ...d,
    dirty: true,
    items: d.items.filter((x) => x.id !== item.id),
    removed: item.row
      ? [...d.removed, { id: item.id, row: item.row, evidence: item.evidence }]
      : d.removed,
  };
}
export function bookmark(
  d: Draft,
  row: Row,
  hypothesis?: string,
  evidence?: Entry["evidence"],
): Draft {
  const item = d.items.find((x) => x.id === row.id);
  const marked = {
    ...item,
    id: row.id,
    row,
    manual: true,
    evidence: evidence ?? item?.evidence,
    hypothesis: hypothesis ?? item?.hypothesis,
  };
  return {
    ...d,
    dirty: true,
    removed: d.removed.filter((x) => x.id !== row.id),
    items: item
      ? d.items.map((x) => (x === item ? marked : x))
      : [...d.items, marked],
  };
}
export function move<T>(items: T[], from: number, to: number) {
  const copy = items.slice();
  if (from >= 0 && from < copy.length && to >= 0 && to < copy.length)
    copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}
export function refresh(d: Draft, page: Page): Draft {
  if (!page.final || d.revision === page.revision) return d;
  const fixed = (x: Entry) =>
    !x.row || x.manual || x.moved || x.note !== undefined;
  const reserved = new Set(
    [...d.items.filter(fixed), ...d.removed].map((x) => x.id),
  );
  const candidates = automatic(page).filter((x) => !reserved.has(x.id));
  const items: Entry[] = [];
  for (const x of d.items) {
    if (fixed(x)) {
      items.push(x);
      continue;
    }
    const row = candidates.shift();
    if (row) items.push({ id: row.id, row });
  }
  if (!d.revision)
    items.unshift(...candidates.map((row) => ({ id: row.id, row })));
  return { ...d, revision: page.revision, items };
}

export function purge(d: Draft, now: number, live?: Set<string>): Draft {
  const keep = (x: Entry) =>
    (!x.evidence || (x.evidence.until > now && x.evidence.scope === d.scope)) &&
    (!x.report || x.report.expires > now) &&
    (!x.row || !live || live.has(x.id));
  const items = d.items.filter(keep),
    removed = d.removed.filter(keep);
  return items.length === d.items.length && removed.length === d.removed.length
    ? d
    : { ...d, items, removed };
}
