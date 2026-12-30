import {
  useRef,
  useState,
  useCallback,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { bound, home, zoom } from "./projection";
import { Radial, type Detail } from "./Radial";
import { Fullscreen, type usePlane } from "./Atlas";
import { lightDevice, Relief } from "./Relief";
import {
  binding,
  paintEvidence,
  releaseEvidence,
  type Input,
  type Mark,
} from "./render";
import { cameraPlane, type Surface } from "./plane";
import type { State } from "./analysis";
import type { Point } from "../../spatial";
import "./scene.css";

export type Common = {
  reference: ReturnType<typeof usePlane>;
  state: State;
  set: (v: Partial<State>) => void;
};
export function Scene({
  reference,
  state,
  set,
  plane,
  input,
  panel,
  title,
  describe,
  hotspot,
  children,
}: Common & {
  plane: Surface;
  input: Input;
  panel: string;
  title: string;
  describe?: (id: string) => Detail;
  hotspot?: (id: string, anchor: Point) => ReactNode;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [weak, drop] = useState(lightDevice),
    lose = useCallback(() => drop(true), []);
  const [selected, select] = useState<{ input: Input; id: string }>();
  const pinned = useRef(false);
  const resume = useRef(hotspot ? undefined : state.inspect);
  const [generation, restore] = useState(0);
  const [width, resize] = useState(320);
  const drag = useRef<
    { start: Point; last: Point; moved: boolean } | undefined
  >(undefined);
  const { layer } = reference,
    art = plane.atlas ? layer.art : undefined;
  const heat = "samples" in input;
  const size = heat ? 320 : Math.ceil(width);
  const key = binding(
    panel,
    input.mode,
    cameraPlane(plane, home, false, size),
    heat ? input.prepared?.field : undefined,
  );
  const saved = state.cameras[panel];
  const config = saved?.key === key ? saved : { view: home, depth: true, key };
  const { view, depth } = config,
    raised = !!art && !weak && depth;
  const camera = cameraPlane(plane, view, raised, size);
  const update = (next = home, tilt = depth) =>
    set({
      cameras: { ...state.cameras, [panel]: { view: next, key, depth: tilt } },
    });
  const pan = (x: number, y: number) =>
    update(bound({ ...view, x: view.x + x, y: view.y + y }));
  const hit = useRef<ReturnType<typeof paintEvidence> | undefined>(undefined);
  const marks: Mark[] = heat
    ? (input.prepared?.eligible ?? input.samples)
    : input.mode === "Routes"
      ? input.endpoints
      : input.positions;
  const visible = (m: Mark) =>
    camera.at(m.xy)?.every((n) => n >= 0 && n < size);
  const chosen =
    selected?.input === input &&
    marks.find((m) => m.id === selected.id && visible(m));
  const outside = view.z > 1 ? marks.filter((m) => !visible(m)).length : 0;
  const point = chosen && camera.at(chosen.xy);
  useLayoutEffect(() => {
    const node = canvas.current!;
    const observer = new ResizeObserver(() =>
      resize(Math.max(1, node.clientWidth)),
    );
    const lost = (e: Event) => {
      e.preventDefault();
      select(undefined);
      hit.current = undefined;
    };
    const restored = () => restore((g) => g + 1);
    node.addEventListener("contextlost", lost);
    node.addEventListener("contextrestored", restored);
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.removeEventListener("contextlost", lost);
      node.removeEventListener("contextrestored", restored);
    };
  }, []);
  useLayoutEffect(() => {
    const c = canvas.current!.getContext("2d");
    if (!c) return;
    hit.current = paintEvidence(c, camera, input);
    canvas.current!.dataset.visible = String(hit.current.visible);
    return () => {
      hit.current = undefined;
      releaseEvidence(c);
    };
  }, [input, size, view, raised, key, generation]);
  useLayoutEffect(() => {
    pinned.current = false;
    const saved = resume.current;
    if (!layer.pending && saved?.panel === panel) {
      resume.current = undefined;
      if (
        saved.key === key &&
        marks.some((m) => m.id === saved.id && visible(m))
      ) {
        select({ input, id: saved.id });
        return;
      }
    }
    select(undefined);
    if (state.inspect?.panel === panel && !layer.pending)
      set({ inspect: undefined });
  }, [input, key, layer.pending]);
  useLayoutEffect(() => {
    if (hotspot) return;
    if (chosen && state.inspect?.id !== chosen.id)
      set({ inspect: { key, id: chosen.id, panel } });
    else if (!selected && !resume.current && state.inspect?.panel === panel)
      set({ inspect: undefined });
  }, [selected]);
  const closing = useRef<Animation[]>([]);
  function dismiss(focus = false) {
    pinned.current = false;
    if (focus) canvas.current?.focus({ preventScroll: true });
    const overlay = root.current?.querySelector<HTMLElement>(".sp-value");
    if (
      !overlay ||
      document.documentElement.dataset.reduce === "true" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      select(undefined);
      return;
    }
    if (closing.current.length) return;
    const exit = Array.from(
      overlay.querySelectorAll(".sp-branch, line"),
      (node) =>
        node.animate(
          node.tagName === "line"
            ? [{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }]
            : [
                { opacity: 1 },
                {
                  opacity: 0,
                  transform:
                    "translate(-50%,-50%) translate(var(--dx),var(--dy)) scale(.5)",
                },
              ],
          { duration: 120, fill: "forwards", easing: "ease-in" },
        ),
    );
    closing.current = exit;
    exit[0].onfinish = () => {
      if (closing.current === exit) select(undefined);
    };
  }
  useLayoutEffect(
    () => () => {
      closing.current.forEach((a) => a.cancel());
      closing.current = [];
    },
    [selected],
  );
  useLayoutEffect(() => {
    if (selected && !chosen) select(undefined);
  }, [selected, chosen]);
  useLayoutEffect(() => {
    if (!selected) return;
    const outside = (e: PointerEvent) => {
      if (
        !(e.target as Element).closest(".sp-plot,.sp-value,.sp-glass") ||
        !root.current?.contains(e.target as Node)
      ) {
        pinned.current = false;
        select(undefined);
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        dismiss(true);
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape, true);
    };
  }, [selected]);
  function resolve(e: React.PointerEvent<HTMLCanvasElement>) {
    const b = e.currentTarget.getBoundingClientRect(),
      ratio = size / b.width;
    return hit.current?.pick(
      [(e.clientX - b.left) * ratio, (e.clientY - b.top) * ratio],
      12 * ratio,
    )?.[0]?.id;
  }
  function pick(id?: string) {
    if (id && (!chosen || chosen.id !== id)) select({ input, id });
    else if (chosen) dismiss();
  }
  return (
    <div
      ref={root}
      className="spatial-board sp-scene"
      data-mode={input.mode}
      data-field={art ? "art" : "raw"}
      data-projection={plane.metadata.confidence}
    >
      <div className="sp-heading">
        <strong>{title}</strong>
        <span>{plane.metadata.confidence}</span>
      </div>
      <div className="sp-glass ec-line" data-glass="control">
        <button
          aria-label="Zoom out"
          onClick={() => update(zoom(view, 1 / 1.25))}
        >
          −
        </button>
        <button aria-label="Zoom in" onClick={() => update(zoom(view, 1.25))}>
          +
        </button>
        <button onClick={() => update()}>Fit</button>
        <button
          disabled={weak || !art}
          aria-pressed={raised}
          onClick={() => update(view, !raised)}
        >
          {raised ? "2D" : "2.5D"}
        </button>
        <Fullscreen />
      </div>
      <div className="sp-plot">
        {art && (
          <div
            aria-hidden
            style={{
              transform:
                "translate(" +
                view.x / 10 +
                "%," +
                view.y / 10 +
                "%) scale(" +
                view.z +
                ")",
            }}
          >
            <Relief art={art} raised={raised} lose={lose} />
          </div>
        )}
        <canvas
          ref={canvas}
          width={size}
          height={size}
          tabIndex={0}
          role="application"
          aria-label={
            title +
            ". " +
            marks.length +
            " supported samples. Arrow keys inspect, Shift and arrows pan. Plus and minus zoom."
          }
          style={{ opacity: heat ? state.opacity / 100 : 1 }}
          onFocus={() => {
            if (hotspot && !chosen) {
              const first = marks.find(visible);
              if (first) pick(first.id);
            }
          }}
          onBlur={() => {
            if (hotspot && !pinned.current) select(undefined);
          }}
          onPointerLeave={() => {
            if (hotspot && !pinned.current && !drag.current) select(undefined);
          }}
          onPointerDown={(e) => {
            // A synthesized compatibility click must not activate a branch
            // animating across the tapped position.
            if (e.pointerType === "touch") e.preventDefault();
            e.currentTarget.focus({ preventScroll: true });
            const p: Point = [e.clientX, e.clientY];
            drag.current = { start: p, last: p, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => (drag.current = undefined)}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) {
              if (hotspot && !pinned.current && e.pointerType === "mouse") {
                const id = resolve(e);
                if (id !== (chosen && chosen.id))
                  select(id ? { input, id } : undefined);
              }
              return;
            }
            if (Math.hypot(e.clientX - d.start[0], e.clientY - d.start[1]) > 3)
              d.moved = true;
            if (d.moved) {
              pan(
                ((e.clientX - d.last[0]) * 1000) / width,
                ((e.clientY - d.last[1]) * 1000) / width,
              );
              d.last = [e.clientX, e.clientY];
            }
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            drag.current = undefined;
            if (!d || d.moved) return;
            const id = resolve(e);
            if (hotspot) {
              pinned.current =
                !!id && (!pinned.current || (chosen && chosen.id) !== id);
              select(id && pinned.current ? { input, id } : undefined);
            } else pick(id);
          }}
          onKeyDown={(e) => {
            const delta = (
              {
                ArrowLeft: [-1, 0],
                ArrowRight: [1, 0],
                ArrowUp: [0, -1],
                ArrowDown: [0, 1],
              } as Record<string, number[]>
            )[e.key];
            if (
              !delta &&
              !["Home", "End", "+", "-", "Enter", " "].includes(e.key)
            )
              return;
            e.preventDefault();
            e.stopPropagation();
            if (e.key === "+" || e.key === "-")
              return update(zoom(view, e.key === "+" ? 1.25 : 0.8));
            if (delta && e.shiftKey) return pan(60 * delta[0], 60 * delta[1]);
            const list = marks.filter(visible),
              i = chosen ? list.indexOf(chosen) : -1;
            if (!list.length) return;
            const step = delta ? delta[0] + delta[1] : 0;
            const j =
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? list.length - 1
                  : i < 0
                    ? step < 0
                      ? list.length - 1
                      : 0
                    : (i + step + list.length) % list.length;
            if (hotspot) {
              pinned.current = false;
              select({ input, id: list[j].id });
            } else pick(list[j].id);
          }}
        />
        {point && (
          <i
            style={{
              left: (point[0] * 100) / size + "%",
              top: (point[1] * 100) / size + "%",
            }}
          />
        )}
        {chosen &&
          point &&
          hotspot?.(chosen.id, [point[0] / size, point[1] / size])}
        {chosen && point && describe && (
          <Radial
            key={chosen.id}
            anchor={[point[0] / size, point[1] / size]}
            detail={describe(chosen.id)}
            close={() => dismiss(true)}
          />
        )}
      </div>
      {outside > 0 && <small>{outside} offscreen · Fit to see all</small>}
      {children}
      {plane.metadata.donor && (
        <small>Historical reference · {String(plane.metadata.donor)}</small>
      )}
      <small>{layer.pending ? "Loading map…" : plane.metadata.reason}</small>
    </div>
  );
}
