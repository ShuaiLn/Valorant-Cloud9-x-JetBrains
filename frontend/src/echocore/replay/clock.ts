import { prepareAxis, stagedAxis } from "./prepareAxis";
import { useState, useMemo, useRef, useEffect, useLayoutEffect } from "react";
import { trailTail } from "../../spatial";
import { scale, validatePage } from "./index";
import type { Page, Props, ReplayRead } from "./model";
import type { Position } from "../state/replay";

export function useClock(
  { scopeId, filters, mapId, round, initial, staged }: Props,
  read: ReplayRead,
  saved?: Position,
) {
  const [version, retry] = useState(0),
    [failure, fail] = useState(false);
  const [seed] = useState(() =>
    staged &&
    !saved &&
    !initial &&
    staged.scopeId === scopeId &&
    staged.matchId === filters.matchId &&
    staged.mapId === mapId &&
    staged.roundId === round &&
    staged.start === 0 &&
    stagedAxis(staged)
      ? staged
      : undefined,
  );
  const [base, open] = useState<Page | undefined>(seed),
    [axis, publish] = useState(() => seed && stagedAxis(seed));
  const [pages, cache] = useState<Page[]>(seed ? [seed] : []);
  const [wanted, request] = useState(saved?.index ?? initial?.index ?? 0);
  const [index, commit] = useState(wanted);
  const page = pages.find((p) => contains(p, index));
  const row = page?.events[index - page.start];
  const query = new URLSearchParams({
    scopeId,
    module: filters.module,
    team: filters.team,
    mapId,
    roundId: String(round),
  })
    .toString()
    .replaceAll("+", "%20");
  const root = "/matches/" + encodeURIComponent(filters.matchId);
  const path = root + "/replay/windows?" + query;
  const identity = { scopeId, matchId: filters.matchId, mapId, roundId: round };
  function contains(p: Page, n: number) {
    return n >= p.start && n < p.start + p.events.length;
  }
  // Keep only a locator for a retry. A new read must prove the same event and scope.
  const retryPoint = useRef<
    { index: number; eventId: string; mask: string } | undefined
  >(undefined);
  const confirmed = useRef<typeof retryPoint.current>(undefined);
  useLayoutEffect(() => {
    if (row && page)
      confirmed.current = { index, eventId: row.eventId, mask: page.mask };
  }, [row, page, index]);
  const stop = (error: unknown) => {
    const temporary =
      error instanceof TypeError ||
      (error instanceof Error && /^5\d\d$/.test(error.message));
    retryPoint.current = temporary ? confirmed.current : undefined;
    if (!temporary) confirmed.current = undefined;
    fail(true);
    cache([]);
    open(undefined);
    publish(undefined);
  };
  const wantedRef = useRef(wanted);
  const inFlight = useRef<AbortController | null>(null);
  const last = (base?.total ?? 0) - 1;
  const seek = (n: number) => {
    if (n < 0 || n > last || !Number.isSafeInteger(n)) return;
    if (n !== wantedRef.current) inFlight.current?.abort();
    wantedRef.current = n;
    request(n);
    if (pages.some((p) => contains(p, n))) commit(n);
  };
  useEffect(() => {
    const ac = new AbortController(),
      signal = ac.signal;
    if (seed && version === 0) return;
    const load = async () => {
      const resume = retryPoint.current;
      const start = resume?.index ?? saved?.index ?? initial?.index ?? 0;
      const p = validatePage(
        await read<Page>(path + "&start=" + start, signal),
        start,
        identity,
      );
      if (signal.aborted) return;
      if (
        (resume &&
          (resume.eventId !== p.events[0]?.eventId ||
            resume.mask !== p.mask)) ||
        (saved &&
          (p.mask !== saved.mask ||
            p.events[0]?.eventId !== saved.eventId ||
            p.events[0]?.tickNs !== saved.tickNs)) ||
        (!resume &&
          !saved &&
          initial?.eventId &&
          (initial.sid !== p.matchId ||
            initial.mapId !== mapId ||
            initial.round !== round ||
            p.events[0]?.eventId !== initial.eventId))
      )
        throw Error();
      open(p);
      cache([p]);
      commit(start);
      wantedRef.current = start;
      request(start);
      if (!p.total) return;
      const timeline = await prepareAxis(p, path, read, signal);
      if (signal.aborted) return;
      if (
        saved?.anchor &&
        timeline.ticks[saved.anchor.index]?.eventId !== saved.anchor.eventId
      )
        throw Error("Replay changed");
      publish(timeline);
    };
    void load().catch((error) => {
      if (!signal.aborted) stop(error);
    });
    return () => ac.abort();
  }, [path, version]);
  const end = page ? page.start + page.events.length : 0;
  const needed = wanted !== index ? wanted : -1;
  const cursor = needed === end ? page?.nextCursor : null;
  useEffect(() => {
    if (!base || !axis || needed < 0 || pages.some((p) => contains(p, needed)))
      return;
    const ac = new AbortController();
    inFlight.current = ac;
    const timer = setTimeout(
      () => {
        read<Page>(
          path +
            (cursor
              ? "&cursor=" + encodeURIComponent(cursor)
              : "&start=" + needed),
          ac.signal,
        )
          .then((p) => {
            if (ac.signal.aborted) return;
            validatePage(p, needed, identity, base);
            if (
              p.events.some(
                (e, i) =>
                  e.eventId !== axis.ticks[needed + i].eventId ||
                  e.tickNs !== axis.ticks[needed + i].tickNs,
              )
            )
              throw Error();
            cache((old) =>
              [
                p,
                ...old.filter((v) => v !== page),
                ...(page ? [page] : []),
              ].filter((v, i, a) => i < 2 || i === a.length - 1),
            );
            if (needed === wantedRef.current) commit(needed);
          })
          .catch((error) => {
            if (!ac.signal.aborted) stop(error);
          });
      },
      wanted !== index ? 40 : 0,
    );
    return () => {
      if (inFlight.current === ac) inFlight.current = null;
      clearTimeout(timer);
      ac.abort();
    };
  }, [base, axis, needed, cursor, path, wanted === index]);
  const history = useMemo(() => {
    if (!page) return [];
    const prev = pages.find((p) => p.start + p.events.length === page.start);
    return [
      ...(prev ? trailTail(prev.events) : []),
      ...page.events.slice(
        Math.max(0, index - page.start - 40),
        index - page.start + 1,
      ),
    ];
  }, [page, index, pages]);
  return {
    wanted,
    row,
    page,
    axis,
    history,
    index,
    last,
    seek,
    query,
    root,
    busy: wanted !== index,
    failure,
    reload: () => {
      fail(false);
      retry((n) => n + 1);
    },
  };
}
