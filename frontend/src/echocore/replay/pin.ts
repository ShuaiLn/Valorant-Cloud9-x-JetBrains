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
    const barNode = document.querySelector(".ec-bar");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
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
      const fits = !reduce.matches && height >= 800 && el.clientWidth >= 1080;
      const pin = fits && !held && el.dataset.expanded !== "true";
      el.dataset.fits = String(fits);
      const available = Math.max(310, height - 390);
      el.style.setProperty("--fit", available + "px");
      const offset =
        column && stage ? (column.clientWidth - stage.clientWidth) / 2 : 0;
      el.style.setProperty("--center", offset + "px");
      el.dataset.pin = String(pin);
      const range = height * 0.85;
      const p = Math.min(
        1,
        Math.max(0, (top - el.getBoundingClientRect().top) / range),
      );
      const reveal = (start: number, end: number) =>
        pin
          ? Math.max(
              0,
              Math.min(1, (p - start) / (end - start), (1 - p) / 0.25),
            )
          : 1;
      el.style.setProperty("--top", top + "px");
      el.style.setProperty(
        "--shrink",
        String(pin ? Math.max(0, (p - 0.75) * 0.4) : 0),
      );
      el.style.setProperty("--height", (pinned?.offsetHeight ?? 0) + "px");
      el.dataset.cued = String(pin && p < 0.25);
      el.style.setProperty("--travel", pin ? range + "px" : "0px");
      el.style.setProperty("--side", String(reveal(0, 0.25)));
      el.style.setProperty("--rail", String(reveal(0.25, 0.45)));
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const down = (e: PointerEvent) => {
      const element = (e.target as Element).closest("input,svg,dialog");
      if (element) gesture = { element, id: e.pointerId };
    };
    const release = () => {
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
