import type { Frame } from "../replay/model";
export function compact(lanes: Frame["lanes"]) {
  return Object.fromEntries(
    Object.entries(lanes).map(([id, lane]) => [
      id,
      Object.fromEntries(
        Object.entries(lane).filter(
          ([name, v]) =>
            [
              "position",
              "alive",
              "currentHealth",
              "possession",
              "side",
            ].includes(name) &&
            v &&
            (name === "side" || v[2] === "Exact"),
        ),
      ),
    ]),
  );
}
