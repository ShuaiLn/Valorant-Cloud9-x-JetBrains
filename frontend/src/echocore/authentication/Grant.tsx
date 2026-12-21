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
        Private device only. GitHub receives requests for the pinned directory
        and selected files. Tactical references use the public Valorant-API
        catalog and artwork without sending match records. One encrypted series
        is retained for up to 24 hours of use, with a 96 MiB limit. Switching
        series replaces the previous index. Up to ten series of compact
        comparison rows remain in worker memory until close. Five-minute access
        renews while active. Consent lasts only in this tab until you withdraw
        it, sign out or reload.
      </p>
    </>
  );
}
export function DeviceAccess({ d }: { d: Workspace }) {
  const [confirm, ask] = useState(false);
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
            {!d.list && !d.busy && (
              <button onClick={() => d.command("connect")}>
                Retry directory
              </button>
            )}
            <button onClick={d.withdraw}>Withdraw consent</button>
          </>
        ) : (
          <button disabled={!!d.busy} onClick={d.review}>
            {d.eligible ? "Review terms" : "Check access"}
          </button>
        )}
        {d.busy ? (
          <button onClick={d.cancel}>Cancel processing</button>
        ) : (
          <>
            {" "}
            <button onClick={() => ask(true)}>Delete device cache</button>
            {confirm && (
              <Dialog
                title="Delete device cache?"
                closeLabel="Cancel"
                close={() => ask(false)}
              >
                <p>
                  Delete the encrypted GRID cache for this code on this device?
                </p>
                <button
                  disabled={!!d.busy}
                  onClick={() => {
                    ask(false);
                    void d.command("clear");
                  }}
                >
                  Delete
                </button>
              </Dialog>
            )}
          </>
        )}
      </div>
    </section>
  );
}
