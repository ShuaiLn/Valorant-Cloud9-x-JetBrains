import "./footage.css";
import { EvidenceLink } from "../workspace/EvidenceLink";
import { Picker } from "../design-system/Picker";
import { useContext, useEffect, useRef, useState } from "react";
import { get } from "../../api";
import { Feedback } from "../design-system/Data";
import { entries } from "../selection/state";
import {
  highlights,
  recordingKey,
  resolveBookmark,
  kind,
  type Video,
  type Chapter,
} from "../replay/publisher";
import type { Tick } from "./index";
import { RecordingContext } from "../state/replay";
export type { Video } from "../replay/publisher";
type Result = {
  status: string;
  index: string;
  message: string;
  videos: Video[];
};
const FINAL = "vct-378829";
const watch = (v: Video, seconds = 0) =>
  "https://www.youtube.com/watch?v=" +
  v.id +
  (seconds ? "&t=" + seconds + "s" : "");
function label(v: Video) {
  return v.map ? "Map " + v.number + " · " + v.map : "Full broadcast";
}
type Player = {
  destroy: () => void;
  seekTo: (seconds: number, allow: boolean) => void;
  getCurrentTime?: () => number;
};
type YT = {
  Player: new (
    el: HTMLIFrameElement,
    config: {
      events: {
        onReady: () => void;
        onError: () => void;
        onStateChange: (e: { data: number }) => void;
      };
    },
  ) => Player;
};
declare global {
  interface Window {
    YT?: YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}
let pending: Promise<YT> | undefined;
function api() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return (pending ??= new Promise<YT>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    script.onerror = () => {
      pending = undefined;
      reject();
    };
    document.head.append(script);
  }));
}
export function Frame({
  video,
  seek,
  onSeek,
  onError,
  onTime,
}: {
  onTime?: (seconds: number) => void;
  video: Video;
  seek?: Chapter;
  onSeek?: (c: Chapter) => void;
  onError?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null),
    player = useRef<Player | null>(null);
  const title = video.title;
  const [status, update] = useState("Loading YouTube player…");
  const [ready, markReady] = useState(false);
  const failedPlayer = useRef(false);
  const [running, run] = useState(false);
  const applied = useRef<Chapter | undefined>(undefined);

  useEffect(() => {
    let live = true;
    const failed = () => {
      if (!live) return;
      live = false;
      failedPlayer.current = true;
      clearTimeout(timer);
      onError?.();
      markReady(false);
      update("Embedded playback unavailable. Try the YouTube link.");
    };
    const timer = setTimeout(failed, 20000);
    api()
      .then((yt) => {
        if (!live || !box.current) return;
        const iframe = document.createElement("iframe");
        iframe.id = "match-room-video";
        iframe.title = "YouTube · " + label(video);
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.allow = "encrypted-media; picture-in-picture; fullscreen";
        iframe.src =
          "https://www.youtube.com/embed/" +
          video.id +
          "?enablejsapi=1&playsinline=1&origin=" +
          encodeURIComponent(location.origin);
        box.current.replaceChildren(iframe);
        player.current = new yt.Player(iframe, {
          events: {
            onReady() {
              clearTimeout(timer);
              if (live) {
                markReady(true);
                update("Player ready");
              }
            },
            onError: failed,
            onStateChange({ data }) {
              if (live) run(data === 1);
              if (live && [1, 2, 0].includes(data))
                update(
                  data === 1 ? "Playing" : data === 2 ? "Paused" : "Ended",
                );
            },
          },
        });
      })
      .catch(failed);
    return () => {
      live = false;
      clearTimeout(timer);
      player.current?.destroy();
      player.current = null;
      box.current?.replaceChildren();
    };
  }, [video.id]);
  useEffect(() => {
    if (!ready || !running || !onTime) return;
    const id = setInterval(() => {
      const seconds = player.current?.getCurrentTime?.();
      if (seconds != null && Number.isFinite(seconds)) onTime(seconds);
    }, 400);
    return () => clearInterval(id);
  }, [ready, running, onTime]);
  useEffect(() => {
    if (
      seek &&
      ready &&
      player.current &&
      applied.current !== seek &&
      !failedPlayer.current
    ) {
      applied.current = seek;
      try {
        player.current.seekTo(seek.seconds, true);
        if (!failedPlayer.current) {
          onTime?.(seek.seconds);
          onSeek?.(seek);
        }
      } catch {
        failedPlayer.current = true;
        markReady(false);
        run(false);
        onError?.();
        update("Embedded playback unavailable. Try the YouTube link.");
      }
    }
  }, [seek, ready]);
  return (
    <>
      <div className="ec-player">
        {title && (
          <h3>
            <a href={watch(video)} target="_blank" rel="noreferrer">
              {title}
            </a>
          </h3>
        )}
        <div ref={box} className="frame" />
        <p role="status">{status}</p>
      </div>
    </>
  );
}
export function VideoRoom({
  origin,
  resolve,
  inspect,
}: {
  origin?: string | null;
  resolve?: (v: Video, c: Chapter) => Tick | undefined;
  inspect?: (point: Tick) => void;
}) {
  const {
    scope,
    saved: bookmarks,
    save: onSave,
  } = useContext(RecordingContext);
  const matches = scope && origin !== null ? entries(scope) : [];
  const [sid, choose] = useState(
    origin === null ? "" : (origin ?? matches[0]?.id ?? FINAL),
  );
  const [blocked, block] = useState(false);
  const [browse, recheck] = useState<{ key: string }>();
  const [notice, report] = useState("");
  const [loaded, set] = useState<{
      sid: string;
      query: string;
      result: Result;
    }>(),
    [error, fail] = useState(""),
    [index, pick] = useState(0),
    [seek, jump] = useState<Chapter>(),
    [link, correct] = useState(""),
    [query, search] = useState("");
  const [time, track] = useState<number>();
  const saved = bookmarks[sid] ?? [];
  const save = (items: string[]) => onSave(sid, items);
  useEffect(() => {
    const ac = new AbortController();
    block(false);
    report("");

    set(undefined);
    fail("");
    pick(0);
    jump(undefined);
    track(undefined);
    if (!sid) return;
    get<Result>(
      "/matches/" + encodeURIComponent(sid) + "/vods/discover",
      ac.signal,
      query ? { link: query } : {},
    )
      .then((data) => {
        if (!ac.signal.aborted) {
          data.videos = data.videos.filter(
            (v) => v.verified === true && /^[a-zA-Z0-9_-]{11}$/.test(v.id),
          );
          if (browse) {
            const entry = resolveBookmark(data.videos, browse.key);
            if (entry) {
              pick(entry.index);
              jump(entry.chapter);
            } else {
              pick(-1);
              report("Saved recording or chapter is no longer available.");
            }
          }
          set({ sid, query, result: data });
        }
      })
      .catch(() => {
        if (!ac.signal.aborted)
          fail(
            "Could not verify this selection. Use an HTTPS YouTube watch link or return to automatic discovery.",
          );
      });
    return () => ac.abort();
  }, [sid, query, browse]);
  const result =
    loaded?.sid === sid && loaded.query === query ? loaded.result : undefined;
  const video = result?.videos[index],
    match = matches.find((m) => m.id === sid);
  const key = video && recordingKey(video, seek);
  const point =
    video &&
    seek?.segment &&
    time != null &&
    time * 1000 >= seek.segment.startMs &&
    time * 1000 < seek.segment.endMs &&
    sid === origin &&
    !blocked
      ? resolve?.(video, seek)
      : undefined;
  return (
    <section className="ec-footage">
      <label>
        Recording for
        <Picker
          value={sid}
          choose={(picked, position) => {
            recheck(undefined);
            choose(picked);
            search("");
            correct("");
          }}
        >
          {origin === null && (
            <option value="">Private match · no linked recording</option>
          )}
          {origin &&
            origin !== FINAL &&
            !matches.some((m) => m.id === origin) && (
              <option value={origin}>Selected match</option>
            )}
          {matches
            .filter((m) => m.id !== FINAL)
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.date} · {m.names.join(" vs ")}
              </option>
            ))}
          <option value={FINAL}>
            2024-08-25 · EDward Gaming vs Team Heretics · Public final
          </option>
        </Picker>
      </label>
      <div className="ec-evidence-row">
        {sid === FINAL && !match ? (
          <a href="https://www.vlr.gg/378829/" target="_blank" rel="noreferrer">
            VALORANT Champions Seoul · Grand Final
          </a>
        ) : (
          scope &&
          match && (
            <EvidenceLink
              scope={scope}
              refData={match}
              target={{
                kind: "recording",
                content: (
                  <>
                    <h3>Publisher availability</h3>
                    <p>
                      {result
                        ? result.status + " · " + result.index
                        : error || "Checking official recordings…"}
                    </p>
                    {result?.videos.map((v) => (
                      <a
                        key={v.id}
                        target="_blank"
                        rel="noreferrer"
                        href={watch(v)}
                      >
                        Watch {label(v)} on YouTube
                      </a>
                    ))}
                    {sid === FINAL && (
                      <a
                        href="https://www.vlr.gg/378829/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Grand Final
                      </a>
                    )}
                  </>
                ),
              }}
            >
              Structured match evidence
            </EvidenceLink>
          )
        )}
        {origin === undefined && (
          <a href="#analysis/overview">Return to analytics</a>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      {!sid ? (
        <Feedback>
          No authorized recording for this match. Choose a public recording
          separately.
        </Feedback>
      ) : error ? (
        <Feedback error>{error}</Feedback>
      ) : !result ? (
        <Feedback>Checking official recordings…</Feedback>
      ) : (
        <>
          <div className="ec-video-source">
            <div>
              <small>Video</small>
              <h2>{result.status}</h2>
            </div>
            <div>
              <small>Publisher index</small>
              <h2>{result.index}</h2>
            </div>
          </div>
          <p className="caption">
            {result.message} · YouTube / VALORANT Champions Tour
          </p>
          {result.videos.length > 0 && (
            <nav aria-label="Broadcast playlist">
              {result.videos.map((v, i) => (
                <button
                  key={v.id}
                  aria-pressed={index === i}
                  onClick={() => {
                    if (i !== index) block(false);
                    report("");
                    pick(i);
                    jump(undefined);
                    track(undefined);
                  }}
                >
                  {label(v)}
                </button>
              ))}
            </nav>
          )}
          {video && (
            <>
              <p>
                {video.embed === false && video.title && (
                  <strong>{video.title} · </strong>
                )}
                <a target="_blank" rel="noreferrer" href={watch(video)}>
                  Watch {label(video)} on YouTube
                </a>
              </p>
              {video.embed === false ? (
                <Feedback>Embedding disabled by the publisher.</Feedback>
              ) : (
                <Frame
                  key={video.id}
                  video={video}
                  seek={seek}
                  onError={() => block(true)}
                  onTime={track}
                />
              )}
              {key && (
                <button
                  onClick={() =>
                    save(
                      saved.includes(key)
                        ? saved.filter((k) => k !== key)
                        : [...saved, key],
                    )
                  }
                >
                  {saved.includes(key)
                    ? "Remove from highlights"
                    : "Add to highlights"}
                </button>
              )}
              {point && (
                <button onClick={() => inspect?.(point)}>
                  Inspect linked event
                </button>
              )}
              <details className="ec-footage-list" open={innerWidth > 1280}>
                <summary>Browse highlights</summary>
                <Highlights
                  key={video.id}
                  time={time}
                  video={video}
                  seek={seek}
                  blocked={blocked}
                  jump={(chapter) => {
                    track(undefined);
                    jump(chapter);
                  }}
                />
              </details>
            </>
          )}
        </>
      )}
      <h3>Highlights · This visit</h3>
      {!saved.length ? (
        <p className="caption">No recordings saved for this match.</p>
      ) : (
        saved.map((k, i) => {
          const entry = result && resolveBookmark(result.videos, k);
          return (
            <p key={k}>
              <button onClick={() => recheck({ key: k })}>
                Browse saved highlight {i + 1}
                {entry &&
                  " · " +
                    label(result!.videos[entry.index]) +
                    (entry.chapter ? " · " + entry.chapter.seconds + " s" : "")}
              </button>
            </p>
          );
        })
      )}
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
          recheck(undefined);
          search(link.trim());
        }}
      >
        <label>
          Optional corrective link
          <input
            type="url"
            value={link}
            maxLength={500}
            onChange={(e) => correct(e.target.value)}
            placeholder="https://www.youtube.com/watch…"
          />
        </label>
        <button type="submit">Check link</button>
        <button
          type="button"
          onClick={() => {
            correct("");
            recheck(undefined);
            search("");
          }}
        >
          Automatic discovery
        </button>
      </form>
    </section>
  );
}

