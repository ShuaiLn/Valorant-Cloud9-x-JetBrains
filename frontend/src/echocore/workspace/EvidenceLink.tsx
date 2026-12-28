import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Dialog } from "../design-system/controls";
import { useReading } from "../services/activity";
import { openMember, type Owner, type SeriesRef } from "../services/evidence";
import { resultRow } from "../selection/model";
import type { Scope, Selection } from "../selection/state";
import "./evidence.css";

type Visit<T> = {
  title: string;
  identity: string;
  load: (signal: AbortSignal) => Promise<T>;
  render: (data: T) => ReactNode;
};

// Same-document Back closes a reading without remounting its origin.
// Never put a handle, grant or protected field into browser history.
function Reading<T>({
  title,
  identity,
  load,
  render,
  dismiss,
}: Visit<T> & { dismiss: () => void }) {
  const { data, status } = useReading(identity, "Checking this record…", load);
  const closing = useRef(false);
  useLayoutEffect(() => {
    const pop = () => dismiss();
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  return (
    <Dialog
      title={title}
      closeLabel="Back"
      close={() => {
        if (closing.current) return;
        closing.current = true;
        if (history.state?.evidence) history.back();
        else dismiss();
      }}
    >
      <div className="ec-evidence-view" aria-busy={!data && !status}>
        {data ? render(data) : status}
      </div>
    </Dialog>
  );
}

export function EvidenceButton<T>({
  children,
  ...visit
}: Visit<T> & { children: ReactNode }) {
  const [opened, show] = useState<string>();
  const origin = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (opened && opened !== visit.identity) show(undefined);
  }, [visit.identity]);
  return (
    <>
      <button
        type="button"
        className="ec-evidence-link"
        aria-haspopup="dialog"
        ref={origin}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          history.pushState({ ...history.state, evidence: true }, "");
          show(visit.identity);
        }}
      >
        {children}
      </button>
      {opened === visit.identity && (
        <Reading
          {...visit}
          dismiss={() => {
            show(undefined);
            origin.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}

type Destination =
  | {
      kind: "series" | "encounter";
      result: string;
      roles: Selection["roles"];
      owner: Owner;
      names: Record<string, string>;
    }
  | { kind: "coverage"; owner: Owner; limitations?: string }
  | { kind: "recording" | "storage"; content: ReactNode };
const titles = {
  series: "Series evidence",
  encounter: "Direct encounter",
  coverage: "Data coverage",
  recording: "Video & Highlights",
  storage: "Storage",
};
export function EvidenceLink({
  scope,
  refData,
  target,
  children,
}: {
  scope: Scope;
  refData: SeriesRef;
  target: Destination;
  children?: ReactNode;
}) {
  const owner = "owner" in target ? target.owner : undefined;
  return (
    <EvidenceButton
      identity={JSON.stringify([
        scope.id,
        owner,
        target.kind,
        refData.id,
        refData.version,
        refData.evidence,
      ])}
      title={titles[target.kind]}
      load={async (signal) => {
        const member = await openMember(scope, refData, signal, owner);
        if (target.kind === "encounter") {
          const teams = scope.request.teams;
          const ids =
            member.row.teamIds ??
            (member.row.source === "VCT Reference"
              ? member.row.names.map((n) => "vct:" + n)
              : (
                  member.row.maps?.[0] as
                    { participantIds?: string[] } | undefined
                )?.participantIds);
          if (
            teams.length !== 2 ||
            new Set(teams).size !== 2 ||
            (ids && !teams.every((t) => ids.includes(t)))
          )
            throw Error("409");
        }
        return member;
      }}
      render={({ row, sample, team }) => (
        <>
          <strong>{row.names.join(" vs ")}</strong>
          <small>
            {[row.date, row.source, row.event].filter(Boolean).join(" · ")}
          </small>
          {"result" in target && (
            <>
              <p>
                {target.names[team]} · {target.result}
                {row.score && " · " + row.score}
              </p>
              {target.kind === "encounter" &&
                scope.request.teams.map((t, i) => (
                  <div key={t}>
                    {(target.roles?.[t] ?? (i ? "opponent" : "own")) === "own"
                      ? "Own team"
                      : "Opponent"}{" "}
                    · {target.names[t]}
                  </div>
                ))}
              {row.maps?.length ? (
                row.maps.map((g, i) => (
                  <details key={g.id}>
                    <summary>
                      {g.name}
                      {row.maps!.filter((m) => m.name === g.name).length > 1
                        ? " · Game " + (i + 1)
                        : ""}
                    </summary>
                    <p>{resultRow(g, row.names).label}</p>
                    {g.patch && <small>Patch {g.patch}</small>}
                  </details>
                ))
              ) : (
                <p>Map details unavailable for this sample.</p>
              )}
            </>
          )}
          {target.kind === "coverage" && (
            <>
              <p>
                {row.eligibility} · {row.coverage.sourceAvailability}
              </p>
              {Object.entries(row.coverage.features).map(([field, value]) => (
                <div key={field}>
                  {field} · {value}
                </div>
              ))}
              <h3>Exclusions · {sample.exclusions.length}</h3>
              {sample.exclusions.map((m) => (
                <div key={m.id}>
                  {m.date} · {m.names.join(" vs ")} ·{" "}
                  {Object.values(m.reasons).join(", ")}
                </div>
              ))}
              <h3>Limitations</h3>
              <p>
                {target.limitations ||
                  "Coverage reflects this selection only. Missing fields cannot support conclusions."}
              </p>
              {!!sample.unverified && <p>{sample.unverified} unchecked</p>}
              {row.coverage.conflicts?.map((c) => (
                <p key={c}>Conflicting · {c}</p>
              ))}
            </>
          )}
          {"content" in target && target.content}
        </>
      )}
    >
      {children ?? refData.date + " · " + refData.names.join(" vs ")}
    </EvidenceButton>
  );
}
