import { useReading } from "../services/activity";
import { useEffect, useState } from "react";
import { get } from "../../api";
type Summary = { root: string; id: string; created: string };
type RecordState = {
  state: {
    team: string;
    opponent: string;
    map: string;
    phase: string;
    remaining: number;
    score: number[];
    side: string;
    reference: string;
    patch: string;
  };
};
export function useHistory(enabled: boolean) {
  const [rows, set] = useState<Summary[]>([]);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    void get<Summary[]>("/scenarios", controller.signal)
      .then(set)
      .catch(() => set([]));
    return () => controller.abort();
  }, [enabled]);
  return rows;
}
export function History({ rows }: { rows: Summary[] }) {
  const [selected, read] = useState<Summary>();
  const allowed = rows.find(
    (row) => row.id === selected?.id && row.root === selected.root,
  );
  const { data, status } = useReading(
    allowed?.id ?? null,
    "Opening exercise…",
    (signal) =>
      get<RecordState>(
        "/scenarios/" + allowed!.root + "/versions/" + allowed!.id,
        signal,
      ),
  );
  const s = data?.state;
  return (
    <section>
      <h2>Hypothetical exercises</h2>
      {rows.map((row, i) => (
        <button
          key={row.id}
          aria-pressed={row === allowed}
          onClick={() => {
            if (row !== selected) {
              read(row);
            }
          }}
        >
          Exercise {i + 1} · {new Date(row.created).toISOString().slice(0, 10)}
        </button>
      ))}
      {selected &&
        (s ? (
          <article>
            <h3>
              {s.team} vs {s.opponent} · {s.map}
            </h3>
            <p>
              Hypothetical · {s.reference} · Patch {s.patch}
            </p>
            <p>
              {s.score.join(" – ")} · {s.side} · {s.phase} · {s.remaining}{" "}
              seconds remaining
            </p>
          </article>
        ) : (
          status
        ))}
    </section>
  );
}
