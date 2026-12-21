import { compact } from "../spatial/samples";
import { scale, validatePage, type Mark } from "./index";
import type { Page, ReplayRead } from "./model";

// The first page is already tied to the active grant, cursor and generation.
// Stage the compact rail against that exact page, without retaining full pages.
const axes = new WeakMap<Page, ReturnType<typeof scale>>();
export function stagedAxis(page: Page) {
  return axes.get(page);
}
export async function prepareAxis(
  p: Page,
  path: string,
  read: ReplayRead,
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  const known = axes.get(p);
  if (known) return known;
  if (!p.total) throw Error("Missing replay length");
  const { scopeId, matchId, mapId, roundId, start } = p;
  const identity = { scopeId, matchId, mapId, roundId };
  const list: Mark[] =
    start === 0
      ? p.events.map(({ lanes, ...mark }) => ({
          ...mark,
          samples: compact(lanes),
          positions: Object.keys(lanes).filter(
            (id) => lanes[id].position?.[2] === "Exact",
          ),
        }))
      : [];
  let cursor = start === 0 ? p.nextCursor : null;
  while (list.length < p.total) {
    const next = validatePage(
      await read<Page<Mark>>(
        path +
          "&timeline=true&spatial=true" +
          (cursor
            ? "&cursor=" + encodeURIComponent(cursor)
            : "&start=" + list.length),
        signal,
      ),
      list.length,
      identity,
      p,
    );
    signal.throwIfAborted();
    list.push(...next.events);
    cursor = next.nextCursor;
  }
  if (
    new Set(list.map((x) => x.eventId)).size !== p.total ||
    p.events.some((v, i) => v.eventId !== list[i + start].eventId) ||
    p.kills?.some(
      (k) =>
        list[k.index]?.eventId !== k.eventId ||
        list[k.index].role !== "Elimination",
    )
  )
    throw Error("Replay changed");
  const result = scale(list);
  signal.throwIfAborted();
  axes.set(p, result);
  return result;
}
