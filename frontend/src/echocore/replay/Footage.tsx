import { Picker } from "../design-system/Picker";
import { useEffect, useRef, useState } from "react";
import { get } from "../../api";
import { Feedback } from "../design-system/Data";
import { entries, type Scope } from "../selection/state";
import {
  highlights,
  kind,
  type Video,
  type Chapter,
} from "../replay/publisher";
import { useReplayMemory } from "../state/replay";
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
        iframe.allow =
          "autoplay; encrypted-media; picture-in-picture; fullscreen";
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
        onError?.();
        update("Embedded playback unavailable. Try the YouTube link.");
      }
    }
  }, [seek, ready]);
  return (
    <>
      <div className="ec-player">
        <div ref={box} className="frame" />
        <p role="status">{status}</p>
      </div>
    </>
  );
}
export function VideoRoom({
  scope,
  bookmarks,
  onSave,
}: {
  scope?: Scope;
  bookmarks: Record<string, Video[]>;
  onSave: (sid: string, items: Video[]) => void;
}) {
  const memory = useReplayMemory();
  const matches = scope ? entries(scope) : [];
  const [sid, choose] = useState(matches[0]?.id || FINAL);
  const [result, set] = useState<Result>(),
    [error, fail] = useState(""),
    [index, pick] = useState(0),
    [seek, jump] = useState<Chapter>(),
    [link, correct] = useState(""),
    [query, search] = useState("");
  const [time, track] = useState<number>();
  const saved = bookmarks[sid] ?? [];
  const save = (items: Video[]) => onSave(sid, items);
  useEffect(() => {
    const ac = new AbortController();
    if (memory) memory.footage = undefined;
    set(undefined);
    fail("");
    pick(0);
    jump(undefined);
    track(undefined);
    get<Result>(
      "/matches/" + sid + "/vods/discover",
      ac.signal,
      query ? { link: query } : {},
    )
      .then((data) => {
        if (!ac.signal.aborted) {
          if (memory && scope)
            memory.footage = { scope: scope.id, sid, videos: data.videos };
          set(data);
        }
      })
      .catch(() => {
        if (!ac.signal.aborted)
          fail(
            "Could not verify this selection. Use an HTTPS YouTube watch link or return to automatic discovery.",
          );
      });
    return () => ac.abort();
  }, [sid, query]);
  const video = result?.videos[index],
    match = matches.find((m) => m.id === sid);
  return (
    <section className="ec-footage">
      <label>
        Recording for
        <Picker
          value={sid}
          choose={(picked, position) => {
            choose(picked);
            search("");
            correct("");
          }}
        >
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
      <p>
        {sid === FINAL ? (
          <a href="https://www.vlr.gg/378829/" target="_blank" rel="noreferrer">
            VALORANT Champions Seoul · Grand Final
          </a>
        ) : (
          <a href={match?.evidence} target="_blank" rel="noreferrer">
            Structured match evidence
          </a>
        )}{" "}
        · <a href="#analysis/overview">Return to analytics</a>
      </p>
      {error ? (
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
                  onTime={track}
                />
              )}
              <button
                onClick={() =>
                  save(
                    saved.some((v) => v.id === video.id)
                      ? saved.filter((v) => v.id !== video.id)
                      : [...saved, video],
                  )
                }
              >
                {saved.some((v) => v.id === video.id)
                  ? "Remove from highlights"
                  : "Add to highlights"}
              </button>
              <details className="ec-footage-list" open={innerWidth > 1280}>
                <summary>Browse highlights</summary>
                <Highlights
                  key={video.id}
                  time={time}
                  video={video}
                  seek={seek}
                  jump={jump}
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
        saved.map((v) => (
          <p key={v.id}>
            <a target="_blank" rel="noreferrer" href={watch(v)}>
              YouTube · {label(v)}
            </a>
          </p>
        ))
      )}
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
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
  video,
  seek,
  jump,
  time,
}: {
  time?: number;
  video: Video;
  seek?: Chapter;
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
  const enabled = video.embed !== false;
  return (
    <section className="ec-highlights">
      <h3>Video Highlights</h3>
      {time != null && (
        <p>
          Publisher time · {Math.floor(time / 60)}:
          {String(Math.floor(time % 60)).padStart(2, "0")}
        </p>
      )}
      {video.chapters.length ? (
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
          No verified timing for this video. Game clocks cannot establish video
          positions.
        </Feedback>
      )}
    </section>
  );
}
