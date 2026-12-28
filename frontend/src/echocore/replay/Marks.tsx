import { createContext, useContext } from "react";
import type { Selection } from "../selection/state";
import { Mark, logo } from "../selection/Assets";
import { sourceId } from "../../device-scope";
import { inventory } from "../selection/inventory";
import type { Point } from "../../spatial";
import { placeLabels } from "../../spatial";

export const History = createContext<Selection | undefined>(undefined);
export const Match = createContext<
  { sid: string; map: string; device: boolean } | undefined
>(undefined);

export function TeamMark({ id, name }: { id: string; name: string }) {
  const selection = useContext(History),
    match = useContext(Match);
  const fallback = { name, id, source: "" };
  function historical() {
    if (!selection || !match || !id) return;
    if (match.device) {
      const { list, options } = selection.device;
      const series = list?.series.find((r) => r.id === match.sid);
      const date = series && new Date(series.date);
      const team = options.find((t) => t.id === "device:" + sourceId(id));
      if (team && date && Number.isFinite(+date))
        return logo(team, date.toISOString().slice(0, 10));
    } else if (selection.scope) {
      const rows = Object.keys(selection.scope.teams)
        .flatMap((key) => inventory(selection.scope!, key))
        .filter(
          (r) =>
            r.id === match.sid &&
            !r.conflict &&
            r.maps.some((m) => m.id === match.map),
        );
      const first = rows[0];
      if (
        !first?.date ||
        !rows.every((r) => r.date === first.date && r.source === first.source)
      )
        return;
      const team = selection.catalog?.teams.find(
        (t) => t.id === id && t.source === first.source,
      );
      if (team) return logo(team, first.date.slice(0, 10));
    }
  }
  return <Mark name={name} item={historical() ?? logo(fallback)} />;
}

const inks = [
  "#009ace",
  "#2879ec",
  "#00ad97",
  "#4bb7fc",
  "#4861dd",
  "#9e62eb",
  "#d459af",
  "#796ff5",
  "#c486fa",
  "#9c4bbb",
];
export function ink(index: number) {
  return inks[index % inks.length] ?? "currentColor";
}

export function badgeLayout(points: Point[], size: number, names: boolean) {
  const ratio = 600 / Math.max(1, size);
  const layout = (width: number) => {
    const height = 40;
    const labels = placeLabels(
      points,
      (width + 6) * ratio,
      (height + 6) * ratio,
    );
    const conflict = labels.some(
      ([x, y], i) =>
        x < (width * ratio) / 2 ||
        x > 600 - (width * ratio) / 2 ||
        y < (height * ratio) / 2 ||
        y > 600 - (height * ratio) / 2 ||
        labels
          .slice(0, i)
          .some(
            ([u, v]) =>
              Math.abs(x - u) < width * ratio &&
              Math.abs(y - v) < height * ratio,
          ) ||
        points.some(
          ([u, v]) =>
            Math.abs(x - u) < (width * ratio) / 2 + 4 &&
            Math.abs(y - v) < (height * ratio) / 2 + 4,
        ),
    );
    return { width, height, labels, conflict, ratio };
  };
  const named = names && layout(138);
  return named && !named.conflict ? named : layout(40);
}

export function fan(
  [cx, cy]: Point,
  labels: Point[],
  points: Point[],
  scale: number,
  width: number,
  values: string[],
) {
  const tags: { x: number; y: number; label: string }[] = [];
  for (const label of values) {
    if (!label || Array.from(label).length > 12) continue;
    search: for (const distance of [82, 113, 152, 196]) {
      for (const step of [0, -1, 1, 2, -2, 3, -3, 4]) {
        const angle = (Math.PI * step) / 4;
        const x = cx + scale * distance * Math.cos(angle),
          y = cy + scale * distance * Math.sin(angle);
        if (
          x < 51 * scale ||
          x > 600 - 51 * scale ||
          y < 14 * scale ||
          y > 600 - 14 * scale ||
          labels.some(
            ([a, b]) =>
              Math.abs(x - a) < (55 + width / 2) * scale &&
              Math.abs(y - b) < 38 * scale,
          ) ||
          points.some(
            ([a, b]) =>
              Math.abs(x - a) < 55 * scale && Math.abs(y - b) < 18 * scale,
          ) ||
          tags.some(
            (t) =>
              Math.abs(t.x - x) < 103 * scale && Math.abs(t.y - y) < 28 * scale,
          )
        )
          continue;
        tags.push({ x, y, label });
        break search;
      }
    }
  }
  return tags;
}
