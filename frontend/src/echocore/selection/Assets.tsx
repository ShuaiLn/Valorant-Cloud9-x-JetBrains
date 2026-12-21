import { useEffect, useState } from "react";
import type { Team } from "../../Explorer";
import type { GameRow } from "./model";

type Item = {
  kind: "team" | "map";
  source: string;
  id: string;
  revision: string;
  patch?: string;
};
type Asset = Item & {
  path: string;
  authorized: boolean;
  width: number;
  height: number;
  variant: string;
  sha256: string;
  until: number;
  patches?: string[];
};
// Only reviewed first-party files may be pinned here. Map art used for calibration
// has no implicit permission for directory thumbnails.
export const manifest: {
  version: string;
  items: Asset[];
  aliases: Map<string, string>;
} = { version: "selection-1", items: [], aliases: new Map() };
const cache = new Map<string, Promise<string>>();
const misses = new Map<string, string>();
export function asset(item: Item, items = manifest.items, now = Date.now()) {
  const id =
    manifest.aliases.get(JSON.stringify([item.source, item.id])) ?? item.id;
  const key = JSON.stringify([
    manifest.version,
    item.kind,
    item.source,
    id,
    item.revision,
    item.patch,
  ]);
  const found =
    item.revision === "unverified"
      ? undefined
      : items.find(
          (a) =>
            a.id === id &&
            a.source === item.source &&
            a.kind === item.kind &&
            a.revision === item.revision &&
            (item.kind === "team" ||
              (!!item.patch && a.patches?.includes(item.patch))),
        );
  const reason = !found
    ? "No approved image"
    : !found.authorized
      ? "Permission denied"
      : found.until <= now
        ? "Expired"
        : !/^\/brand\/[a-z0-9_-]+\.(png|webp)$/i.test(found.path)
          ? "Invalid reference"
          : "";
  if (reason) misses.set(key, reason);
  else misses.delete(key);
  return { key, reason, file: reason ? undefined : found };
}
async function decode(a: Asset) {
  const response = await fetch(a.path, {
    credentials: "omit",
    redirect: "error",
    mode: "same-origin",
  });
  if (!response.ok) throw Error();
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > 1048576) throw Error();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  if (
    Array.from(new Uint8Array(hash), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("") !== a.sha256
  )
    throw Error();
  const blob = new Blob([bytes], {
    type: a.path.endsWith(".png") ? "image/png" : "image/webp",
  });
  const bitmap = await createImageBitmap(blob);
  const valid = bitmap.width === a.width && bitmap.height === a.height;
  bitmap.close();
  if (!valid || Date.now() >= a.until) throw Error();
  return URL.createObjectURL(blob);
}
export const logo = (t: Team): Item => ({
  kind: "team",
  source: t.source,
  id: t.id,
  revision: t.brandingRevision ?? "unverified",
});
export const thumbnail = (source: string, g: GameRow): Item => ({
  kind: "map",
  source,
  id: g.definitionId ?? "instance:" + g.id,
  revision: g.layoutRevision ?? "unverified",
  patch: g.patch,
});
export function clearAssets() {
  misses.clear();
  for (const promise of cache.values())
    void promise.then(
      (url) => URL.revokeObjectURL(url),
      () => {},
    );
  cache.clear();
}
export function AssetReport() {
  const counts = new Map<string, number>();
  for (const reason of misses.values())
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return (
    <details>
      <summary>Selection images · {misses.size} fallbacks</summary>
      <p>
        Manifest {manifest.version} · Initials and map names preserve source
        identity.
      </p>
      {[...counts].map(([why, n]) => (
        <p key={why}>
          {why} · {n}
        </p>
      ))}
    </details>
  );
}
export function Mark({ item, name }: { item: Item; name: string }) {
  const { key, file } = asset(item);
  const [loaded, set] = useState<{ key: string; url: string }>();
  useEffect(() => {
    if (!file) return;
    let live = true;
    const promise = cache.get(file.sha256) ?? decode(file);
    cache.set(file.sha256, promise);
    void promise.then(
      (url) => {
        if (live && Date.now() < file.until) set({ key, url });
      },
      () => {
        if (live) misses.set(key, "Image unavailable");
      },
    );
    let timer: number;
    const expire = () => {
      if (file.until > Date.now())
        timer = window.setTimeout(
          expire,
          Math.min(2147483647, file.until - Date.now()),
        );
      else {
        misses.set(key, "Expired");
        set(undefined);
      }
    };
    expire();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [key, file]);
  return (
    <span className={"ec-emblem " + item.kind} aria-hidden="true">
      {file && loaded?.key === key ? (
        <img alt="" src={loaded.url} />
      ) : item.kind === "map" ? (
        name
      ) : (
        name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((n) => Array.from(n)[0])
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
