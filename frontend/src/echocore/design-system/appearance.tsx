import { Choice } from "./controls";
import { useEffect, useState } from "react";
import { terms } from "./content";

const modes = ["dark", "light", "system"] as const;
type Mode = (typeof modes)[number];
const valid = (value: unknown): value is Mode =>
  modes.some((mode) => mode === value);
export function resolve(mode: Mode, light = false) {
  return mode === "system" ? (light ? "light" : "dark") : mode;
}
function current() {
  const value = document.documentElement.dataset.mode;
  return valid(value) ? value : "dark";
}
export function usePalette() {
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: light)");
    const sync = () => {
      const next = current();

      const root = document.documentElement;
      const palette = resolve(next, media?.matches);
      if (root.dataset.theme !== palette) root.dataset.theme = palette;
    };
    sync();
    function restore(event: StorageEvent) {
      if (event.key !== "appearance" && event.key !== null) return;
      document.documentElement.dataset.mode = valid(event.newValue)
        ? event.newValue
        : "dark";
      window.dispatchEvent(new Event("appearance-changed"));
    }
    window.addEventListener("storage", restore);
    media?.addEventListener?.("change", sync);
    window.addEventListener("appearance-changed", sync);
    return () => {
      window.removeEventListener("storage", restore);
      media?.removeEventListener?.("change", sync);
      window.removeEventListener("appearance-changed", sync);
    };
  }, []);
}
export function Appearance() {
  const [mode, setMode] = useState(current);
  useEffect(() => {
    const sync = () => setMode(current());
    window.addEventListener("appearance-changed", sync);
    return () => window.removeEventListener("appearance-changed", sync);
  }, []);
  return (
    <div className="appearance">
      {terms.appearance}
      <Choice<Mode>
        label={terms.appearance}
        options={{ dark: "Dark", light: "Light", system: "System" }}
        value={mode}
        select={(choice) => {
          if (!valid(choice)) return;
          document.documentElement.dataset.mode = choice;
          window.dispatchEvent(new Event("appearance-changed"));
          try {
            localStorage.setItem("appearance", choice);
          } catch {
            /* Retain the in-memory choice. */
          }
        }}
      />
    </div>
  );
}
export function Brand({ size = 32 }: { size?: 32 | 48 | 64 }) {
  const path = (width: number) => "/brand/echocore-" + width + ".png";
  return (
    <span className="ec-mark">
      <img
        width={size}
        height={size}
        alt=""
        src={path(size)}
        srcSet={path(size * 2) + " 2x"}
      />
      {terms.product}
    </span>
  );
}
// ECharts, Canvas and WebGL consumers paint from this invalidation, never from a new data load.
export function watchPalette(draw: () => void) {
  const observer = new MutationObserver(draw);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}
