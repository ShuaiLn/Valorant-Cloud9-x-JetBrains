import { EvidenceLink } from "../workspace/EvidenceLink";
import type { Selection, Directory } from "./state";
const name = (catalog: Directory | undefined, id: string) =>
  catalog?.teams.find((t) => t.id === id)?.name || "Selected team";
export function Samples({ selection }: { selection: Selection }) {
  const { scope, catalog } = selection;
  if (!scope) return null;
  return (
    <div className="pair">
      {scope.request.teams.map((id) => {
        const t = scope.teams[id];
        return (
          <section className="ec-coverage" key={id}>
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
            {Object.keys(t.modules).map((key) => {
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
                    <div className="ec-evidence-row" key={m.id}>
                      <EvidenceLink
                        scope={scope}
                        refData={m}
                        target={{
                          kind: "coverage",
                          owner: { team: id, module: key },
                        }}
                      />
                      <small>
                        {m.source} · {m.eligibility}
                      </small>
                    </div>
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
