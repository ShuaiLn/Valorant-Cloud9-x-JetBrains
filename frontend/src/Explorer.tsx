import { useState, useEffect } from "react";
import { useDevice, DeviceAccess, DeviceSummary, Device } from "./Device";
import { historical, sourceId, type Query } from "./device-scope";
import { get } from "./api";
import { Feedback } from "./Access";
export type Team = { id: string; name: string; source: string };
type Directory = {
  teams: Team[];
  presets: Record<string, string[]>;
  features: string[];
};
export type Entry = {
  start?: string;
  rosters?: string[][];
  mapNames?: string[];
  orderedMapIds?: string[];
  mapIds?: string[];
  games?: string[];
  teamIds?: string[];
  id: string;
  date: string;
  names: string[];
  source: string;
  version: string;
  event?: string;
  evidence: string;
  eligibility: string;
  coverage: {
    features: Record<string, string>;
    sourceAvailability: string;
    processing: string;
    synchronization: string;
    vod: string;
    vodIndex: string;
    conflicts?: string[];
  };
  maps?: { id: string; name: string; patch?: string }[];
};
type History = {
  matches: Entry[];
  players: { game: string; name: string; agent?: string; status: string }[];
};
type Sample = {
  selected: Entry[];
  summary: string;
  requested: number;
  reason: string;
  exclusions: (Entry & { reasons: Record<string, string> })[];
  unverified: number;
  nextCandidates: Entry[];
  limits: Record<string, number>;
  used: Record<string, number>;
  canExpand: boolean;
};
export type Scope = {
  id: string;
  parent?: string;
  request: {
    teams: string[];
    modules: string[];
    n: number;
    mode: string;
    shared: boolean;
  };
  teams: Record<
    string,
    {
      newestKnown: Entry | null;
      currentVerified: boolean;
      modules: Record<string, Sample>;
    }
  >;
};
export function useSelection(route: string) {
  const [catalog, save] = useState<Directory>(),
    [scope, setScope] = useState<Scope>(),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    const timer = window.setTimeout(() => {
      get<Directory>("/scopes/teams?presets=1", ac.signal)
        .then((d) => save((old) => old ?? d))
        .catch(() => {});
    }, 1200);
    get<Directory>("/scopes/teams", ac.signal)
      .then((d) => {
        clearTimeout(timer);
        d.teams.sort(
          (a, b) =>
            Number(b.source === "VCT Reference") -
            Number(a.source === "VCT Reference"),
        );
        save(d);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [attempt]);
  const device = useDevice(scope, catalog?.presets, route);
  return {
    device,
    catalog,
    scope,
    setScope: (s: Scope | undefined, q?: Query) => {
      device.apply(q);
      setScope(s);
    },
    failed,
    reload: () => retry((x) => x + 1),
  };
}
export type Selection = ReturnType<typeof useSelection>;
export function entries(scope: Scope) {
  return Array.from(
    new Map(
      Object.values(scope.teams).flatMap((t) =>
        Object.values(t.modules).flatMap((s) =>
          s.selected.map((m) => [m.id, m] as const),
        ),
      ),
    ).values(),
  );
}
const filters = [
  ["start", "From", "date"],
  ["end", "Through", "date"],
  ["season", "Season", "number"],
  ["tournament", "Tournament"],
  ["region", "Region"],
  ["patch", "Patch"],
  ["map_name", "Map"],
  ["player", "Player"],
  ["agent", "Agent"],
  ["role", "Agent role"],
  ["ability", "Observed ability"],
  ["equipment", "Observed equipment"],
  ["composition", "Composition · comma separated"],
];
const name = (catalog: Directory | undefined, id: string) =>
  catalog?.teams.find((t) => t.id === id)?.name || id;
export function Context({ selection }: { selection: Selection }) {
  const { scope, catalog } = selection;
  if (!scope) return null;
  return (
    <div className="scopebar">
      <div className="pair">
        {scope.request.teams.map((id, i) => {
          const t = scope.teams[id],
            s = t.modules[scope.request.modules[0]];
          return (
            <div key={id}>
              <small>
                {i ? "Opponent" : "Own team"} · {scope.request.modules[0]}
              </small>
              <strong>{name(catalog, id)}</strong> {s.summary} eligible ·{" "}
              {s.selected.length} selected
              <small>
                {s.selected.length
                  ? s.selected.at(-1)!.date + " – " + s.selected[0].date
                  : s.reason}
              </small>
            </div>
          );
        })}
      </div>
      <details>
        <summary>
          {scope.request.mode} ·{" "}
          {scope.request.shared ? "Shared" : "Independent"} · Scope{" "}
          {scope.id.slice(0, 8)}
        </summary>
        <p>Scope {scope.id}</p>
        <p>
          {Object.entries(scope.request)
            .filter(
              ([k, v]) =>
                !["search_id", "teams", "mode", "shared"].includes(k) &&
                v != null &&
                String(v),
            )
            .map(
              ([k, v]) =>
                (k === "n" ? "Series" : k.replaceAll("_", " ")) + " · " + v,
            )
            .join(" / ")}
        </p>
      </details>
    </div>
  );
}
export function Samples({ selection }: { selection: Selection }) {
  const { scope, catalog } = selection;
  if (!scope) return null;
  return (
    <div className="pair">
      {scope.request.teams.map((id) => {
        const t = scope.teams[id];
        return (
          <section className="panel" key={id}>
            <h2>{name(catalog, id)}</h2>
            <p className="caption">
              {t.currentVerified
                ? "Recent completed records"
                : "Current coverage unverified"}{" "}
              ·{" "}
              {t.newestKnown
                ? t.newestKnown.source + " · newest known " + t.newestKnown.date
                : "No known matches for these filters"}
            </p>
            {scope.request.modules.map((key) => {
              const s = t.modules[key];
              return (
                <article key={key} className="sample">
                  <h3>
                    {key} · {s.summary} eligible
                  </h3>
                  <p>
                    {s.selected.length} selected · {s.reason}
                  </p>
                  {s.selected.map((m) => (
                    <p key={m.id}>
                      <a href={m.evidence} target="_blank" rel="noreferrer">
                        {m.date} · {m.names.join(" vs ")}
                      </a>
                      <small>
                        {m.source} · {m.eligibility} · {m.id}
                      </small>
                    </p>
                  ))}
                  <details open={s.exclusions.length > 0}>
                    <summary>
                      {s.exclusions.length} exclusions or coverage gaps
                    </summary>
                    {s.exclusions.map((m) => (
                      <p key={m.id}>
                        {m.date} · {m.names.join(" vs ")} ·{" "}
                        {Object.entries(m.reasons)
                          .map((x) => x.join(" · "))
                          .join(", ")}
                      </p>
                    ))}
                  </details>
                  <details>
                    <summary>{s.unverified} unchecked · Search limits</summary>
                    <p>
                      {s.nextCandidates
                        .map((m) => m.date + " " + m.names.join(" vs "))
                        .join(", ")}
                    </p>
                    {Object.entries(s.limits).map(([k, n]) => (
                      <small key={k}>
                        {k.replace(/([A-Z])/g, " $1")} · {s.used[k] ?? 0} of {n}
                      </small>
                    ))}
                  </details>
                </article>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
function Picker({
  title,
  team,
  update,
  teams,
}: {
  title: string;
  team: string;
  update: (s: string) => void;
  teams: Team[];
}) {
  const [q, search] = useState("");
  return (
    <div>
      <label>
        Find {title}
        <input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Team or provider"
        />
      </label>
      <label>
        {title}
        <select value={team} onChange={(e) => update(e.target.value)}>
          <option value="">Choose team</option>
          {teams
            .filter(
              (t) =>
                t.id === team ||
                (t.name + " " + t.source)
                  .toLowerCase()
                  .includes(q.toLowerCase()),
            )
            .map((t) => (
              <option value={t.id} key={t.id}>
                {t.name} · {t.source}
              </option>
            ))}
        </select>
      </label>
    </div>
  );
}
function Roster({
  device,
  chosen,
  toggle,
  team,
  choose,
  exact,
}: {
  team: string;
  chosen: string[];
  toggle: (ids: string[]) => void;
  device: Selection["device"];
  choose: (x: string) => void;
  exact: string;
}) {
  const [data, set] = useState<History>(),
    [series, view] = useState(""),
    [error, fail] = useState(false);
  useEffect(() => {
    if (!team) return;
    if (team.startsWith("device:")) {
      if (!device.list) {
        set(undefined);
        return;
      }
      const rows = historical(device.list, team);
      const matches = rows.map((s) => ({
        id: s.id,
        date: s.date.slice(0, 10),
        names: [s.teams],
        maps: s.maps.map((m) => ({
          id: m.mapId,
          name: m.name,
          patch: m.patch,
        })),
      })) as Entry[];
      const players =
        rows
          .find((s) => s.id === series)
          ?.maps.flatMap((m) =>
            m.participants
              .filter((p) => p.teamId === sourceId(team))
              .map((p) => ({
                game: m.mapId,
                name: p.name,
                agent: p.agent,
                status: "active",
              })),
          ) ?? [];
      set({ matches, players });
      return;
    }
    const ac = new AbortController();
    fail(false);
    get<History>("/scouting/matches", ac.signal, {
      team,
      series: series || null,
    })
      .then(set)
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [team, series, device.list]);
  if (!team) return null;
  if (error) return <Feedback error>Match directory unavailable.</Feedback>;
  if (!data) return <Feedback>Loading series…</Feedback>;
  return (
    <div>
      <label>
        Series to inspect
        <select
          value={series}
          onChange={(e) => {
            view(e.target.value);
            choose("");
            set(undefined);
          }}
        >
          <option value="">Select a dated roster</option>
          {data.matches.map((m) => (
            <option key={m.id} value={m.id}>
              {m.date} · {m.names.join(" vs ")}
            </option>
          ))}
        </select>
      </label>
      {team.startsWith("device:") && chosen.length > 0 && (
        <p>
          Explicit series · {chosen.join(", ")}{" "}
          <button type="button" onClick={() => toggle([])}>
            Clear list
          </button>
        </p>
      )}
      {series && (
        <>
          {team.startsWith("device:") && (
            <label className="check">
              <input
                type="checkbox"
                checked={chosen.includes(series)}
                disabled={chosen.length >= 10 && !chosen.includes(series)}
                onChange={(e) => {
                  choose("");
                  toggle(
                    e.target.checked
                      ? [...chosen, series]
                      : chosen.filter((id) => id !== series),
                  );
                }}
              />
              Include inspected series in this team sample
            </label>
          )}
          <label className="check">
            <input
              type="checkbox"
              checked={exact === series}
              onChange={(e) => choose(e.target.checked ? series : "")}
            />
            Only this series
          </label>
          {data.matches
            .find((m) => m.id === series)
            ?.maps?.map((m) => (
              <div className="lineup" key={m.id}>
                <strong>
                  {m.name} {m.patch}
                </strong>
                <p>
                  {data.players
                    .filter((p) => p.game === m.id)
                    .map(
                      (p) =>
                        p.name +
                        " · " +
                        (p.agent || "Unknown") +
                        " (" +
                        p.status +
                        ")",
                    )
                    .join(", ")}
                </p>
              </div>
            ))}
          {data.players
            .filter((p) => !p.game)
            .map((p, i) => (
              <span key={i}>{p.name} </span>
            ))}
          {!data.players.length && (
            <small>Roster unavailable in this source.</small>
          )}
          {exact === series && (
            <label>
              Exact map
              <select name="game">
                <option value="">All recorded maps</option>
                {data.matches
                  .find((m) => m.id === series)
                  ?.maps?.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} · {m.id}
                    </option>
                  ))}
              </select>
            </label>
          )}
        </>
      )}
    </div>
  );
}
export function Example({ selection }: { selection: Selection }) {
  const [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const teams = ["vct:LOUD", "vct:Team Vitality"];
  const available = teams.every((id) =>
    selection.catalog?.teams.some((t) => t.id === id),
  );
  return (
    <>
      {available && (
        <>
          <hr />
          <small className="eyebrow">Historical sample · VCT Reference</small>
          <h3>LOUD vs Team Vitality</h3>
          <button
            disabled={busy}
            className="primary"
            onClick={async () => {
              wait(true);
              try {
                selection.setScope(
                  await get<Scope>("/scopes/resolve", undefined, {
                    teams,
                    n: 5,
                    modules: ["Results"],
                  }),
                );
              } catch {
                fail(true);
              } finally {
                wait(false);
              }
            }}
          >
            {busy ? "Checking coverage…" : "Compare latest five"}
          </button>
        </>
      )}
      {error && (
        <Feedback error>Sample unavailable. Select a different team.</Feedback>
      )}
    </>
  );
}
export function Explorer({ selection }: { selection: Selection }) {
  const { scope, catalog, setScope } = selection;
  const [first, a] = useState(""),
    [second, b] = useState(""),
    [exact, pick] = useState(""),
    [busy, wait] = useState(""),
    [error, fail] = useState(""),
    [n, size] = useState("3");
  const d = selection.device;
  const [chosen, mark] = useState<Record<string, string[]>>({});
  useEffect(() => {
    if (!d.list) {
      mark({});
      if (first.startsWith("device:")) a("");
      if (second.startsWith("device:")) b("");
      if (first.startsWith("device:") || second.startsWith("device:")) pick("");
    }
  }, [d.list]);
  async function run(form?: FormData) {
    const id = crypto.randomUUID();
    wait(id);
    fail("");
    try {
      let local: Query | undefined = d.query;
      let url = "/scopes/" + scope?.id + "/expand?search_id=" + id,
        body: object = {};
      if (form) {
        if (!first || first === second) {
          fail(
            "Choose an own team and a different opponent, or leave the opponent empty.",
          );
          return;
        }
        const modules = form.getAll("modules");
        const custom = form.getAll("custom");
        if (custom.length) modules.push("Custom");
        body = {
          ...Object.fromEntries([...form.entries()].filter(([, v]) => v)),
          mode: form.get("mode"),
          n: exact ? 1 : Number(n || form.get("n")),
          exact: exact || null,
          teams: [first, second].filter(Boolean),
          shared: form.has("shared"),
          modules: modules.length
            ? modules
            : [form.get("mode") === "Latest Complete" ? "Default" : "Results"],
          custom,
          search_id: id,
        };
        const q = body as Query;
        const devices = q.teams.filter((t) => t.startsWith("device:"));
        const remote = q.teams.filter((t) => !t.startsWith("device:"));
        local = undefined;
        if (devices.length) {
          if (
            !d.list ||
            devices.some((t) => !d.options.some((o) => o.id === t)) ||
            (q.start && q.end && q.start > q.end)
          )
            throw Error("invalid");
          local = { ...q, teams: devices, chosen: q.exact ? {} : chosen };
          if (!remote.length) {
            setScope(undefined, local);
            return;
          }
          if (
            Object.keys(q).some(
              (k) =>
                ![
                  "n",
                  "mode",
                  "teams",
                  "exact",
                  "shared",
                  "modules",
                  "custom",
                  "search_id",
                ].includes(k),
            ) ||
            q.exact
          ) {
            fail(
              "Source-specific filters cannot be sent with a mixed private selection. Use independent module filters or choose teams from the same source.",
            );
            return;
          }
          body = {
            n: q.n,
            teams: remote,
            mode: q.mode,
            shared: q.shared,
            modules: q.modules,
            custom: q.custom,
            search_id: id,
          };
        }
        url = "/scopes/resolve";
      }
      const next = await get<Scope>(url, undefined, body);
      setScope(next, local);
    } catch (e) {
      fail(
        String(e).endsWith("409")
          ? "Directory or role catalog changed. Apply the selection again."
          : "Could not resolve this sample. Check dates, sources and filters.",
      );
    } finally {
      wait("");
    }
  }
  if (!catalog)
    return (
      <>
        <DeviceAccess d={d} />
        {selection.failed ? (
          <Feedback error>
            Server directory unavailable.{" "}
            <button onClick={selection.reload}>Retry</button>
          </Feedback>
        ) : (
          <Feedback>Loading teams…</Feedback>
        )}
      </>
    );
  return (
    <>
      <DeviceAccess d={d} />
      {selection.failed && (
        <Feedback error>
          Server directory unavailable.{" "}
          <button onClick={selection.reload}>Retry</button>
        </Feedback>
      )}
      <form
        className="panel editor"
        onSubmit={(e) => {
          e.preventDefault();
          void run(new FormData(e.currentTarget));
        }}
      >
        <fieldset disabled={!!busy || !!d.busy}>
          <legend>Teams</legend>
          <div className="pair">
            {[first, second].map((team, i) => (
              <div key={i}>
                <Picker
                  title={i ? "Opponent" : "Own team"}
                  team={team}
                  teams={[...d.options, ...catalog.teams]}
                  update={(v) => {
                    mark((old) => ({ ...old, [team]: [] }));
                    (i ? b : a)(v);
                    pick("");
                  }}
                />
                <Roster
                  device={d}
                  key={team}
                  team={team}
                  choose={(v) => {
                    pick(v);
                    if (v) mark({});
                  }}
                  exact={exact}
                  chosen={chosen[team] ?? []}
                  toggle={(ids) => mark((old) => ({ ...old, [team]: ids }))}
                />
              </div>
            ))}
          </div>
          <div className="fields">
            <label>
              Selection mode
              <select name="mode">
                <option>Latest Actual</option>
                <option>Latest Complete</option>
              </select>
            </label>
            <label>
              Series per team
              <select
                disabled={!!exact}
                value={exact ? "1" : n}
                onChange={(e) => size(e.target.value)}
              >
                {[1, 3, 5, 10].map((k) => (
                  <option key={k}>{k}</option>
                ))}
                <option value="">Custom</option>
              </select>
            </label>
            {!n && !exact && (
              <label>
                Custom series count
                <input required type="number" name="n" min="1" max="100" />
              </label>
            )}
          </div>
          <details>
            <summary>Global filters</summary>
            <p className="caption">
              Filters select series and maps. Use exact source labels. Region
              uses event labels. Roles use the current agent catalog. An absent
              observation cannot qualify a map.
            </p>
            <div className="fields">
              {filters.map(([key, label, type]) => (
                <label key={key}>
                  {label}
                  <input name={key} type={type || "text"} maxLength={160} />
                </label>
              ))}
              <label>
                Starting side
                <select name="side">
                  <option value="">Either</option>
                  <option value="attack">Attack</option>
                  <option value="defense">Defense</option>
                </select>
              </label>
            </div>
          </details>
          <details>
            <summary>Coverage presets</summary>
            <p className="caption">
              With no preset chosen, Latest Actual checks results. Latest
              Complete requires results, players, rounds, kills and economy.
            </p>
            <div className="fields">
              {Object.keys(catalog.presets).map((k) => (
                <label key={k} className="check">
                  <input name="modules" type="checkbox" value={k} />
                  {k}
                </label>
              ))}
            </div>
            <h3>Custom feature preset</h3>
            <div className="fields">
              {catalog.features.map((k) => (
                <label key={k} className="check">
                  <input name="custom" type="checkbox" value={k} />
                  {k}
                </label>
              ))}
            </div>
            <label className="check">
              <input name="shared" type="checkbox" />
              Shared feature intersection
            </label>
          </details>
          <button className="primary">Apply selection</button>
        </fieldset>
      </form>
      {!d.busy && !busy && !scope && !d.query && <Example selection={selection} />}
      {error && <Feedback error>{error}</Feedback>}
      {d.list && (
        <>
          <DeviceSummary d={d} />
          {!!d.ids.length && <Device d={d} route="explorer" />}
        </>
      )}
      {busy && (
        <Feedback>
          Checking coverage…{" "}
          <button
            onClick={() =>
              get("/scopes/" + busy + "/cancel", undefined, {}).catch(() =>
                fail("Cancellation unavailable."),
              )
            }
          >
            Cancel search
          </button>
        </Feedback>
      )}
      {scope && (
        <>
          <div className="record">
            <a href="#overview">View Overview</a>
            {Object.values(scope.teams).some((t) =>
              Object.values(t.modules).some((s) => s.canExpand),
            ) && (
              <button disabled={!!busy} onClick={() => run()}>
                Expand Search
              </button>
            )}
          </div>
          <Samples selection={selection} />
        </>
      )}
    </>
  );
}
