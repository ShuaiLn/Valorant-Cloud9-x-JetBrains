import type { ReactNode } from "react";
export function Feedback({
  children,
  error,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p role={error ? "alert" : "status"} className="feedback">
      {children}
    </p>
  );
}
export function Table({
  label,
  columns,
  children,
}: {
  label: string;
  columns: string[];
  children: ReactNode;
}) {
  return (
    <div className="ec-table" role="region" aria-label={label} tabIndex={0}>
      <table>
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            {columns.map((column, i) => (
              <th scope="col" key={i}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Plot({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="ec-plot">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
