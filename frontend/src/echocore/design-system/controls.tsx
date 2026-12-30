import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { terms, type Reading, type Presentation } from "./content";
import { registerLayer } from "./layers";

export function Value({ reading }: { reading: Reading }) {
  if (reading.kind === "value" && Number.isFinite(reading.value))
    return (
      <>
        {reading.value} {reading.unit}
      </>
    );
  return null;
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
          e.preventDefault();
          e.stopPropagation();
          show(false);
        }
      }}
    >
      <button
        ref={button}
        type="button"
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
  descriptionId,
  children,
  close,
}: {
  title: string;
  closeLabel?: string;
  descriptionId?: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    onDismiss = useRef(close),
    id = useId();
  useLayoutEffect(() => {
    onDismiss.current = close;
  }, [close]);
  useLayoutEffect(() => {
    const dialog = ref.current!,
      origin = document.activeElement;
    dialog.showModal();
    const release = registerLayer(dialog, () => onDismiss.current());
    const first =
      dialog.querySelector<HTMLElement>(
        "[data-initial-focus]:not(:disabled)",
      ) ?? dialog.querySelector("h2");
    first?.focus({ preventScroll: true });
    return () => {
      release();
      dialog.close();
      if (origin instanceof HTMLElement && origin.isConnected)
        origin.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      aria-describedby={descriptionId}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
    >
      <h2 tabIndex={-1} id={id}>
        {title}
      </h2>
      {children}
      {closeLabel && (
        <button type="button" onClick={close}>
          {closeLabel}
        </button>
      )}
    </dialog>
  );
}
export function Choice<T extends string>({
  adornment,
  label,
  options,
  value,
  select,
  id,
  disabled,
}: {
  disabled?: boolean;
  label: string;
  options: Record<T, string>;
  value: T;
  select: (key: T) => void;
  adornment?: (key: T) => ReactNode;
  id?: string;
}) {
  const [open, show] = useState(false);
  const keys = Object.keys(options) as T[];
  const search = useRef({ at: 0, text: "" });
  const [active, move] = useState(value);
  const list = useRef<HTMLDivElement>(null);
  const prefix = useId();
  const index = Math.max(0, keys.indexOf(active));
  useLayoutEffect(() => {
    if (open)
      list.current?.children[index]?.scrollIntoView({ block: "nearest" });
  }, [index, open]);
  function choose(key: T) {
    show(false);
    select(key);
  }
  if (!keys.length) return null;
  return (
    <>
      <button
        id={id}
        type="button"
        data-glass="control"
        className="ec-choice"
        disabled={disabled}
        aria-label={label + " · " + options[value]}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={(event) => {
          // WebKit can leave focus on the previous field after a tap.
          // Give the dialog its actual invoker for Escape and selection.
          event.currentTarget.focus({ preventScroll: true });
          search.current = { at: 0, text: "" };
          move(value);
          show(true);
        }}
      >
        {options[value]} <span aria-hidden="true">⌄</span>
      </button>
      {open && (
        <Dialog title={label} close={() => show(false)}>
          <div
            role="listbox"
            ref={list}
            data-initial-focus=""
            tabIndex={0}
            aria-label={label}
            aria-activedescendant={prefix + index}
            onKeyDown={(event) => {
              const { key } = event;
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              if (key === "Home") move(keys[0]);
              else if (key === "End") move(keys.at(-1)!);
              else if (key === "ArrowDown")
                move(keys[(index + 1) % keys.length]);
              else if (key === "ArrowUp")
                move(keys[(index + keys.length - 1) % keys.length]);
              else if (key === "Enter" || key === " ") choose(keys[index]);
              else if (key.length === 1) {
                const now = performance.now();
                const text =
                  (now - search.current.at < 600 ? search.current.text : "") +
                  key.toLowerCase();
                search.current = { at: now, text };
                const match = keys.find((k) =>
                  options[k].toLowerCase().startsWith(text),
                );
                if (match) move(match);
              } else return;
              event.preventDefault();
            }}
          >
            {keys.map((key, n) => (
              <div
                role="option"
                id={prefix + n}
                key={key}
                aria-selected={value === key}
                data-active={index === n}
                onClick={(event) => {
                  // A surrounding label would forward this click to the trigger.
                  event.preventDefault();
                  choose(key);
                }}
              >
                {adornment?.(key)}
                {options[key]}{" "}
                {value === key && <span aria-hidden="true">✓</span>}
              </div>
            ))}
          </div>
        </Dialog>
      )}
    </>
  );
}
export function Switch<T extends string>({
  tabs = false,
  label,
  items,
  selected,
  choose,
  name,
}: {
  label: string;
  tabs?: boolean;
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
      if (tabs) {
        bar.style.width = active.offsetWidth + "px";
        bar.style.transform = "translateX(" + active.offsetLeft + "px)";
        if (
          active.offsetLeft < group.scrollLeft ||
          active.offsetLeft + active.offsetWidth >
            group.scrollLeft + group.clientWidth
        )
          group.scrollLeft = Math.max(0, active.offsetLeft - 8);
        return;
      }
      bar.style.transform =
        "translateX(" +
        active.offsetLeft +
        "px) scaleX(" +
        active.offsetWidth +
        ")";
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(group);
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
      role={tabs ? "tablist" : "group"}
      aria-label={label}
      className="switch"
      ref={root}
      onKeyDown={(e) => {
        const buttons = Array.from(root.current!.querySelectorAll("button"));
        const n = buttons.indexOf(e.target as HTMLButtonElement);
        if (e.key === "Home" || e.key === "End") {
          e.preventDefault();
          buttons.at(e.key === "Home" ? 0 : -1)?.focus();
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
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
          role={tabs ? "tab" : undefined}
          aria-selected={tabs ? item === selected : undefined}
          tabIndex={tabs && item !== selected ? -1 : 0}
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
