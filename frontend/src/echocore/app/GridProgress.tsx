import { Dialog } from "../design-system/controls";
import type { Workspace } from "../services/device";
export function GridProgress({
  value,
  stage = "Checking GRID access",
}: {
  value?: number;
  stage?: string;
}) {
  return (
    <>
      <div
        className="ec-grid-progress"
        role="progressbar"
        aria-label="Loading GRID"
        aria-valuetext={
          value === undefined
            ? undefined
            : stage + " - " + Math.round(value) + "%"
        }
        aria-describedby="grid-stage"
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
      <small id="grid-stage" role="status">
        {stage}
      </small>
    </>
  );
}
export function GridRecovery({
  device: d,
  leave,
}: {
  device: Workspace;
  leave: () => void;
}) {
  if (!d.recovery || d.automatic) return null;
  if (d.paused)
    return (
      <button
        type="button"
        className="grid-resume"
        onClick={() => d.pauseGrid(false)}
      >
        Resume GRID recovery
      </button>
    );
  const blocked = [
    "quota",
    "access",
    "rights",
    "browser",
    "integrity",
  ].includes(d.gridFailure);
  return (
    <Dialog
      title="GRID Data Unavailable"
      descriptionId="grid-loss-description"
      closeLabel=""
      close={() => d.pauseGrid(true)}
    >
      <p id="grid-loss-description">
        Some required match data is no longer available on this device. Reload
        the data to continue your analysis.
      </p>
      {d.loading ? (
        <p role="status">{d.loadingStage}</p>
      ) : (
        d.gridFailure && (
          <p role="alert">
            {blocked
              ? d.gridFailure === "quota"
                ? "Source limit reached. Wait for the current allowance to reset."
                : "Check source availability and permission before retrying."
              : "Reload failed. Check your connection and retry."}
          </p>
        )
      )}
      <div className="grid-actions">
        <button
          data-initial-focus
          type="button"
          className="primary"
          disabled={blocked || d.loading}
          onClick={() => void d.reloadData()}
        >
          Reload GRID Data
        </button>
        <button
          type="button"
          onClick={() => {
            d.abandon();
            leave();
          }}
        >
          Return to Selection
        </button>
      </div>
    </Dialog>
  );
}
