import { useSketch, findings } from "./memory";
import { rearrange } from "../src/echocore/design-system/motion";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  ChevronRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Appearance } from "../src/echocore/design-system/appearance";
import { Cue, Switch, Value } from "../src/echocore/design-system/controls";
import { admin, book, documents, personal, sections, type Sheet } from "./book";
import { type Linker } from "./plane";

const teams = ["Orbit", "North", "Harbor", "Summit", "Aster", "Vector"];
export function Teams({ id, go, inspect }: Linker) {
  const data = useSketch(),
    [query, set] = useState(""),
    [direct, select] = useState(data.direct);
  const blank = id === "selection" || id === "directory";
  return (
    <>
      <div className="targets">
        <button onClick={() => go("directory")}>
          <small>Own Team</small>
          <strong>{blank ? "Optional" : "North"}</strong>
        </button>
        <b>VS</b>
        <button onClick={() => go("directory")}>
          <small>Opponent</small>
          <strong>{blank ? "Select team" : data.team}</strong>
        </button>
      </div>
      {id === "directory" ? (
        <section className="measure stack">
          <label>
            <Search size={18} /> Search teams{" "}
            <input
              type="search"
              value={query}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <h3>Americas</h3>
          {teams
            .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
            .map((name) => (
              <button
                className="row"
                key={name}
                onClick={() => {
                  data.team = name;
                  go("matches");
                }}
              >
                <b>{name.slice(0, 2).toUpperCase()}</b>
                {name}
                <ChevronRight />
              </button>
            ))}
        </section>
      ) : id === "filters" || id === "focus" ? (
        <fieldset className="measure stack">
          <legend>{book[id][0]}</legend>
          {(id === "focus"
            ? ["Team movement", "Equipment", "Player trades"]
            : ["Latest Actual", "Latest Complete", "Direct meetings"]
          ).map((name, i) => (
            <label key={name}>
              <input type="radio" name="filter" defaultChecked={i === 0} />
              {name}
            </label>
          ))}
        </fieldset>
      ) : (
        <>
          <div className="line">
            <h2>Match history</h2>
            <button onClick={() => go("filters")}>
              <SlidersHorizontal size={16} /> Filters
            </button>
          </div>
          {blank ? (
            <p className="empty">
              Select an opponent to review available series.
            </p>
          ) : (
            <>
              <Switch
                label="Match relationship"
                items={["Independent histories", "Direct meetings"]}
                selected={direct ? "Direct meetings" : "Independent histories"}
                choose={(v) => {
                  data.direct = v === "Direct meetings";
                  select(data.direct);
                }}
                name={(v) => v}
              />
              <div className="scroll" tabIndex={0} data-flat="table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Series</th>
                      <th>Competition</th>
                      <th>Maps</th>
                      <th>Scope</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 1, 2, 3].slice(0, direct ? 1 : 4).map((i) => (
                      <tr key={i}>
                        <td>Dec {16 - i * 3}</td>
                        <td>
                          <strong>{data.team}</strong> vs{" "}
                          {teams.filter((t) => t !== data.team)[i]}
                        </td>
                        <td>Training series</td>
                        <td>
                          <button onClick={inspect}>Map {(i % 2) + 1}</button>
                        </td>
                        <td>
                          {i === 0 ? (
                            <>
                              <input
                                type="checkbox"
                                aria-label="Include incomplete series"
                              />
                              <Cue label="Partial">
                                Positions are missing from one round.
                              </Cue>
                            </>
                          ) : (
                            <input
                              type="checkbox"
                              aria-label={"Include series " + i}
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button onClick={() => go("focus")}>Analysis Focus</button>
            </>
          )}
        </>
      )}
    </>
  );
}
export function Rows({ go, all = false }: { go: Linker["go"]; all?: boolean }) {
  return (
    <section>
      <div className="line">
        <h2>Key Tactical Findings</h2>
        {!all && <button onClick={() => go("all")}>View all</button>}
      </div>
      {findings.slice(0, all ? 3 : 2).map((text, i) => (
        <button className="row" key={text} onClick={() => go("detail")}>
          {text}
          <b>{[82, 74, "—"][i]}</b>
        </button>
      ))}
    </section>
  );
}
export function EvidencePage({ id, go, inspect }: Linker) {
  if (id === "limits")
    return (
      <div className="measure stack">
        <h2>Coverage</h2>
        <p>One round has no positions. Review its event list instead.</p>
        <p>
          Floor alignment is approximate. Use reported coordinates for precise
          observations.
        </p>
      </div>
    );
  if (id === "detail" || id === "counter")
    return (
      <div className="measure stack">
        <small>North / Attack / Opening</small>
        <h2>{findings[0]}</h2>
        <p>
          Reference score · 82. The pattern occurred across several rounds. The
          comparison is limited to this series.
        </p>
        <div className="split">
          <section>
            <h3>Supporting moments</h3>
            <p>4 of 8 openings</p>
            <button onClick={() => go("event")}>Round 12 · 00:42</button>
          </section>
          <section>
            <h3>Contrary evidence</h3>
            <p>First contact at center</p>
            <button onClick={inspect}>Round 8 · 00:31</button>
          </section>
        </div>
        <button onClick={() => go("briefing")}>
          <Bookmark size={17} /> Add to briefing
        </button>
      </div>
    );
  return <Rows go={go} all={id === "all"} />;
}
const metrics: Partial<Record<Sheet, string[]>> = {
  summary: ["Round wins", "Attack", "Defense"],
  opponent: ["Openings", "Rotations", "Retakes"],
  player: ["First contacts", "Responses", "Trades"],
  agents: ["Controller", "Duelist", "Initiator"],
  utility: ["Early casts", "Follow-ups", "Late casts"],
  operator: ["Possession", "Use", "Openings"],
  spike: ["Custody", "Plants", "Defuses"],
  similar: ["Opening", "Position", "Equipment"],
  equipment: ["Pistol", "Rifle", "Armor"],
  comparison: ["Budget", "Equipment", "Balance"],
};
const labels = ["Round wins", "Openings", "Retakes", "Trades", "Plants"];
const points = (values: number[]) =>
  values
    .map((v, i) =>
      [
        180 + v * Math.sin(i * Math.PI * 0.4),
        140 - v * Math.cos(i * Math.PI * 0.4),
      ].join(","),
    )
    .join(" ");
export function Analysis({ id, go, inspect }: Linker) {
  const [style, set] = useState("Performance");
  const radar = id === "team" || id === "factors",
    curve = id === "economy";
  const channels = radar
    ? style === "Style"
      ? ["Rush", "Split", "Late", "Retake", "Save"]
      : labels
    : curve
      ? ["Round 10", "Round 11", "Round 12"]
      : metrics[id]!;
  const values = curve
    ? [
        [4200, 3100, 5500],
        [3100, 4400, 3000],
      ]
    : [
        [75, 56, 70, 54, 62],
        [45, 70, 42, 62, 80],
      ];
  return (
    <>
      <section className="detail">
        <Switch
          label="Detailed Analysis"
          items={sections}
          selected={id}
          choose={go}
          name={(k) => book[k][0]}
        />
        <div className="line">
          <h2>
            {curve
              ? "Opening credits"
              : radar
                ? "Team comparison"
                : id === "agents"
                  ? "Ranked picks"
                  : id === "utility"
                    ? "General"
                    : "Round frequency"}
          </h2>
          {radar && (
            <Switch
              label="Comparison"
              items={["Performance", "Style"]}
              name={(k) => k}
              selected={style}
              choose={set}
            />
          )}
        </div>
        <div className="split">
          <figure data-flat={radar ? "radar" : "chart"}>
            <figcaption>
              North ━　 Orbit ┄　 {curve ? "Credits" : "Share • 0–100%"}
            </figcaption>
            <svg viewBox="0 0 360 292" aria-hidden="true">
              {radar ? (
                <>
                  {[25, 50, 75, 100].map((n) => (
                    <polygon
                      key={n}
                      points={points(labels.map(() => n))}
                      stroke="var(--ec-secondary)"
                      fill="none"
                    />
                  ))}
                  {channels.map((s, i) => (
                    <text
                      key={s}
                      x={180 + 125 * Math.sin(i * Math.PI * 0.4)}
                      y={145 - 125 * Math.cos(i * Math.PI * 0.4)}
                      textAnchor="middle"
                    >
                      {s}
                    </text>
                  ))}
                </>
              ) : null}
              {values.map((series, i) => (
                <g
                  key={i}
                  stroke={i ? "var(--ec-team-b)" : "var(--ec-team-a)"}
                  strokeDasharray={i ? "5 4" : undefined}
                  strokeWidth="3"
                  fill="none"
                >
                  {radar ? (
                    <polygon points={points(series)} />
                  ) : curve ? (
                    <polyline
                      points={series
                        .map((v, j) => 48 + j * 129 + "," + (240 - v / 30))
                        .join(" ")}
                    />
                  ) : (
                    channels.map((label, j) => (
                      <path
                        key={label}
                        strokeWidth="10"
                        d={
                          "M32 " + (62 + 80 * j + i * 18) + " h" + series[j] * 3
                        }
                      />
                    ))
                  )}
                </g>
              ))}
              {!radar &&
                channels.map((label, i) => (
                  <text
                    key={label}
                    x={curve ? 18 + i * 129 : 32}
                    y={curve ? 270 : 40 + i * 80}
                  >
                    {label}
                  </text>
                ))}
            </svg>
          </figure>
          <div className="scroll" tabIndex={0} data-flat="table">
            <table>
              <caption>
                {curve ? "Credits by round" : "Share of eligible rounds (%)"}
              </caption>
              <thead>
                <tr>
                  <th>Factor</th>
                  <th>North</th>
                  <th>Orbit</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((label, i) => (
                  <tr key={label}>
                    <th>
                      <button onClick={inspect}>{label}</button>
                    </th>
                    {values.map((series, j) => (
                      <td key={j}>
                        <Value
                          reading={{
                            kind: "value",
                            value: series[i],
                            unit: curve ? "" : "%",
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => go("factors")}>Contributing factors</button>
          </div>
        </div>
      </section>
      {id === "summary" && <Rows go={go} />}
    </>
  );
}
export function DocumentPage({ id, go, inspect }: Linker) {
  const data = useSketch(),
    [order, sort] = useState(data.order);
  const preview = ["print", "export"].includes(id);
  function move(i: number, n: number, el: HTMLButtonElement) {
    const next = order.slice();
    next.splice(i + n, 0, ...next.splice(i, 1));
    data.order = next;
    rearrange(el.closest("article")!, () => sort(next));
    requestAnimationFrame(() =>
      el
        .closest("article")
        ?.querySelectorAll<HTMLButtonElement>(".row")
        [i + n]?.focus(),
    );
  }
  return (
    <div className="withList">
      <Menu ids={documents} id={id} go={go} />
      <article
        className="paper stack"
        data-flat={id === "report" ? "report" : "briefing"}
      >
        <small>EchoCore　 /　 Preparation　 /　 North vs Orbit</small>
        <h2>{id === "report" ? "Opening review" : "Hold the west gate"}</h2>
        {id === "report" ? (
          <>
            <p>
              Generated interpretation · Review the recorded follow-up.
              Communication and visibility remain unknown.
            </p>
            <button onClick={() => go("detail")}>Source · Round 12</button>
          </>
        ) : (
          order.map((text, i) => (
            <div key={text} className="line">
              <button className="row" onClick={() => go("detail")}>
                {text}
                <b>{[82, 74, "—"][findings.indexOf(text)]}</b>
              </button>
              {!preview && (
                <div className="move">
                  {i > 0 && (
                    <button
                      aria-label={"Move up " + (i + 1)}
                      onClick={(e) => move(i, -1, e.currentTarget)}
                    >
                      <ArrowUp size={16} />
                    </button>
                  )}
                  {i < order.length - 1 && (
                    <button
                      aria-label={"Move down " + (i + 1)}
                      onClick={(e) => move(i, 1, e.currentTarget)}
                    >
                      <ArrowDown size={16} />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
        {id === "diff" && (
          <p>Manual order retained. One automatic entry changed.</p>
        )}
        <h3>Coaching notes</h3>
        {preview ? (
          <p>{data.notes}</p>
        ) : (
          <textarea
            aria-label="Coaching notes"
            defaultValue={data.notes}
            onChange={(e) => (data.notes = e.target.value)}
          />
        )}
        <h3>Limitations</h3>
        <p>One round has no reported positions.</p>
        {preview && <button onClick={inspect}>Review included sections</button>}
      </article>
    </div>
  );
}
function Menu({ ids, id, go }: { ids: Sheet[]; id: Sheet; go: Linker["go"] }) {
  return (
    <>
      <label className="compactMenu">
        Section
        <select value={id} onChange={(e) => go(e.target.value as Sheet)}>
          {ids.map((k) => (
            <option key={k} value={k}>
              {book[k][0]}
            </option>
          ))}
        </select>
      </label>
      <nav aria-label="Sections">
        {ids.map((k) => (
          <button key={k} aria-current={id === k} onClick={() => go(k)}>
            {book[k][0]}
          </button>
        ))}
      </nav>
    </>
  );
}
const options: Partial<Record<Sheet, string[]>> = {
  notifications: ["Device indexing paused", "Report ready"],
  jobs: ["Device processing · Paused", "Server jobs · Idle"],
  data: ["Device cache", "Source permissions", "Coverage", "Server storage"],
  history: ["Timing exercise · Read only"],
  legal: ["Provider notices", "Retention and withdrawal"],
  simulation: ["Historical baseline", "Editable inputs", "Timing assumptions"],
  intelligence: ["Interpretation · Off", "No paid requests"],
  management: [
    "Access codes",
    "Integrations",
    "Model policy",
    "Budgets",
    "Emergency shutdown",
  ],
  codes: ["Participant access", "Purpose", "Expiry"],
  grant: ["Participant", "Review purpose", "Expiry"],
  integrations: ["Data sources", "Video access"],
  policy: ["AI Intelligence & Reports", "Spend controls"],
  budget: ["Active reservations", "Monthly reserve"],
  diagnostics: ["Dispatch status", "Last successful check"],
};
export function Preferences({ id, go, inspect }: Linker) {
  return (
    <div className="withList">
      <Menu ids={book[id][1] === "admin" ? admin : personal} id={id} go={go} />
      <div className="stack">
        {id === "settings" ? (
          <>
            <Appearance />
            <label>
              <input
                type="checkbox"
                defaultChecked={
                  document.documentElement.dataset.reduce === "true"
                }
                onChange={(e) =>
                  (document.documentElement.dataset.reduce = String(
                    e.target.checked,
                  ))
                }
              />{" "}
              Reduce motion
            </label>
          </>
        ) : (
          options[id]?.map((v) => (
            <button key={v} className="row" onClick={inspect}>
              {v}
              <ChevronRight size={16} />
            </button>
          ))
        )}
      </div>
    </div>
  );
}
