import { useReading } from "../services/activity";
import { get } from "../../api";
type Source = {
  source: string;
  health: string;
  availability: string;
  mode: string;
  checked?: string;
};
export function Sources() {
  const { data, status } = useReading(
    "sources",
    "Reading integration availability…",
    (signal) => get<Source[]>("/sources/status", signal),
  );
  return (
    <details className="ec-section">
      <summary>Integration availability</summary>
      {status}
      {data?.map((item) => (
        <article key={item.source}>
          <h3>{item.source}</h3>
          <p>
            {item.health} · {item.mode}
          </p>
          <small>
            {item.availability}
            {item.checked && " · Checked " + item.checked.slice(0, 10)}
          </small>
        </article>
      ))}
    </details>
  );
}
