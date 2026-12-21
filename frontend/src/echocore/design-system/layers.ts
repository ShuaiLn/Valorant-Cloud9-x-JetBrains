// Native modal top layers block click-through. Keep React portal ancestry out
// of the dismissal decision, including while a nested dialog is unmounting.
const stack: HTMLElement[] = [];

export function registerLayer(node: HTMLElement, dismiss: () => void) {
  stack.push(node);
  // Stop sampling a changing backdrop when the browser cannot composite
  // the active layer smoothly. Never touch application or playback state.
  let frame = 0;
  if (
    !matchMedia("(prefers-reduced-transparency: reduce)").matches &&
    !matchMedia("(forced-colors: active)").matches
  ) {
    let previous = 0,
      samples = 0,
      slow = 0,
      remaining = 48;
    const observe = (now: number) => {
      if (!remaining-- || document.hidden) return;
      if (previous && !document.hidden && stack.at(-1) === node) {
        if (now - previous > 33) slow++;
        if (++samples === 12) {
          if (slow >= 4) {
            if (node.dataset.frost === "light") {
              node.dataset.frost = "opaque";
              return;
            }
            node.dataset.frost = "light";
          }
          samples = slow = 0;
        }
      }
      previous = now;
      frame = requestAnimationFrame(observe);
    };
    frame = requestAnimationFrame(observe);
  }
  const top = () => stack.at(-1) === node;
  const outside = (e: PointerEvent) => {
    const box = node.getBoundingClientRect();
    return (
      e.composedPath()[0] === node &&
      (e.clientX < box.left ||
        e.clientX >= box.right ||
        e.clientY < box.top ||
        e.clientY >= box.bottom)
    );
  };
  let start: PointerEvent | undefined;
  let completed = false;
  const clear = () => {
    start = undefined;
    completed = false;
  };
  const down = (e: PointerEvent) => {
    clear();
    start =
      top() && e.isPrimary && e.button === 0 && outside(e) ? e : undefined;
  };
  const move = (e: PointerEvent) => {
    if (
      start &&
      (start.pointerId !== e.pointerId ||
        Math.hypot(start.clientX - e.clientX, start.clientY - e.clientY) > 6)
    )
      clear();
  };
  const up = (e: PointerEvent) => {
    move(e);
    completed = !!start && top() && outside(e);
    start = undefined;
  };
  const click = (e: MouseEvent) => {
    const done =
      completed && e.detail > 0 && top() && e.composedPath()[0] === node;
    clear();
    if (done) {
      e.preventDefault();
      e.stopPropagation();
      dismiss();
    }
  };
  const abort = new AbortController();
  const options = { capture: true, signal: abort.signal };
  document.addEventListener("pointerdown", down, options);
  document.addEventListener("pointermove", move, options);
  document.addEventListener("pointerup", up, options);
  document.addEventListener("click", click, options);
  document.addEventListener("pointercancel", clear, options);
  document.addEventListener("scroll", clear, options);
  window.addEventListener("blur", clear, options);
  return () => {
    cancelAnimationFrame(frame);
    delete node.dataset.frost;
    abort.abort();
    stack.splice(stack.lastIndexOf(node), 1);
  };
}
