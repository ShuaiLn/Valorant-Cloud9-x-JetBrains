import { useEffect, useState, useRef } from "react";
import { get } from "../../api";
import type { Job } from "../services/updates";
import { Tools } from "./Editor";
import { move } from "./draft";

type Item = { id: string; side: string; trigger: string; cue?: string };
type Preview = {
  html: string;
  accepted: string[];
  digest: string;
  key: string;
  expiresAt: number;
};
type Receipt = { id: string; job: string; expires: string };

export function Review({
  versionId,
  sections,
  jobs,
  changed,
}: {
  versionId: string;
  sections: Item[];
  jobs: Job[];
  changed: () => Promise<void>;
}) {
  const [items, set] = useState(sections);
  const [paper, size] = useState("A4");
  const [preview, show] = useState<Preview>();
  const [receipt, track] = useState<Receipt>();
  const [open, toggle] = useState(false);
  const [busy, wait] = useState(false);
  const [message, tell] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const job = jobs.find((j) => j.id === receipt?.job);
  const sectionIds = items.map((x) => x.id);
  const cues = Object.fromEntries(
    items.filter((x) => x.cue).map((x) => [x.id, x.cue]),
  );
  const body = { versionId, paper, sectionIds, cues };
  function reset() {
    show(undefined);
    track(undefined);
    tell("");
  }
  useEffect(() => {
    if (!preview) return;
    function check() {
      if (preview && Date.now() >= preview.expiresAt * 1000) {
        reset();
        tell("Review expired. Preview again to request a new copy.");
      }
    }
    const timer = setTimeout(
      check,
      Math.max(0, preview.expiresAt * 1000 - Date.now() + 10),
    );
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [preview]);
  async function prepare() {
    wait(true);
    tell("");
    toggle(true);
    try {
      const p = await get<Preview>("/briefings/preview", undefined, body);
      if (
        p.accepted.join() !== sectionIds.join() ||
        p.expiresAt * 1000 <= Date.now()
      )
        throw Error();
      show(p);
    } catch {
      reset();
      tell("Print unavailable. Check permission and reopen the report.");
    } finally {
      wait(false);
    }
  }
  async function print() {
    if (!preview || busy) return;
    wait(true);
    try {
      const fresh = await get<Preview>("/briefings/preview", undefined, body);
      if (fresh.html !== preview.html || preview.expiresAt * 1000 <= Date.now())
        throw Error();
      frame.current?.contentWindow?.print();
    } catch {
      reset();
      tell("Permission or content changed. Review again.");
    } finally {
      wait(false);
    }
  }
  async function confirm() {
    if (!preview || receipt) return;
    const { key, expiresAt, digest } = preview;
    wait(true);
    try {
      const r = await get<Receipt>(
        "/reports/" + versionId + "/exports",
        undefined,
        { ...body, review: { key, expiresAt, digest } },
      );
      track(r);
      void changed();
    } catch (e) {
      if (e instanceof Error && ["503", "429"].includes(e.message))
        tell("PDF unavailable. The approved print view remains available.");
      else {
        reset();
        tell("Permission or content changed. Review again.");
      }
    } finally {
      wait(false);
    }
  }
  const failure = job && ["CANCELLED", "FAILED"].includes(job.state);
  return (
    <>
      <h3>Practice guide</h3>
      <p>
        Only the selected practice sections and approved coach prompts can
        print. Match evidence, private notes and simulations stay on screen.
      </p>
      {!open ? (
        <div className="ec-edit-actions">
          <button ref={action} onClick={prepare}>
            Print Preview
          </button>
          <button onClick={prepare}>Export PDF</button>
        </div>
      ) : (
        <>
          <fieldset disabled={busy || !!receipt}>
            <legend>Review printable content</legend>
            <label>
              Paper{" "}
              <select
                value={paper}
                onChange={(e) => {
                  size(e.target.value);
                  reset();
                }}
              >
                <option>A4</option>
                <option>Letter</option>
              </select>
            </label>
            {items.map((x, i) => (
              <article tabIndex={-1} key={x.id}>
                <b>{x.side}</b> · {x.trigger}
                <p>
                  <label>
                    Coach note · {x.side}{" "}
                    <select
                      value={x.cue ?? ""}
                      onChange={(e) => {
                        reset();
                        set(
                          items.map((y) =>
                            y === x ? { ...x, cue: e.target.value } : y,
                          ),
                        );
                      }}
                    >
                      <option value="">No prompt</option>
                      <option value="response">
                        Rehearse response and fallback
                      </option>
                      <option value="alternative">
                        Check lineup and opponent differences
                      </option>
                      <option value="review">Compare wins and losses</option>
                    </select>
                  </label>
                </p>
                <Tools
                  index={i}
                  count={items.length}
                  change={(to) => {
                    reset();
                    set(
                      to === null
                        ? items.filter((y) => y !== x)
                        : move(items, i, to),
                    );
                    requestAnimationFrame(() =>
                      document
                        .querySelectorAll<HTMLElement>("#print-review article")
                        [to ?? Math.max(0, i - 1)]?.focus(),
                    );
                  }}
                />
              </article>
            ))}
            {sections
              .filter((x) => !sectionIds.includes(x.id))
              .map((x) => (
                <button
                  key={x.id}
                  onClick={() => {
                    reset();
                    set([...items, x]);
                  }}
                >
                  Include {x.side}
                </button>
              ))}
          </fieldset>
          {preview && (
            <>
              <p>
                {items.map((x) => x.side).join(" · ")} — {paper}
              </p>
              <iframe
                ref={frame}
                title="Approved print preview"
                sandbox="allow-same-origin allow-modals"
                srcDoc={preview.html}
              />
            </>
          )}
          <div className="ec-edit-actions">
            {!preview ? (
              <button disabled={busy || !items.length} onClick={prepare}>
                Update preview
              </button>
            ) : (
              <>
                <button disabled={busy} onClick={print}>
                  Print
                </button>
                {!receipt ? (
                  <button disabled={busy} onClick={confirm}>
                    Confirm PDF
                  </button>
                ) : job?.state === "COMPLETED" ? (
                  <a
                    href={"/api/v1/exports/" + receipt.id}
                    download="EchoCore-coach.pdf"
                    onClick={() => {
                      reset();
                      tell("One-use link opened.");
                    }}
                  >
                    Download once
                  </a>
                ) : (
                  <span role="status">
                    {failure ? "PDF unavailable. Use Print." : "Preparing PDF…"}
                  </span>
                )}
              </>
            )}
            <button
              disabled={busy}
              onClick={() => {
                reset();
                toggle(false);
                set(sections);
                requestAnimationFrame(() => action.current?.focus());
              }}
            >
              {receipt ? "Close" : "Cancel review"}
            </button>
          </div>
        </>
      )}
      <p role="status">{busy ? "Checking permissions…" : message}</p>
    </>
  );
}
