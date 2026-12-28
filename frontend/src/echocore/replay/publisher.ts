import type { Tick } from "./index";
export type Anchor = {
  seriesId: string;
  mapInstanceId: string;
  round: number;
  sourceRevision: string;
  eventId: string;
  tickNs: string;
  ordinal: number;
};
export type Chapter = {
  map: string;
  round: number;
  kill?: string;
  seconds: number;
  highlightId?: string;
  kind?: string;
  videoId?: string;
  publisherMs?: number;
  sourceRevision?: string;
  anchor?: Anchor | null;
  segment?: {
    origin: Anchor;
    startMs: number;
    endMs: number;
    mappingRevision: string;
  } | null;
};
export type Video = {
  id: string;
  title?: string;
  verified?: boolean;
  map: string | null;
  number: number;
  embed: boolean | null;
  chapters: Chapter[];
  mappingRevision?: string;
};
export const kind = (c: Chapter) => c.kind ?? (c.kill ? "Kill" : "Round");
export function highlights(video: Video, filter: string) {
  return video.chapters
    .filter(
      (c) =>
        Number.isFinite(c.seconds) &&
        c.seconds >= 0 &&
        (!c.videoId || c.videoId === video.id) &&
        (c.publisherMs == null ||
          (Number.isSafeInteger(c.publisherMs) &&
            c.publisherMs === Math.round(c.seconds * 1000))) &&
        (!video.map || c.map === video.map) &&
        (!filter || kind(c) === filter),
    )
    .sort(
      (a, b) =>
        a.seconds - b.seconds ||
        (a.highlightId ?? "").localeCompare(b.highlightId ?? ""),
    );
}
// Only explicit event links are seekable. A matching round label alone has no temporal meaning.
export function mapped(
  video: Video,
  c: Chapter,
  ticks: Tick[],
  sid: string,
  map: string,
  round: number,
  version: string,
) {
  const s = c.segment;
  if (
    !version ||
    !s ||
    !s.origin ||
    !Number.isSafeInteger(s.startMs) ||
    !Number.isSafeInteger(s.endMs) ||
    !c.anchor ||
    video.embed !== true ||
    c.videoId !== video.id ||
    c.sourceRevision !== version ||
    !s.mappingRevision ||
    s.mappingRevision !== video.mappingRevision ||
    c.round !== round ||
    !Number.isSafeInteger(c.publisherMs) ||
    c.publisherMs !== Math.round(c.seconds * 1000) ||
    s.startMs < 0 ||
    !(s.startMs <= c.publisherMs! && c.publisherMs! < s.endMs)
  )
    return;
  const resolve = (a: Anchor) =>
    a.seriesId === sid &&
    a.mapInstanceId === map &&
    a.round === round &&
    a.sourceRevision === version
      ? ticks.find(
          (t) =>
            t.eventId === a.eventId &&
            t.tickNs === a.tickNs &&
            t.ordinal === a.ordinal,
        )
      : undefined;
  const origin = resolve(s.origin),
    target = resolve(c.anchor);
  if (
    !origin ||
    !target ||
    target.index < origin.index ||
    ticks
      .slice(origin.index, target.index + 1)
      .some(
        (t, i) =>
          t.paused ||
          t.order === "Conflicting" ||
          t.session !== origin.session ||
          (i > 0 &&
            (t.break ||
              BigInt(t.tickNs) < BigInt(ticks[t.index - 1].tickNs) ||
              BigInt(t.tickNs) - BigInt(ticks[t.index - 1].tickNs) >
                3000000000n)),
      )
  )
    return;
  for (const other of video.chapters) {
    const seg = other.segment;
    if (!seg || other === c) continue;
    if (!seg.origin) return;
    if (seg.startMs >= s.endMs || seg.endMs <= s.startMs) continue;
    if (
      seg.startMs !== s.startMs ||
      seg.endMs !== s.endMs ||
      seg.mappingRevision !== s.mappingRevision ||
      seg.origin.eventId !== s.origin.eventId
    )
      return;
    if (other.anchor) {
      const adjacent = resolve(other.anchor);
      if (
        !adjacent ||
        Math.sign(adjacent.index - target.index) !==
          Math.sign(other.seconds - c.seconds)
      )
        return;
    }
  }
  return target;
}

// Only keep a locator. A new discovery must still authorize the recording and anchor.
export function recordingKey(video: Video, chapter?: Chapter) {
  return JSON.stringify([
    video.id,
    video.number,
    video.map,
    video.mappingRevision,
    chapter && [
      chapter.highlightId,
      chapter.sourceRevision,
      chapter.map,
      chapter.round,
      chapter.kill,
      chapter.seconds,
      chapter.anchor,
    ],
  ]);
}
export function resolveBookmark(videos: Video[], key: string) {
  for (const [index, v] of videos.entries()) {
    if (recordingKey(v) === key) return { index, chapter: undefined };
    const chapter = highlights(v, "").find((c) => recordingKey(v, c) === key);
    if (chapter) return { index, chapter };
  }
}
