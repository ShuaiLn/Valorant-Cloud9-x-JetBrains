import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { terms, missing, type Reading, type Presentation } from "./content";

export function Value({ reading }: { reading: Reading }) {
  if (reading.kind === "value" && Number.isFinite(reading.value))
    return (
      <>
        {reading.value} {reading.unit}
      </>
    );
  const [glyph, name] =
    missing[reading.kind === "value" ? "unknown" : reading.kind];
  return (
    <span role="img" aria-label={name}>
      {glyph}
    </span>
  );
}
export function Cue({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const id = useId(),
    [open, show] = useState(false),
    button = useRef<HTMLButtonElement>(null),
    tip = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      const t = tip.current!,
        r = button.current!.getBoundingClientRect();
      t.style.left =
        Math.max(8, Math.min(r.left, innerWidth - t.offsetWidth - 8)) + "px";
      t.style.top =
        Math.max(
          8,
          r.bottom + t.offsetHeight + 8 > innerHeight
            ? r.top - t.offsetHeight - 4
            : r.bottom + 4,
        ) + "px";
    };
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open]);
  return (
    <span
      className="cue"
      onMouseEnter={() => show(true)}
      onMouseLeave={() => show(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          show(false);
        }
      }}
    >
      <button
        ref={button}
        aria-describedby={open ? id : undefined}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
        onClick={() => show(true)}
      >
        {label}
      </button>
      {open && (
        <span id={id} ref={tip} role="tooltip">
          {children}
        </span>
      )}
    </span>
  );
}
export function Evidence({
  state,
  reason,
  children,
  retry,
}: {
  state: Presentation;
  reason: string;
  children: ReactNode;
  retry?: () => void;
}) {
  const { availability, loading, reliability } = state;
  if (availability === "Unsupported") return null;
  return (
    <section aria-busy={loading === "Loading"}>
      {availability !== "Complete" && <Cue label={availability}>{reason}</Cue>}
      {reliability !== "Observed" && <strong>{reliability} </strong>}
      {loading === "Loading" && <span role="status">{terms.loading}…</span>}
      {loading === "Error" && (
        <p role="alert">
          {reason} {retry && <button onClick={retry}>{terms.retry}</button>}
        </p>
      )}
      {children}
    </section>
  );
}
export function Dialog({
  title,
  closeLabel = terms.close,
  children,
  close,
}: {
  title: string;
  closeLabel?: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!,
      origin = document.activeElement;
    dialog.showModal();
    dialog.querySelector("h2")?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (origin instanceof HTMLElement && origin.isConnected)
        origin.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <h2 tabIndex={-1} id={id}>
        {title}
      </h2>
      {children}
      <button onClick={close}>{closeLabel}</button>
    </dialog>
  );
}
export function Switch<T extends string>({
  label,
  items,
  selected,
  choose,
  name,
}: {
  label: string;
  items: readonly T[];
  selected: T;
  choose: (item: T) => void;
  name: (item: T) => string;
}) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const group = root.current!,
      active = group.querySelector<HTMLElement>("[aria-pressed=true]"),
      bar = group.lastElementChild as HTMLElement;
    if (!active) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const measure = () => {
      bar.style.transform =
        "translateX(" +
        active.offsetLeft +
        "px) scaleX(" +
        active.offsetWidth +
        ")";
    };
    measure();
    const resize = new ResizeObserver(measure);
    Array.from(group.children)
      .slice(0, -1)
      .forEach((item) => resize.observe(item));
    const delta = active.offsetLeft - group.scrollLeft;
    if (delta < 4 || delta + active.offsetWidth > group.clientWidth - 4)
      group.scrollLeft = active.offsetLeft - 8;
    return () => resize.disconnect();
  }, [selected, items]);
  return (
    <div
      role="group"
      aria-label={label}
      className="switch"
      ref={root}
      onKeyDown={(e) => {
        const buttons = Array.from(root.current!.querySelectorAll("button"));
        const n = buttons.indexOf(e.target as HTMLButtonElement);
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          buttons[
            (n + (e.key === "ArrowLeft" ? -1 : 1) + buttons.length) %
              buttons.length
          ].focus();
        }
      }}
    >
      {items.map((item) => (
        <button
          key={item}
          aria-pressed={item === selected}
          onClick={() => choose(item)}
        >
          {name(item)}
        </button>
      ))}
      <i className="indicator" style={{ width: 1 }} aria-hidden="true" />
    </div>
  );
}
