import type { ReactNode } from "react";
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
    <div role="region" tabIndex={0} aria-label={label} className="scroll">
      <table>
        <thead>
          <tr>
            {columns.map((x) => (
              <th scope="col" key={x}>
                {x}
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
    <section className="panel chart" aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
