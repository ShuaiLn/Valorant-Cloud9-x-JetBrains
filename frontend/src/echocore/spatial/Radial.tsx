import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Point } from "../../spatial";

export type Detail = {
  identity: ReactNode;
  observation: ReactNode;
  statistic: ReactNode;
  replay: () => void;
};
type Size = { w: number; h: number };
type Box = Size & { x: number; y: number };

// Test the segment from the observation to a branch against the other cards.
function crosses([x, y]: Point, end: Box, card: Box) {
  let start = 0,
    stop = 1;
  for (const [d, p, r] of [
    [end.x - x, card.x - x, card.w / 2 + 2],
    [end.y - y, card.y - y, card.h / 2 + 2],
  ]) {
    if (!d) {
      if (Math.abs(p) > r) return false;
      continue;
    }
    const a = (p - r) / d,
      b = (p + r) / d;
    start = Math.max(start, Math.min(a, b));
    stop = Math.min(stop, Math.max(a, b));
  }
  return start <= stop;
}
export function arrange(
  size: number,
  anchor: Point,
  cards: Size[],
  avoid: Box[] = [],
) {
  const [x, y] = anchor;
  const corner =
    Math.max(Math.min(x, size - x), Math.min(y, size - y)) < size * 0.22;
  const radius = corner
    ? Math.min(222, size * 0.51)
    : Math.min(146, size * 0.32);
  const candidates = cards.map(({ w, h }, index) => {
    const options: (Box & { cost: number })[] = [];
    const margin = 5;
    if (w + 2 * margin > size || h + 2 * margin > size) return options;
    for (const factor of [1, 1.38, 0.8, 1.85, 2.6]) {
      for (let j = 0; j < 32; j++) {
        const theta = (j * Math.PI) / 16;
        const cx = Math.max(
          w / 2 + margin,
          Math.min(
            size - w / 2 - margin,
            x + Math.cos(theta) * radius * factor,
          ),
        );
        const cy = Math.max(
          h / 2 + margin,
          Math.min(
            size - h / 2 - margin,
            y + Math.sin(theta) * radius * factor,
          ),
        );
        const dx = cx - x,
          dy = cy - y;
        if (Math.abs(dx) < w / 2 + 18 && Math.abs(dy) < h / 2 + 18) continue;
        if (
          avoid.some(
            (b) =>
              Math.abs(cx - b.x) < (w + b.w) / 2 + 3 &&
              Math.abs(cy - b.y) < (h + b.h) / 2 + 3,
          )
        )
          continue;
        const angle = Math.atan2(dy, dx);
        const preferred = [-Math.PI / 2, Math.PI, 0, Math.PI / 2][index];
        options.push({
          x: cx,
          y: cy,
          w,
          h,
          cost:
            Math.abs(Math.hypot(dx, dy) - radius) -
            18 * Math.cos(angle - preferred),
        });
      }
    }
    return options;
  });
  // Spread rays before compacting. Try the largest branches first when space is tight.
  let fallback: Box[] | undefined;
  for (const order of [
    cards.map((_, i) => i),
    cards.map((_, i) => i).sort((i, j) => cards[j].h - cards[i].h),
    [3, 0, 2, 1],
    [2, 3, 1, 0],
    [0, 3, 1, 2],
    [1, 2, 0, 3],
  ]) {
    const placed: Box[] = [];
    for (const index of order) {
      let best: Box | undefined,
        score = Infinity;
      for (const b of candidates[index]) {
        let cost = b.cost;
        for (const other of placed) {
          if (!other) continue;
          if (
            Math.abs(b.x - other.x) < (b.w + other.w) / 2 + 6 &&
            Math.abs(b.y - other.y) < (b.h + other.h) / 2 + 6
          ) {
            cost = Infinity;
            break;
          }
          if (crosses(anchor, b, other) || crosses(anchor, other, b))
            cost += 500;
          const angle =
            Math.atan2(b.y - y, b.x - x) - Math.atan2(other.y - y, other.x - x);
          cost += 14 / (1.05 - Math.cos(angle));
        }
        if (cost < score) {
          best = b;
          score = cost;
        }
      }
      if (!best) break;
      placed[index] = best;
    }
    if (placed.filter(Boolean).length !== cards.length) continue;
    if (
      !placed.some((b) => placed.some((o) => b !== o && crosses(anchor, b, o)))
    )
      return placed;
    fallback ??= placed;
  }
  return fallback;
}

export function Radial({
  anchor,
  detail,
  close,
}: {
  anchor: Point;
  detail: Detail;
  close: () => void;
}) {
  return (
    <RadialExpansion
      anchor={anchor}
      label="Selected observation"
      branches={[
        detail.identity,
        detail.observation,
        detail.statistic,
        <>
          <button onClick={detail.replay}>View Replay</button>
          <button onClick={close} aria-label="Close">
            <X size={16} aria-hidden />
          </button>
        </>,
      ]}
      actions
    />
  );
}

