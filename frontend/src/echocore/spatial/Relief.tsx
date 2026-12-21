import { memo, useLayoutEffect, useRef, useState } from "react";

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
    const c = el.getContext("2d");
    if (c && art.width) {
      const n = el.width;
      c.clearRect(0, 0, n, n);
      c.save();
      if (raised) {
        c.shadowColor = "rgba(2,11,24,.55)";
        c.shadowOffsetY = 12;
        c.shadowBlur = 14;
        c.drawImage(art, 0, 7, n, n);
        c.shadowColor = "transparent";
        for (let y = 7; y > 0; y -= 2) c.drawImage(art, 0, y, n, n);
        c.globalCompositeOperation = "source-atop";
        const shade = c.createLinearGradient(0, 0, n, n);
        shade.addColorStop(0, "#516478");
        shade.addColorStop(1, "#122234");
        c.fillStyle = shade;
        c.fillRect(0, 0, n, n);
        c.globalCompositeOperation = "source-over";
        c.shadowColor = "#e1f5ff";
        c.shadowOffsetY = -2;
        c.shadowBlur = 1;
      }
      c.drawImage(art, 0, 0, n, n);
      c.restore();
    }
    return () => el.removeEventListener("contextlost", lost);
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
