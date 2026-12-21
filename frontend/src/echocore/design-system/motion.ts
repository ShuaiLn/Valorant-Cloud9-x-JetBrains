// Keep motion independent of the evidence clock. Read geometry together before writes.
export function reduced() {
  return (
    document.documentElement.dataset.reduce === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
export function rearrange(parent: HTMLElement, change: () => void) {
  const rects = new Map(
    Array.from(parent.children, (node) => [node, node.getBoundingClientRect()]),
  );
  change();
  if (reduced()) return;
  requestAnimationFrame(() => {
    if (reduced() || !parent.isConnected) return;
    const elements = Array.from(parent.children, (node) => ({
      node,
      before: rects.get(node),
      after: node.getBoundingClientRect(),
    }));
    const style = getComputedStyle(parent);
    for (const { node, before, after } of elements) {
      if (!before || before.y === after.y) continue;
      node.animate(
        [
          { transform: "translateY(" + (before.y - after.y) + "px)" },
          { transform: "none" },
        ],
        {
          duration: parseFloat(style.getPropertyValue("--ec-selection-time")),
          easing: style.getPropertyValue("--ec-ease").trim(),
        },
      );
    }
  });
}
