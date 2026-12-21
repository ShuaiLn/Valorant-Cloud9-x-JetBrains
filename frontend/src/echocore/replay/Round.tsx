import { Workspace } from "../replay/Workspace";
import type { Props } from "../replay/model";

export type { ReplayRead } from "../replay/model";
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
