import type { Jump as Preview } from "../findings/List";
import { fragment } from "./routes";
import { Dialog } from "../design-system/controls";
import { routeRequest, type Reader } from "../services/transport";
import type { Position } from "../state/replay";
import { createPortal } from "react-dom";
import { useLayoutEffect, useRef, useState } from "react";
import type { Link } from "../replay/identity";
import type { Assignment, Game } from "../../device-scope";
import { useAction } from "../services/activity";
import { resolveFragment, destinations } from "./routes";

export function includesMoment(
  samples: Assignment[],
  games: Game[] | undefined,
  link: Link,
) {
  return (
    samples.some(
      (a) => !a.pending && a.sid === link.sid && a.mapId === link.mapId,
    ) &&
    !!games?.some(
      (m) => m.mapId === link.mapId && m.rounds.includes(link.round),
    ) &&
    (link.index == null ||
      (Number.isSafeInteger(link.index) && link.index >= 0))
  );
}
export type ServerMoment = {
  check: (signal: AbortSignal, target?: Link) => Promise<Link>;
  apply: (link: Link) => void;
  restore: () => void;
  map: string;
};
type Frame = {
  resume?: () => void;
  fromDetail?: boolean;
  server?: ServerMoment;
  vertical: number[];
  route: string;
  target: Partial<Link>;
  top: number;
  origin: string;
  slot: number;
  reference?: Link;
  position?: Position;
  scroll: number[];
};
const replay = "match/match-replay";
export function useEvidence(
  route: string,
  scope: string,
  client: Reader | null,
  samples: Assignment[],
  reports: Map<string, Game[]>,
  target: Partial<Link>,
  pick: (link: Partial<Link>) => void,
  reference: Link | undefined,
  pause: (link: Link | undefined) => void,
  activeMatch?: string,
) {
  const memory = useRef<{ position?: Position }>({});
  const [preview, inspect] = useState<{
    finding?: Preview;
    frame: Frame;
    link: Link;
    map: string;
    selection: string;
  }>();
  const [trigger, from] = useState<HTMLElement | null>(null);
  const stack = useRef<Frame[]>([]);
  const nested = useRef<Frame | undefined>(undefined);
  const [visitNumber, changeVisit] = useState(0);
  const [problem, warn] = useState("");
  const selection = JSON.stringify([
    scope,
    route,
    samples,
    target,
    activeMatch,
  ]);
  const action = useAction(selection);
  useLayoutEffect(() => {
    inspect(undefined);
    from(null);
  }, [selection, client]);
  const views = useRef(new Map<string, unknown>());
  useLayoutEffect(() => {
    stack.current = [];
    nested.current = undefined;
    memory.current.position = undefined;
    views.current.clear();
    warn("");
  }, [scope, client]);
  useLayoutEffect(() => {
    warn("");
    // The visit can commit before hashchange. Only the destination may consume a frame.
    if (resolveFragment(location.hash) !== route) return;
    const previous =
      route === replay
        ? nested.current
        : stack.current.find((f) => f.route !== replay);
    nested.current = undefined;
    if (!previous) return;
    if (route !== replay) {
      stack.current = [];
      if (previous.route !== route) return;
      memory.current.position = previous.position;
      if (previous.server) previous.server.restore();
      else pick(previous.target);
      pause(previous.reference);
    }
    previous.resume?.();
    // Finding Detail owns its selected evidence, scroll and focus restoration.
    // Do not retain the old navigation frame in a second DOM observer.
    if (previous.resume && previous.fromDetail && previous.route === replay) {
      const frame = requestAnimationFrame(() =>
        window.scrollTo(0, previous.top),
      );
      return () => cancelAnimationFrame(frame);
    }
    // A cold return may replace the evidence list as the window and details resolve.
    // Keep following the origin only while the user has not moved elsewhere.
    let restored: HTMLElement | undefined;
    let done = false;
    // A deep branch can mount before the content below it. The browser clamps
    // scrollTo until the restored document can contain the original viewport.
    let sizing: ResizeObserver | undefined;
    const restore = () => {
      if (
        done ||
        restored?.isConnected ||
        resolveFragment(location.hash) !== route
      )
        return;
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>(".surface button"),
      ).filter(
        (b) => b.innerText === previous.origin && b.getClientRects().length,
      );
      const el = candidates[previous.slot];
      if (!el) return;
      restored = el;
      for (
        let node: HTMLElement | null = el, i = 0;
        node && i < previous.scroll.length;
        node = node.parentElement, i++
      ) {
        if (previous.scroll[i]) node.scrollLeft = previous.scroll[i];
        if (previous.vertical[i]) node.scrollTop = previous.vertical[i];
      }
      window.scrollTo(0, previous.top);
      el.focus({ preventScroll: true });
      const operator = !!el.closest(".op-breakdown, .oa-panel");
      if (operator || (el.closest(".ec-events") && scrollY < previous.top)) {
        sizing?.disconnect();
        sizing = new ResizeObserver(() => {
          if (done || !el.isConnected || document.activeElement !== el) {
            sizing?.disconnect();
            return;
          }
          window.scrollTo(0, previous.top);
          if (!operator && scrollY === previous.top) sizing?.disconnect();
        });
        sizing.observe(document.body);
      }
    };
    const observer = new MutationObserver(restore);
    observer.observe(document.body, { childList: true, subtree: true });
    const frame = requestAnimationFrame(restore);
    const stop = () => {
      done = true;
      observer.disconnect();
      sizing?.disconnect();
    };
    const timeout = setTimeout(stop, 12000);
    window.addEventListener("wheel", stop);
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [route, scope, client, visitNumber]);
  function visit(link: Link, finding?: Preview) {
    prepare(link, undefined, finding);
  }
  function prepare(link: Link, server?: ServerMoment, finding?: Preview) {
    if (document.querySelector('.ec-replay[data-editing="true"]')) return;
    if (
      route === "lab" &&
      reference &&
      (link.sid !== reference.sid ||
        link.mapId !== reference.mapId ||
        link.round !== reference.round)
    ) {
      warn("Exit What-If before switching to another round or map.");
      return;
    }
    warn("");
    if (
      !server &&
      (!client || !includesMoment(samples, reports.get(link.sid), link))
    ) {
      warn(
        "This moment is outside the current selection. Review the source sample.",
      );
      return;
    }
    const active = document.activeElement as HTMLElement | null;
    const origin = active?.innerText ?? "";
    const slot = Array.from(
      document.querySelectorAll<HTMLElement>(".surface button"),
    )
      .filter((b) => b.innerText === origin && b.getClientRects().length)
      .findIndex((b) => b === active);
    const scroll: number[] = [];
    const vertical: number[] = [];
    for (let el = active; el; el = el.parentElement) {
      scroll.push(el.scrollLeft);
      vertical.push(el.scrollTop);
    }
    const frame = {
      server,
      resume: finding?.resume,
      fromDetail: !!active?.closest(".ec-inspect"),
      vertical,
      route,
      target,
      top: scrollY,
      origin,
      slot,
      reference,
      position: memory.current.position,
      scroll,
    };
    from(active);
    const map =
      server?.map ??
      reports.get(link.sid)!.find((m) => m.mapId === link.mapId)!.name;
    action.start("Checking the recorded moment…", async (signal) => {
      const verified = server
        ? await server.check(signal)
        : await routeRequest(
            {
              origin: "device",
              command: "moment",
              input: link,
              client: client!,
            },
            signal,
          );
      if (
        verified.sid !== link.sid ||
        verified.mapId !== link.mapId ||
        verified.round !== link.round ||
        verified.index !== link.index ||
        verified.eventId !== link.eventId
      )
        throw Error("403");
      return () => {
        if (active !== document.activeElement) return;
        if (finding) {
          if (finding.valid()) {
            from(null);
            finding.leave();
            // The combined workspace may already have the Replay fragment.
            // Give the visible Overview tab its own return address before
            // committing a verified branch, preserving the router's owner.
            if (route === replay && active?.closest(".ec-events")) {
              frame.route = "overview";
              history.replaceState(
                history.state,
                "",
                "#" + fragment("overview"),
              );
            }
            commit(frame, verified);
          }
        } else inspect({ frame, link: verified, map, selection });
      };
    });
  }
  function commit(frame: Frame, checked: Link) {
    stack.current = [...stack.current.slice(-15), frame];
    inspect(undefined);
    memory.current.position = undefined;
    changeVisit((n) => n + 1);
    if (frame.server) frame.server.apply(checked);
    else pick(checked);
    location.hash = fragment(replay);
  }
  const launch = () => {
    if (
      !preview ||
      (!client && !preview.frame.server) ||
      preview.selection !== selection
    )
      return;
    const { frame, link } = preview;
    action.start("Opening replay…", async (signal) => {
      const checked = frame.server
        ? await frame.server.check(signal, link)
        : await routeRequest(
            {
              origin: "device",
              command: "moment",
              client: client!,
              input: link,
            },
            signal,
          );
      if (
        (!frame.server &&
          !includesMoment(samples, reports.get(link.sid), link)) ||
        checked.sid !== link.sid ||
        checked.mapId !== link.mapId ||
        checked.round !== link.round ||
        checked.index !== link.index ||
        checked.eventId !== link.eventId
      )
        throw Error("403");
      return () => {
        commit(frame, checked);
      };
    });
  };
  const previous = stack.current.at(-1);
  const back = () => {
    if (document.querySelector('.ec-replay[data-editing="true"]')) return;
    if (!previous || (route === "lab" && reference)) return;
    if (previous.route !== replay) {
      history.back();
      return;
    }
    stack.current.pop();
    nested.current = previous;
    changeVisit((n) => n + 1);
    memory.current.position = previous.position;
    if (previous.server) previous.server.restore();
    else
      pick({
        ...previous.target,
        ...(previous.position
          ? {
              index: previous.position.index,
              eventId: previous.position.eventId,
            }
          : {}),
      });
    pause(previous.reference);
  };
  return {
    visitNumber,
    visit,
    visitServer: (link: Link, server: ServerMoment, finding?: Preview) =>
      prepare(link, server, finding),
    memory: memory.current,
    views: views.current,
    bar: (
      <>
        {problem && <p role="alert">{problem}</p>}
        {preview && preview.selection === selection ? (
          <Dialog
            title="Recorded moment"
            close={() => {
              action.cancel();
              inspect(undefined);
            }}
            closeLabel="Return to evidence"
          >
            <p>
              {preview.map} · Round {preview.link.round} ·{" "}
              {preview.link.index != null
                ? "Event " + (preview.link.index + 1)
                : "Round start"}
            </p>
            <p>
              GRID Starter ·{" "}
              {preview.frame.server ? "Local project" : "On this device"}
            </p>
            <button className="primary" onClick={launch} disabled={action.busy}>
              Open replay
            </button>
            {action.status}
          </Dialog>
        ) : action.status && trigger?.parentElement ? (
          createPortal(action.status, trigger.parentElement)
        ) : (
          action.status
        )}
        {route === replay && previous && (
          <button onClick={back}>
            Return to {destinations[resolveFragment(previous.route)][1]}
          </button>
        )}
      </>
    ),
  };
}
