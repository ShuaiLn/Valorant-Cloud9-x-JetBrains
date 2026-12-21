import { useLayoutEffect, type RefObject } from "react";
export function usePin(
  ref: RefObject<HTMLDivElement | null>,
  ready: boolean,
  held: boolean,
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;
    let raf = 0,
      gesture: { element: Element; id: number } | undefined;
    const stage = el.querySelector<HTMLElement>(".ec-plane");
    const column = el.querySelector<HTMLElement>(".ec-columns");
    const pinned = el.querySelector<HTMLElement>(".ec-pinned");
    const barNode = document.querySelector(".ec-score");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let lastY = scrollY;
    function measure() {
      raf = 0;
      if (
        !el ||
        gesture ||
        document.fullscreenElement ||
        document.querySelector("dialog[open]")
      )
        return;
      const bar = barNode?.getBoundingClientRect().bottom ?? 0;
      const top = Math.max(0, bar) + 8;
      const height = innerHeight - top;
      const timeline = el.querySelector<HTMLElement>(".ec-timeline");
      const overhead = (pinned?.offsetHeight ?? 0) - (stage?.offsetHeight ?? 0);
      const available = Math.floor(height - overhead - 12);
      const fits =
        !!stage &&
        !!column &&
        !!timeline &&
        !reduce.matches &&
        available >= 320 &&
        el.clientWidth >= 1040;
      const pin = fits && !held && el.dataset.expanded !== "true";
      el.dataset.fits = String(fits);
      el.dataset.pin = String(pin);
      el.style.setProperty("--fit", Math.max(320, available) + "px");
      const panel = column?.querySelector<HTMLElement>(
        ":scope > .ec-inspector, :scope > .ec-lanes",
      );
      el.style.setProperty(
        "--extra",
        panel && fits
          ? panel.offsetWidth +
              parseFloat(getComputedStyle(column!).columnGap) +
              "px"
          : "0px",
      );
      const range = Math.round(
        Math.min(height, (pinned?.offsetHeight ?? height) * 0.85),
      );
      // Sticky belongs to the map section alone. Let the final quarter of travel
      // move both rows through normal flow without a second axis or a fade.
      const p = Math.max(
        0,
        Math.min(
          1,
          (top - el.getBoundingClientRect().top) / Math.max(1, range),
        ),
      );
      const reveal = (start: number, end: number) =>
        pin ? Math.max(0, Math.min(1, (p - start) / (end - start))) : 1;
      const bottom = innerHeight - (pinned?.offsetHeight ?? 0) - 8;
      if (scrollY !== lastY)
        el.dataset.direction = scrollY < lastY ? "up" : "down";
      lastY = scrollY;
      el.style.setProperty("--top", Math.max(top, bottom) + "px");
      el.style.setProperty("--height", (pinned?.offsetHeight ?? 0) + "px");
      el.dataset.cued = String(pin && p < 0.25);
      el.style.setProperty(
        "--travel",
        pin ? Math.round(range * 0.75) + "px" : "0px",
      );
      el.style.setProperty("--side", String(reveal(0, 0.25)));
      el.style.setProperty("--rail", String(reveal(0.25, 0.45)));
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const down = (e: PointerEvent) => {
      const element = (e.target as Element).closest(
        "input,svg,dialog,canvas,button,.ec-rail",
      );
      if (element && !gesture) gesture = { element, id: e.pointerId };
    };
    const release = (event?: Event) => {
      if (
        event instanceof PointerEvent &&
        gesture &&
        gesture.id !== event.pointerId
      )
        return;
      if (gesture?.element.hasPointerCapture(gesture.id))
        gesture.element.releasePointerCapture(gesture.id);
      gesture = undefined;
      schedule();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") release();
    };
    const watch = new ResizeObserver(schedule);
    watch.observe(el);
    if (pinned) watch.observe(pinned);
    if (barNode) watch.observe(barNode);
    const overlays = new MutationObserver(schedule);
    overlays.observe(document.body, {
      childList: true,
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
    });
    el.addEventListener("lostpointercapture", release);
    document.addEventListener("fullscreenchange", release);
    el.addEventListener("pointerdown", down);
    el.addEventListener("focusin", schedule);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    window.addEventListener("keydown", escape);
    window.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    measure();
    return () => {
      watch.disconnect();
      overlays.disconnect();
      el.removeEventListener("lostpointercapture", release);
      document.removeEventListener("fullscreenchange", release);
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("focusin", schedule);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, [ready, held, ref]);
}
