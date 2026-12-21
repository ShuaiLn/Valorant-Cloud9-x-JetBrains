import { type ReactNode, type Ref } from "react";

// A single scroll owner per mode keeps the map and its time axis in document flow.
export function Inspector({
  children,
  label,
  branch,
  index,
  tools,
}: {
  children: ReactNode;
  label: string;
  branch?: Ref<HTMLElement>;
  index?: number;
  tools?: ReactNode;
}) {
  return (
    <aside
      className={"ec-lanes ec-inspector" + (index == null ? " ec-cell" : "")}
      aria-label={label}
      ref={branch}
      tabIndex={-1}
      data-index={index}
    >
      {tools && (
        <div className="ec-inspector-controls" data-glass="control">
          {tools}
        </div>
      )}
      {children}
    </aside>
  );
}
