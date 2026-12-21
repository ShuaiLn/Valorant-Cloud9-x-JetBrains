import { Workspace } from "./echocore/replay/Workspace";
import type { Props } from "./echocore/replay/model";
import "./replay.css";

export type { ReplayRead } from "./echocore/replay/model";
export function Replay(props: Props) {
  return (
    <Workspace
      key={JSON.stringify([
        props.scopeId,
        props.filters,
        props.mapId,
        props.round,
        props.game?.revision,
      ])}
      {...props}
    />
  );
}
