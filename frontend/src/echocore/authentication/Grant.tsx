import { useState } from "react";
import { Dialog } from "../design-system/controls";
import { Feedback } from "../design-system/Data";
import type { Workspace } from "../services/device";
export function DeviceTerms() {
  return (
    <>
      <p>
        Participants with an evaluation grant can download the original GRID
        files directly for project evaluation and use the full replay and
        tactical analysis here. Eligible participants may use them for this
        project only. No public sharing, redistribution or commercial use. Stop
        on withdrawal, disqualification, revocation, termination or February 3,
        2027 at 3 PM Pacific, whichever comes first.
      </p>
      <p>
        GRID eSports GmbH and Riot Games, Inc. own event files. Other data ©
        2026 Cloud9 Esports, Inc. All rights reserved.{" "}
        <a
          href="https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/af2355877299e99b27e247951415e6fb5a40fc82/LICENSE.md"
          target="_blank"
          rel="noreferrer"
        >
          Read the GRID Starter license
        </a>
        .
      </p>
      <p>
        No redistribution or training rights transfer to AI services. No
        external reports, Discord material or third-party artwork without
        verified rights. Future processing requires documented provider
        controls, training and retention opt-outs where available and a new
        review of the license, destination and fields.
      </p>
      <p>
        Private device only. GitHub receives requests for the pinned directory
        and selected files. Tactical references use the public Valorant-API
        catalog and artwork without sending match records. One encrypted series
        is retained for up to 24 hours of use, with a 96 MiB limit. Switching
        series replaces the previous index. Up to ten series of compact
        comparison rows remain in worker memory until close. Five-minute access
        renews automatically while permitted. This browser remembers consent for
        the current signed-in session until you withdraw it, clear site data or
        sign out.
      </p>
    </>
  );
}
export function DeviceAccess({ d }: { d: Workspace }) {
  const [confirm, ask] = useState<"clear" | "withdraw">();
  return (
    <section className="device-line" aria-label="GRID access">
      <div>
        <strong>GRID Starter</strong> · {d.state}
        {d.list && (
          <span>
            {" "}
            · {d.list.series.length} historical series on this device
          </span>
        )}
        {d.renewed && <p role="status">Device access renewed.</p>}
        {d.busy && (
          <p role="status">
            {d.busy === "renew"
              ? "Renewing access…"
              : "Reading verified source · " + d.percent + "%"}
          </p>
        )}
        {d.notice && <Feedback>{d.notice}</Feedback>}
      </div>
      <div className="toggle">
        {d.confirmed ? (
          <>
            {d.list && (
              <button disabled={!!d.busy} onClick={() => d.command("renew")}>
                Renew access
              </button>
            )}
            {!d.list && (
              <button disabled={d.loading} onClick={d.reload}>
                Reload GRID
              </button>
            )}
            <button onClick={() => ask("withdraw")}>Withdraw consent</button>
          </>
        ) : (
          <button disabled={!!d.busy || d.loading} onClick={d.review}>
            {d.eligible ? "Review terms" : "Check access"}
          </button>
        )}
        {confirm && (
          <Dialog
            title={
              confirm === "clear" ? "Delete device cache?" : "Withdraw consent?"
            }
            closeLabel="Cancel"
            close={() => ask(undefined)}
          >
            <p>
              End private processing and delete the encrypted GRID cache for
              this code on this device, including other open tabs. Server jobs
              stay intact.
            </p>
            <button
              disabled={confirm === "clear" && !!d.busy}
              onClick={() => {
                ask(undefined);
                if (confirm === "withdraw") d.withdraw();
                else void d.command("clear");
              }}
            >
              {confirm === "clear" ? "Delete" : "Confirm withdrawal"}
            </button>
          </Dialog>
        )}
        {d.busy ? (
          <button onClick={d.cancel}>Cancel processing</button>
        ) : (
          <>
            {" "}
            <button disabled={d.loading} onClick={() => ask("clear")}>
              Delete device cache
            </button>
          </>
        )}
      </div>
    </section>
  );
}
