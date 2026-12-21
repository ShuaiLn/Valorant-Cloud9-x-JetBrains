import { useSketch } from "./memory";
import { useState, useRef, useLayoutEffect } from "react";
import {
  ChevronDown,
  Crosshair,
  Diamond,
  List,
  Pause,
  SkipForward,
  SkipBack,
  Play,
  Expand,
} from "lucide-react";
import { Cue, Switch } from "../src/echocore/design-system/controls";
import { book, modes, type Sheet } from "./book";

export type Linker = {
  id: Sheet;
  go: (id: Sheet) => void;
  inspect: () => void;
};
const pieces = [
  "M32 98h68V44h62v72h-38v34H65v64H32Z",
  "M189 22h97v59h-30v46h-67V91h23V60h-23Z",
  "M313 15h123v32h54v44h-90v-26h-53v44h-34Z",
  "M511 66h89v49h72v41h-48v41h-55v-54h-58Z",
  "M697 126h67v128h-82v-26h39v-67h-24Z",
  "M86 178h93v-27h41v79h-66v22H86Z",
  "M245 154h77v41h40v62h-40v-33h-77Z",
  "M375 121h105v75h-62v-31h-43Z",
  "M517 166h27v69h93v64h-60v-28h-60Z",
  "M36 280h146v65h-40v41H78v-36H36Z",
  "M204 266h64v69h61v51h-96v-51h-29Z",
  "M364 296h54v-65h59v98h-50v60h-63Z",
  "M460 358h75v-51h25v51h74v39H460Z",
  "M664 282h88v77h-59v37h-32Z",
];
const positions = [
  [176, 132],
  [234, 208],
  [288, 353],
  [513, 299],
  [556, 94],
  [592, 210],
  [344, 128],
  [390, 274],
  [201, 249],
  [665, 263],
];
const actors = [
  "Slate",
  "Vale",
  "Beacon",
  "Dash",
  "Orchid",
  "Flint",
  "Cove",
  "Basil",
  "Echo",
  "Wren",
];
export const events = [
  "Utility deployed",
  "First contact",
  "Trade opportunity",
  "Spike planted",
];
export function Field({
  id,
  index,
  pick,
}: {
  id: Sheet;
  index: number;
  pick: (i: number) => void;
}) {
  const heat = id === "heat" || id === "cell",
    spatial = id === "spatial";
  return (
    <div className="field" data-flat={heat ? "heatmap" : "map"}>
      <svg
        viewBox="0 0 800 420"
        role="img"
        aria-label="Training floor with two sites. Select a player from the adjacent list."
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <pattern
            id="dots"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="2"
              cy="2"
              r="1"
              fill="var(--ec-secondary)"
              opacity=".23"
            />
          </pattern>
          <pattern
            id="stripes"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 8L8 0" stroke="var(--ec-secondary)" opacity=".35" />
          </pattern>
        </defs>
        <rect width="800" height="420" fill="url(#dots)" />
        <g transform={spatial ? "matrix(.94 .09 -.09 .8 40 2)" : undefined}>
          <path
            d="M18 82H85V28H173V9H455V34H616V99H783V370H714V410H195V397H60V371H18Z"
            fill="var(--floor)"
            stroke="var(--ec-secondary)"
            strokeWidth="2"
          />
          {spatial &&
            pieces.map((d) => (
              <path
                key={d}
                d={d}
                fill="var(--ec-secondary)"
                transform="translate(0 12)"
              />
            ))}
          {pieces.map((d, i) => (
            <g key={d}>
              <path
                d={d}
                fill="var(--ec-page)"
                stroke="var(--ec-secondary)"
                strokeWidth="1.6"
              />
              {i % 3 === 2 && <path d={d} fill="url(#stripes)" />}
            </g>
          ))}
          {[
            [100, 200, "A"],
            [578, 260, "B"],
          ].map(([x, y, t]) => (
            <text
              key={t}
              x={x}
              y={Number(y) + 24}
              fill="var(--ec-secondary)"
              fontWeight="600"
              fontSize="36"
            >
              {t}
            </text>
          ))}
          {heat &&
            positions.slice(0, 6).map(([x, y], i) => (
              <g key={i}>
                {Array.from({ length: 25 }, (_, k) => (
                  <rect
                    key={k}
                    x={x + ((k % 5) - 2) * 17}
                    y={y + (Math.floor(k / 5) - 2) * 17}
                    width="16"
                    height="16"
                    fill={
                      ["#ffda52", "#ff852d", "#df233c", "#94162c", "#781429"][
                        Math.abs((k % 5) - 2) + Math.abs(Math.floor(k / 5) - 2)
                      ]
                    }
                    opacity=".9"
                  />
                ))}
              </g>
            ))}
          {positions.map(([x, y], i) => (
            <g
              key={i}
              transform={"translate(" + x + " " + y + ")"}
              onClick={() => pick(i)}
              className="actor"
            >
              {index === i && (
                <circle
                  r="25"
                  fill="none"
                  stroke="var(--ec-page)"
                  strokeWidth="8"
                />
              )}
              {index === i && (
                <circle
                  r="25"
                  fill="none"
                  stroke="var(--ec-selected)"
                  strokeWidth="4"
                />
              )}
              <circle
                r="17"
                fill="var(--ec-page)"
                stroke="var(--ec-page)"
                strokeWidth="5"
              />
              <circle
                r="16"
                fill="none"
                stroke={i < 5 ? "var(--ec-team-a)" : "var(--ec-team-b)"}
                strokeWidth="3"
                strokeDasharray={i < 5 ? "" : "6 3"}
              />
              <text
                fill="var(--ec-ink)"
                textAnchor="middle"
                y="6"
                fontSize="18"
                fontWeight="700"
              >
                {i + 1}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
export function Film({ id, go, inspect }: Linker) {
  const [playing, play] = useState(false);
  const video = id === "video" || id === "highlights",
    edit = id === "edit",
    heat = id === "heat" || id === "cell";
  const data = useSketch(),
    [, render] = useState(0);
  const index = data.player,
    opened = data.expanded,
    time = video ? data.video : data.second,
    delay = data.delay;
  const refresh = () => render((n) => n + 1);
  const select = (n: number) => {
    data.player = n;
    refresh();
  };
  const toggle = (value: boolean) => {
    data.expanded = value;
    refresh();
  };
  const change = (value: string) => {
    data.delay = value;
    refresh();
  };
  const seek = (value: number) => {
    if (video) data.video = value;
    else data.second = value;
    refresh();
  };
  useLayoutEffect(() => {
    play(false);
  }, [video, edit]);
  const duration = video ? 240 : 96;
  const mode = heat ? "heat" : id === "spatial" ? id : "replay";
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = stage.current!,
      parent = el.parentElement!;
    let frame = 0;
    function paint() {
      frame = 0;
      const expand =
        el.offsetWidth > 1180 &&
        innerWidth > 1300 &&
        innerHeight > 800 &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        document.documentElement.dataset.reduce !== "true" &&
        id === "replay";
      const progress = expand
        ? Math.max(
            0,
            Math.min(1, (214 - parent.getBoundingClientRect().top) / 116),
          )
        : 1;
      el.style.setProperty("--shift", (1 - progress) * 0.5 + "");
      el.style.setProperty("--show", String(progress));
      el.dataset.expanding = String(expand);
      el.dataset.folded = String(progress === 0);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    motion.addEventListener("change", schedule);
    addEventListener("scroll", schedule);
    paint();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", schedule);
      removeEventListener("scroll", schedule);
    };
  }, [id]);
  useLayoutEffect(() => {
    if (!playing || edit || time >= duration) return;
    const timer = setInterval(() => seek(Math.min(time + 1, duration)), 1000);
    return () => clearInterval(timer);
  }, [playing, edit, time, duration]);
  function pick(i: number) {
    select(i);
    toggle(true);
    play(false);
  }
  return (
    <>
      <div className="line mode">
        <div className="line">
          <strong>Round 12</strong>
          <span>
            {edit
              ? "Historical Reference"
              : video
                ? "Video Highlights"
                : "Training floor"}
          </span>
        </div>
        {edit ? (
          <Cue label="Experimental">
            Edits are hypothetical. Outcomes may differ.
          </Cue>
        ) : (
          <Switch
            label="Map view"
            items={modes}
            name={(k) => (k === "replay" ? "Replay" : book[k][0])}
            selected={mode}
            choose={go}
          />
        )}
      </div>
      <div className="pin">
        <div
          ref={stage}
          className={"stage " + (edit ? "editing" : "")}
          data-open={opened}
        >
          <div className="media">
            {video ? (
              <div className="video">
                <Play size={48} /> <h2>Publisher footage</h2>
                <span>Independent playback · {time} s</span>
              </div>
            ) : (
              <Field id={id} index={index} pick={pick} />
            )}
            {heat && (
              <div className="legend line">
                <span>Player-time share</span> 0% <i /> 20%
              </div>
            )}
          </div>
          <aside className="roster" aria-label="Inspection">
            {edit ? (
              <>
                <h3>Modified Scenario</h3>
                <label>
                  Delay in seconds · 0 →{" "}
                  <input
                    type="number"
                    value={delay}
                    min="0"
                    max="10"
                    onChange={(e) => change(e.target.value)}
                  />
                </label>
                {[
                  "Scenario Comparison",
                  "Utility Coordination",
                  "Sensitivity Analysis",
                  "AI Interpretation",
                  "Timing Simulator",
                ].map((text, i) => (
                  <details key={text}>
                    <summary>{text}</summary>
                    {
                      [
                        "Economy Simulation · No purchase change",
                        "Readiness depends on charge timing.",
                        "Compare timing windows.",
                        "Interpretation is unavailable.",
                        "No run requested.",
                      ][i]
                    }
                  </details>
                ))}
                <button onClick={() => change("0")}>Reset Changes</button>
              </>
            ) : video ? (
              <>
                <h3>Video Highlights</h3>
                {events.map((text, i) => (
                  <button
                    key={text}
                    onClick={() => seek(i * 19 + 23)}
                    aria-pressed={time === i * 19 + 23}
                  >
                    {text}
                  </button>
                ))}
              </>
            ) : id === "cell" || id === "actor" || id === "event" ? (
              <div className="branch stack">
                <h2>{book[id][0]}</h2>
                <strong>{actors[index]} · Round 12</strong>
                <p>
                  {id === "cell"
                    ? "4 visits in 8 comparable rounds."
                    : (events[(time - 23) / 19] ?? "Paused") +
                      " · " +
                      time +
                      " s"}
                </p>
                <button onClick={inspect}>Inspect evidence</button>
                <button onClick={() => go("trade")}>Trade Analysis</button>
              </div>
            ) : (
              [0, 1].map((team) => (
                <div className="squad" key={team}>
                  <small>
                    {team ? "Orbit  /  Defense" : "North  /  Attack"}
                  </small>
                  {actors.slice(team * 5, team * 5 + 5).map((actor, i) => {
                    const n = team * 5 + i;
                    return (
                      <button
                        key={actor}
                        aria-pressed={n === index}
                        onClick={() => pick(n)}
                      >
                        <b>{n + 1}</b>
                        {actor}
                        <span>{n === 1 ? "Sidearm" : "Rifle"}</span>
                        <span>{n === 3 ? 60 : 100} HP</span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </aside>
        </div>
      </div>
      {!edit && (
        <>
          <div className="line transport">
            <button
              className="togglePanel"
              aria-expanded={opened}
              onClick={() => toggle(!opened)}
            >
              Inspection <ChevronDown size={16} />
            </button>
            <button onClick={() => go(video ? "replay" : "video")}>
              {video ? "Return to replay" : "Video"}
            </button>
            <button onClick={() => go("actor")}>
              <Crosshair size={16} /> {actors[index]}
            </button>
            {!video && <button onClick={() => go("edit")}>What-If</button>}
            <button
              onClick={() => {
                toggle(true);
                stage.current?.scrollIntoView({ block: "center" });
              }}
            >
              <Expand size={16} /> Expand
            </button>
          </div>
          <section className="timeline">
            <div className="line">
              <h2>{video ? "Video Highlights" : "Timeline & Highlights"}</h2>
              <button onClick={inspect}>
                <List size={18} /> Event list
              </button>
            </div>
            <div className="rail">
              <input
                aria-label="Elapsed seconds"
                type="range"
                value={time}
                min={0}
                max={duration}
                onChange={(e) => {
                  play(false);
                  seek(Number(e.target.value));
                }}
                style={{
                  backgroundImage:
                    "linear-gradient(90deg,var(--ec-red) " +
                    (time / duration) * 100 +
                    "%,var(--ec-remaining) 0)",
                }}
              />
              {events.map((event, i) => (
                <button
                  key={event}
                  aria-label={event}
                  style={{ left: ((i * 19 + 23) / duration) * 100 + "%" }}
                  aria-pressed={time === i * 19 + 23}
                  onClick={() => {
                    seek(i * 19 + 23);
                    if (!video) pick(i);
                  }}
                >
                  <Diamond size={14} />
                </button>
              ))}
            </div>
            <div className="line">
              <div>
                <button
                  aria-label="Previous second"
                  onClick={() => seek(Math.max(0, time - 1))}
                >
                  <SkipBack size={16} />
                </button>
                <button
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={() => play(!playing)}
                >
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  aria-label="Next second"
                  onClick={() => seek(Math.min(duration, time + 1))}
                >
                  <SkipForward size={16} />
                </button>
              </div>
              <output>
                {Math.floor(time / 60)}:{String(time % 60).padStart(2, "0")} /{" "}
                {video ? "4:00" : "1:36"}
              </output>
              <span>{actors[index]}</span>
            </div>
            {id === "trade" && (
              <p className="branch">First contact → response · 2 s interval</p>
            )}
          </section>
        </>
      )}
    </>
  );
}
