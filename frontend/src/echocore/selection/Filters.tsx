import type { Directory } from "../selection/state";
import type { Sample, Draft, Row } from "./model";
import { Dates, MatchRows } from "./Directory";
import { Choice } from "../design-system/controls";
const labels = {
  player: "Player",
  agent: "Agent",
  role: "Agent role",
  composition: "Agent composition · comma separated",
  patch: "Patch",
  map_name: "Map",
  region: "Event region",
  tournament: "Competition",
  season: "Season",
  equipment: "Observed equipment",
  ability: "Observed ability",
};
export function Filters({
  d,
  set,
  s,
  change,
  rows,
  catalog,
  people,
  privateSource,
}: {
  d: Draft;
  set: (v: Draft) => void;
  s: Sample;
  change: (s: Sample) => void;
  rows: Row[];
  catalog: Directory;
  people: string[];
  privateSource: boolean;
}) {
  const check = (items: string[], k: string) =>
    items.includes(k) ? items.filter((x) => x !== k) : [...items, k];
  const input = (key: keyof typeof labels) => {
    const options =
      key === "player"
        ? people
        : key === "patch"
          ? rows.flatMap((r) => r.maps.map((m) => m.patch))
          : key === "map_name"
            ? rows.flatMap((r) => r.maps.map((m) => m.name))
            : key === "tournament"
              ? rows.map((r) => r.event)
              : [];
    return (
      <label key={key}>
        {labels[key]}
        <input
          list={"values-" + key}
          maxLength={150}
          value={s.filters[key] ?? ""}
          onChange={(e) =>
            change({ ...s, filters: { ...s.filters, [key]: e.target.value } })
          }
        />
        <datalist id={"values-" + key}>
          {[...new Set(options.filter(Boolean))].map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      </label>
    );
  };
  const features = Object.keys(catalog.presets);
  const status = (k: string) => {
    if (privateSource && ["vod", "vodIndex"].includes(k)) return "Unsupported";
    const values = rows.map((r) => r.coverage?.features[k]);
    return !values.length || values.some((x) => !x || x === "Unknown")
      ? "Unresolved"
      : values.every((x) => x === "Missing")
        ? "Absent"
        : values.every((x) => x === "Available")
          ? "Available"
          : "Partial";
  };
  return (
    <div className="ec-filters">
      <details>
        <summary>Roster and Agent Composition</summary>
        <div className="ec-form">
          {input("agent")}
          {input("role")}
          {input("composition")}
        </div>
        {people.length > 0 && <p>Recorded roster · {people.join(", ")}</p>}
      </details>
      <details>
        <summary>Exact Matches and Maps</summary>
        {input("map_name")}
        <MatchRows s={s} change={change} rows={rows} />
      </details>
      <details>
        <summary>Available Data and Analysis Features</summary>
        <div>
          Sample policy
          <Choice<Sample["policy"]>
            label="Sample policy"
            value={s.policy}
            options={{
              "Latest Actual": "Latest Actual",
              "Latest Complete": "Latest Complete",
            }}
            select={(policy) => change({ ...s, policy })}
          />
        </div>
        <p>
          Latest Actual retains incomplete series. Latest Complete may change
          dates. Unresolved evidence requires verification.
        </p>
        <div className="ec-form">
          {features
            .filter(
              (k) =>
                s.modules.includes(k) ||
                !catalog.presets[k].some((f) => status(f) === "Absent"),
            )
            .map((k) => {
              const unavailable = catalog.presets[k].some(
                (f) => status(f) === "Unsupported",
              );
              return (
                <label className="check" key={k}>
                  <input
                    type="checkbox"
                    checked={s.modules.includes(k)}
                    disabled={unavailable && !s.modules.includes(k)}
                    onChange={() =>
                      change({ ...s, modules: check(s.modules, k) })
                    }
                  />
                  {k}
                  {unavailable ? " · Unsupported" : ""}
                </label>
              );
            })}
        </div>
        <h3>Custom requirements · all samples</h3>
        <div className="ec-form">
          {catalog.features
            .filter((k) => status(k) !== "Absent" || d.custom.includes(k))
            .map((k) => (
              <label className="check" key={k}>
                <input
                  type="checkbox"
                  disabled={
                    status(k) === "Unsupported" && !d.custom.includes(k)
                  }
                  checked={d.custom.includes(k)}
                  onChange={() => set({ ...d, custom: check(d.custom, k) })}
                />
                {k} · {status(k)}
              </label>
            ))}
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={d.shared}
            onChange={() => set({ ...d, shared: !d.shared })}
          />
          Shared feature intersection
        </label>
      </details>
      <details>
        <summary>Independent Team Date Ranges</summary>
        <Dates s={s} change={change} />
      </details>
      <details>
        <summary>Patch, Side, Competition, Player and Equipment</summary>
        <div className="ec-form">
          {input("patch")}
          <div>
            Starting side
            <Choice<string>
              label="Starting side"
              value={s.filters.side ?? ""}
              options={{
                "": "Either side",
                attack: "Attack",
                defense: "Defense",
              }}
              select={(side) =>
                change({ ...s, filters: { ...s.filters, side } })
              }
            />
          </div>
          {input("tournament")}
          {input("region")}
          {input("season")}
          {input("player")}
          {input("equipment")}
          {input("ability")}
        </div>
        <p>
          Use recorded labels. Only observed actions qualify equipment and
          ability filters.
        </p>
      </details>
    </div>
  );
}