export function Highlights({
  blocked,
  video,
  seek,
  jump,
  time,
}: {
  time?: number;
  video: Video;
  seek?: Chapter;
  blocked?: boolean;
  jump: (v: Chapter) => void;
}) {
  const [filter, set] = useState("");
  const rows = highlights(video, filter);
  const current =
    time == null
      ? seek
      : highlights(video, "")
          .filter((c) => c.seconds <= time)
          .at(-1);
  const i = rows.findIndex(
    (c) =>
      c.seconds === current?.seconds && c.highlightId === current?.highlightId,
  );
  const enabled = !blocked && video.embed !== false;
  return (
    <section className="ec-highlights">
      <h3>Video Highlights</h3>
      {time != null && (
        <p>
          Publisher time · {Math.floor(time / 60)}:
          {String(Math.floor(time % 60)).padStart(2, "0")}
        </p>
      )}
      {highlights(video, "").length ? (
        <>
          <div className="ec-line">
            <Picker
              aria-label="Highlight kind"
              value={filter}
              choose={(picked, position) => set(picked)}
            >
              <option value="">All chapters</option>
              {[...new Set(video.chapters.map(kind))].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </Picker>
            <button
              disabled={!enabled || i <= 0}
              onClick={() => jump({ ...rows[i - 1] })}
            >
              Previous highlight
            </button>
            <button
              disabled={!enabled || i + 1 >= rows.length}
              onClick={() => jump({ ...rows[i + 1] })}
            >
              Next highlight
            </button>
          </div>
          {rows.map((c, j) => (
            <div className="ec-line" key={j}>
              <button
                aria-current={j === i ? "true" : undefined}
                disabled={!enabled}
                onClick={() => jump({ ...c })}
              >
                {c.map} · Round {c.round}
                {c.kill && " · Kill " + c.kill}
              </button>
              <a
                target="_blank"
                rel="noreferrer"
                href={watch(video, c.seconds)}
              >
                Open at {c.seconds} s
              </a>
            </div>
          ))}
        </>
      ) : (
        <Feedback>
          <button disabled>Seek to chapter</button> No verified timing for this
          video. Game clocks cannot establish video positions.
        </Feedback>
      )}
    </section>
  );
}
