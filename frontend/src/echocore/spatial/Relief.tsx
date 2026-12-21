import { memo, useLayoutEffect, useRef, useState } from "react";
import { depth, home, matrix } from "./projection";

const surfaces = new WeakMap<ImageBitmap, HTMLCanvasElement>();
function surface(art: ImageBitmap) {
  const cached = surfaces.get(art);
  if (cached) return cached;
  const top = document.createElement("canvas");
  const plate = document.createElement("canvas");
  top.width = top.height = plate.width = plate.height = 1000;
  const ground = top.getContext("2d"),
    c = plate.getContext("2d");
  if (!ground || !c) return;
  ground.setTransform(...matrix(home, true));
  ground.drawImage(art, 0, 0, 1000, 1000);
  c.shadowColor = "rgba(0,9,24,.5)";
  c.shadowBlur = 18;
  c.drawImage(top, 0, depth + 3);
  c.shadowColor = "transparent";
  for (let offset = depth; offset > 0; offset -= 2) c.drawImage(top, 0, offset);
  c.globalCompositeOperation = "source-atop";
  const shade = c.createLinearGradient(0, 100, 820, 970);
  shade.addColorStop(0, "#71879f");
  shade.addColorStop(0.46, "#384f67");
  shade.addColorStop(1, "#132335");
  c.fillStyle = shade;
  c.fillRect(0, 0, 1000, 1000);
  c.globalCompositeOperation = "source-over";
  c.shadowColor = "#def6ff";
  c.shadowOffsetY = -2;
  c.shadowBlur = 1;
  c.drawImage(top, 0, 0);
  c.shadowColor = "transparent";
  ground.resetTransform();
  ground.globalCompositeOperation = "source-in";
  const light = ground.createLinearGradient(150, 0, 850, 1000);
  light.addColorStop(0, "rgba(200,238,255,.22)");
  light.addColorStop(1, "rgba(19,42,72,.12)");
  ground.fillStyle = light;
  ground.fillRect(0, 0, 1000, 1000);
  c.drawImage(top, 0, 0);
  surfaces.set(art, plate);
  return plate;
}

export const lightDevice = () =>
  navigator.hardwareConcurrency <= 2 ||
  ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 2;

// The approved PNG alpha is a stencil for light and side faces only.
// Do not read pixels, alter the data plane or derive a walkable mask.
export const Relief = memo(function Relief({
  art,
  raised,
  lose,
}: {
  art: ImageBitmap;
  raised: boolean;
  lose: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [reset, recover] = useState(0);
  useLayoutEffect(() => {
    const el = canvas.current!;
    const lost = (e: Event) => {
      e.preventDefault();
      lose();
      recover((x) => x + 1);
    };
    el.addEventListener("contextlost", lost);
    const restore = () => recover((x) => x + 1);
    el.addEventListener("contextrestored", restore);
    const c = el.getContext("2d");
    if (c && art.width) {
      const n = el.width;
      c.clearRect(0, 0, n, n);
      const bitmap = raised ? surface(art) : art;
      if (bitmap) c.drawImage(bitmap, 0, 0, n, n);
      else lose();
    }
    return () => {
      el.removeEventListener("contextlost", lost);
      el.removeEventListener("contextrestored", restore);
    };
  }, [art, raised, reset, lose]);
  return (
    <canvas
      key={reset}
      aria-hidden="true"
      className="ec-relief"
      data-depth={raised ? "2.5D" : "2D"}
      ref={canvas}
      width="1024"
      height="1024"
    />
  );
});