export function RadialExpansion({
  anchor,
  label,
  branches,
  actions = false,
}: {
  anchor: Point;
  label: string;
  branches: [ReactNode, ReactNode, ReactNode, ReactNode];
  actions?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const pressed = useRef(false);
  const [fx, fy] = anchor;
  useLayoutEffect(() => {
    const el = root.current!;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".sp-branch"));
    const lines = el.querySelectorAll("line");
    function layout() {
      const width = el.clientWidth;
      if (!width) return;
      const origin: Point = [fx * width, fy * width];
      const measure = () =>
        cards.map((c) => ({ w: c.offsetWidth, h: c.offsetHeight }));
      el.removeAttribute("data-compact");
      let points: Box[] | undefined;
      if (!actions) {
        const rect = el.getBoundingClientRect(),
          scale = width / rect.width;
        const obstacles = Array.from(
          el.parentElement!.querySelectorAll<HTMLElement>("[data-marker]"),
          (node) => {
            const r = node.getBoundingClientRect();
            return {
              x: (r.x + r.width / 2 - rect.x) * scale,
              y: (r.y + r.height / 2 - rect.y) * scale,
              w: 20,
              h: 20,
            };
          },
        );
        if (width >= 340) {
          delete el.dataset.dock;
          points = arrange(width, origin, measure(), obstacles);
        }
        if (!points) {
          el.dataset.dock = "true";
          const sizes = measure();
          // Reserve the middle lane for the vertical axis and both side labels.
          const inset =
            parseFloat(getComputedStyle(el).getPropertyValue("--dock-inset")) ||
            2;
          const top =
            parseFloat(getComputedStyle(el).getPropertyValue("--dock-top")) ||
            2;
          const dock = sizes.map(({ w, h }, i) => ({
            w,
            h,
            x: i % 2 ? width - w / 2 - inset : w / 2 + inset,
            y: i < 2 ? h / 2 + top : width - h / 2 - top,
          }));
          const coversAnchor = dock.some(
            (b) =>
              Math.abs(b.x - origin[0]) < b.w / 2 + 10 &&
              Math.abs(b.y - origin[1]) < b.h / 2 + 10,
          );
          points = coversAnchor
            ? (arrange(width, origin, sizes) ?? dock)
            : dock;
        }
      } else points = arrange(width, origin, measure());
      if (!points) {
        el.dataset.compact = "true";
        points = arrange(width, origin, measure());
      }
      if (!points) {
        // In the smallest viewports each quadrant has a bounded scrollable interior.
        const w = width * 0.39,
          h = width * 0.24;
        const left = origin[0] < width / 2,
          top = origin[1] < width / 2;
        points = [
          [0.225, 0.15],
          [0.775, 0.15],
          [0.225, 0.85],
          [0.775, 0.85],
        ].map(([x, y]) => ({ x: x * width, y: y * width, w, h }));
        const near = (top ? 0 : 2) + (left ? 0 : 1);
        points[near] = {
          x: width * (left ? 0.775 : 0.225),
          y: width * 0.5,
          w,
          h,
        };
      }
      points.forEach(({ x, y }, i) => {
        const c = cards[i];
        c.style.left = x + "px";
        c.style.top = y + "px";
        c.style.setProperty("--dx", origin[0] - x + "px");
        c.style.setProperty("--dy", origin[1] - y + "px");
        lines[i].setAttribute("x1", String(origin[0]));
        lines[i].setAttribute("y1", String(origin[1]));
        lines[i].setAttribute("x2", String(x));
        lines[i].setAttribute("y2", String(y));
      });
    }
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(el);
    cards.forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [fx, fy, actions]);
  return (
    <section
      className="sp-value"
      aria-label={label}
      aria-live="polite"
      onClickCapture={(e) => {
        // Mobile browsers can retarget the initiating tap to the new overlay.
        // Only accept pointer clicks that began on this overlay or keyboard activation.
        if (e.detail !== 0 && !pressed.current) {
          e.preventDefault();
          e.stopPropagation();
        }
        pressed.current = false;
      }}
      onPointerDownCapture={() => {
        pressed.current = true;
      }}
      onPointerCancel={() => {
        pressed.current = false;
      }}
      ref={root}
    >
      <svg aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} pathLength="1" />
        ))}
      </svg>
      {branches.map((content, i) => (
        <div
          key={i}
          className={actions && i === 3 ? "sp-branch sp-actions" : "sp-branch"}
        >
          {content}
        </div>
      ))}
    </section>
  );
}
