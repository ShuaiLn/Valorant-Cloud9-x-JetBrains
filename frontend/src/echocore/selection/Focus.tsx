import { useLayoutEffect, useRef, useState } from "react";
import { focuses, type Draft } from "./model";

type Key = Draft["focus"];
const keys = Object.keys(focuses) as Key[];

export function Focus({
  value,
  select,
}: {
  value: Key;
  select: (key: Key) => void;
}) {
  const [active, move] = useState<Key>();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = active !== undefined;
  const index = active ? keys.indexOf(active) : -1;

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const bounds = trigger.current!.getBoundingClientRect();
      const above = bounds.top > innerHeight - bounds.bottom;
      const room = above ? bounds.top : innerHeight - bounds.bottom;
      const menu = list.current!;
      menu.style.maxHeight = Math.max(44, room - 12) + "px";
      menu.style.top = above ? "auto" : "calc(100% + 4px)";
      menu.style.bottom = above ? "calc(100% + 4px)" : "auto";
    };
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) move(undefined);
    };
    place();
    list.current!.focus({ preventScroll: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (open)
      list.current!.children[index]?.scrollIntoView({ block: "nearest" });
  }, [index]);
  function close(next?: Key) {
    move(undefined);
    if (next && next !== value) select(next);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <div className="ec-focus">
      <div ref={root}>
        <button
          type="button"
          id="focus"
          ref={trigger}
          data-glass="control"
          className="ec-choice"
          aria-label={"Analysis Focus · " + focuses[value]}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? "ec-focus-options" : undefined}
          onClick={() => move(open ? undefined : value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              move(value);
            }
          }}
        >
          {focuses[value]} <span aria-hidden="true">⌄</span>
        </button>
        {open && (
          <div
            ref={list}
            role="listbox"
            id="ec-focus-options"
            tabIndex={-1}
            aria-label="Analysis Focus"
            aria-activedescendant={"ec-focus-" + active}
            onKeyDown={(e) => {
              if (e.altKey || e.metaKey || e.ctrlKey) return;
              switch (e.key) {
                case "Home":
                  move(keys[0]);
                  break;
                case "End":
                  move(keys.at(-1));
                  break;
                case "ArrowDown":
                  move(keys[(index + 1) % keys.length]);
                  break;
                case "ArrowUp":
                  move(keys[(index + keys.length - 1) % keys.length]);
                  break;
                case "Enter":
                case " ":
                  close(active);
                  break;
                case "Escape":
                  close();
                  break;
                case "Tab":
                  move(undefined);
                  return;
                default:
                  return;
              }
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {keys.map((k) => (
              <div
                key={k}
                id={"ec-focus-" + k}
                role="option"
                aria-selected={k === value}
                data-active={k === active}
                onClick={() => close(k)}
              >
                {focuses[k]} {k === value && <span aria-hidden="true">✓</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
