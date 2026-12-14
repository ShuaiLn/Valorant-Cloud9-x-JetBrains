import { useEffect, useRef, useState } from "react";
import { get } from "./api";
import { Feedback } from "./Access";
import { entries, type Scope } from "./Explorer";
type Chapter = { map: string; round: number; kill?: string; seconds: number };
export type Video = {
  id: string;
  map: string | null;
  number: number;
  embed: boolean | null;
  chapters: Chapter[];
};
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
function Frame({ video, seek }: { video: Video; seek?: Chapter }) {
  const box = useRef<HTMLDivElement>(null),
    player = useRef<Player | null>(null);
  const [status, update] = useState("Loading YouTube player…");
  const [ready, markReady] = useState(false);
  useEffect(() => {
    let live = true;
    const failed = () =>
      live && update("Embedded playback unavailable. Try the YouTube link.");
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
    if (seek && ready) player.current?.seekTo(seek.seconds, true);
  }, [seek, ready]);
  return (
    <>
      <div ref={box} className="frame" />
      <p role="status">{status}</p>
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
  const matches = scope ? entries(scope) : [];
  const [sid, choose] = useState(matches[0]?.id || FINAL);
  const [result, set] = useState<Result>(),
    [error, fail] = useState(""),
    [index, pick] = useState(0),
    [seek, jump] = useState<Chapter>(),
    [link, correct] = useState(""),
    [query, search] = useState("");
  const saved = bookmarks[sid] ?? [];
  const save = (items: Video[]) => onSave(sid, items);
  useEffect(() => {
    const ac = new AbortController();
    set(undefined);
    fail("");
    pick(0);
    jump(undefined);
    get<Result>(
      "/matches/" + sid + "/vods/discover",
      ac.signal,
      query ? { link: query } : {},
    )
      .then((data) => {
        if (!ac.signal.aborted) set(data);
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
    <section className="panel videos">
      <label>
        Recording for
        <select
          value={sid}
          onChange={(e) => {
            choose(e.target.value);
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
        </select>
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
        · <a href="#overview">Return to analytics</a>
      </p>
      {error ? (
        <Feedback error>{error}</Feedback>
      ) : !result ? (
        <Feedback>Checking official recordings…</Feedback>
      ) : (
        <>
          <div className="pair">
            <div>
              <small>Video</small>
              <h2>{result.status}</h2>
            </div>
            <div>
              <small>Round and kill index</small>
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
                <Frame key={video.id} video={video} seek={seek} />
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
              <h3>Verified chapters</h3>
              {video.chapters.length ? (
                video.chapters.map((c) => (
                  <div className="record" key={c.seconds}>
                    <button
                      disabled={video.embed === false}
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
                ))
              ) : (
                <Feedback>
                  No verified timing for this video. Game clocks cannot
                  establish video positions.
                </Feedback>
              )}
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
