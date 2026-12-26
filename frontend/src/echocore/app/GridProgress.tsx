export function GridProgress({ value }: { value?: number }) {
  return (
    <div
      className="ec-grid-progress"
      role="progressbar"
      aria-label="Loading GRID"
      aria-valuenow={value == null ? undefined : Math.round(value)}
    >
      <span
        style={
          value == null
            ? undefined
            : { transform: "scaleX(" + value / 100 + ")" }
        }
      />
    </div>
  );
}
