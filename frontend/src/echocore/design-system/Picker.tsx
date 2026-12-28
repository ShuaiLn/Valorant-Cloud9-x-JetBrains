import {
  Fragment,
  Children,
  isValidElement,
  type ReactNode,
  useRef,
  useState,
  useLayoutEffect,
} from "react";
import { Choice } from "./controls";

// Keep transport values in memory. Only labels and local positions enter the listbox.
function text(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      isValidElement<{ children: ReactNode }>(child)
        ? text(child.props.children)
        : String(child),
    )
    .join("")
    .trim();
}
type Option = { value?: string | number; children: ReactNode };
export function Picker({
  children,
  adornment,
  value,
  choose,
  disabled,
  "aria-label": label,
}: {
  children: ReactNode;
  adornment?: (index: number) => ReactNode;
  value: string | number | undefined;
  disabled?: boolean;
  "aria-label"?: string;
  choose: (value: string, position: number) => void;
}) {
  const target = useRef<HTMLSpanElement>(null);
  const [caption, set] = useState("Choose an option");
  useLayoutEffect(() => {
    const parent = target.current?.closest("label");
    if (!parent || label) return;
    const name = Array.from(parent.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent)
      .join(" ")
      .trim();
    if (name) set(name);
  });
  function entries(nodes: ReactNode): { display: string; key: string }[] {
    return Children.toArray(nodes).flatMap((child) => {
      if (!isValidElement<Option>(child)) return [];
      if (child.type === Fragment) return entries(child.props.children);
      const display = text(child.props.children);
      return [{ display, key: String(child.props.value ?? display) }];
    });
  }
  const rows = entries(children);
  if (!rows.length) return null;
  const index = rows.findIndex((x) => x.key === String(value));
  const options = Object.fromEntries(
    rows.map((row, index) => [String(index), row.display]),
  );
  return (
    <span ref={target} className="ec-picker-field">
      <Choice
        label={label ?? caption}
        options={options}
        adornment={adornment ? (key) => adornment(Number(key)) : undefined}
        value={String(Math.max(0, index))}
        disabled={disabled}
        select={(i) => {
          const entry = rows[Number(i)];
          if (entry) choose(entry.key, Number(i));
        }}
      />
    </span>
  );
}
