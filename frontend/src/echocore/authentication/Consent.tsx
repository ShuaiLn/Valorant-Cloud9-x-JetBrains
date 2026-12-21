import { Dialog } from "../design-system/controls";
import { DeviceTerms } from "./Grant";
import type { Workspace } from "../services/device";
export function Consent({ device }: { device: Workspace }) {
  if (!device.prompt) return null;
  return (
    <Dialog title="Use GRID on this device?" close={device.decline}>
      <div
        className="terms consent-copy"
        tabIndex={0}
        aria-label="Device terms"
        role="region"
      >
        <p>Optional · You can continue with match summaries at any time.</p>
        <DeviceTerms />
        <p>Withdraw consent or delete local data in Settings → Data Center.</p>
      </div>
      <div className="consent-actions">
        <button className="primary" onClick={device.accept}>
          Accept terms and load directory
        </button>
        <button onClick={device.decline}>Continue with summaries</button>
      </div>
    </Dialog>
  );
}
