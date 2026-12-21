import { useEffect, useState } from "react";
import type { Team } from "../selection/state";
import type { GameRow } from "./model";
import { catalogImage } from "../../api";

type Item = {
  kind: "team" | "map";
  source: string;
  id: string;
  revision: string;
  patch?: string;
  asOf?: string;
  image?: ImageGrant;
};
export type ImageGrant = {
  path: string;
  authorized: boolean;
  width: number;
  height: number;
  variant: string;
  sha256: string;
  until: number;
  validFrom?: string;
  validThrough?: string;
  patches?: string[];
};
type Asset = Omit<Item, "image"> & ImageGrant;
const cache = new Map<string, Promise<string>>();
const expirations = new Map<string, number>();
function retire(key: string) {
  const promise = cache.get(key);
  cache.delete(key);
  clearTimeout(expirations.get(key));
  expirations.delete(key);
  if (promise)
    void promise.then(
      (url) => URL.revokeObjectURL(url),
      () => {},
    );
}
export function retainDirectory(teams: Team[]) {
  const active = new Set(
    teams
      .map((team) => asset(logo(team)))
      .filter((a) => a.file)
      .map((a) => a.key),
  );
  for (const key of cache.keys())
    if (JSON.parse(key)[0] === "team" && !active.has(key)) retire(key);
}
const misses = new Map<string, string>();
export function asset(item: Item, items?: Asset[], now = Date.now()) {
  const { id, image, ...request } = item;
  const day = item.asOf ?? new Date(now).toISOString().slice(0, 10);
  const eligible = items ?? (image ? [{ ...request, id, ...image }] : []);
  const found =
    item.revision === "unverified"
      ? undefined
      : eligible.find(
          (a) =>
            a.id === id &&
            a.source === item.source &&
            a.kind === item.kind &&
            a.revision === item.revision &&
            (!a.validFrom || a.validFrom <= day) &&
            (!a.validThrough || a.validThrough >= day) &&
            (item.kind === "team" ||
              (!!item.patch && a.patches?.includes(item.patch))),
        );
  const reason = !found
    ? "No approved image"
    : !found.authorized
      ? "Permission denied"
      : !Number.isFinite(found.until) || found.until <= now
        ? "Expired"
        : !(
              /^\/brand\/[a-z0-9_-]+\.(png|webp)$/i.test(found.path) ||
              (item.kind === "team" &&
                !item.source.includes("on device") &&
                /^\/api\/v1\/selection\/assets\/[a-f0-9]{64}\.(png|webp)$/.test(
                  found.path,
                ))
            ) ||
            !/^[a-f0-9]{64}$/.test(found.sha256) ||
            ![found.width, found.height].every(
              (n) => Number.isSafeInteger(n) && n > 0 && n <= 2048,
            )
          ? "Invalid reference"
          : "";
  const key = JSON.stringify([
    item.kind,
    item.source,
    id,
    item.revision,
    item.patch,
    day,
    found?.variant,
    found?.sha256,
    found?.until,
    found?.path,
  ]);
  if (reason) misses.set(key, reason);
  else misses.delete(key);
  return { key, reason, file: reason ? undefined : found };
}
async function decode(a: Asset) {
  const response = a.path.startsWith("/api/")
    ? await catalogImage(a.path)
    : await fetch(a.path, {
        credentials: "omit",
        redirect: "error",
        mode: "same-origin",
      });
  if (!response.ok) throw Error();
  const type = a.path.endsWith(".png") ? "image/png" : "image/webp";
  if (response.headers.get("content-type")?.split(";")[0] !== type)
    throw Error();
  const stream = response.body?.getReader();
  if (!stream) throw Error();
  const parts: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await stream.read();
    if (done) break;
    length += value.byteLength;
    if (length > 1048576) {
      await stream.cancel();
      throw Error();
    }
    parts.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  if (
    Array.from(new Uint8Array(hash), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("") !== a.sha256
  )
    throw Error();
  const blob = new Blob([bytes], { type });
  const bitmap = await createImageBitmap(blob);
  const valid = bitmap.width === a.width && bitmap.height === a.height;
  bitmap.close();
  if (!valid || Date.now() >= a.until) throw Error();
  return URL.createObjectURL(blob);
}
export const logo = (t: Team, asOf?: string): Item => ({
  kind: "team",
  source: t.source,
  id: t.id,
  revision: t.brandingRevision ?? "unverified",
  asOf,
  image: t.image,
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
  for (const key of cache.keys()) retire(key);
}
export function AssetReport() {
  const counts = new Map<string, number>();
  for (const reason of misses.values())
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return (
    <details>
      <summary>Selection images · {misses.size} fallbacks</summary>
      <p>Initials and map names preserve source identity.</p>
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
    const promise = cache.get(key) ?? decode(file);
    cache.set(key, promise);
    if (!expirations.has(key)) {
      const release = () => {
        if (cache.get(key) !== promise) return;
        if (Date.now() >= file.until) retire(key);
        else
          expirations.set(
            key,
            window.setTimeout(
              release,
              Math.min(2147483647, file.until - Date.now()),
            ),
          );
      };
      release();
    }
    void promise.then(
      (url) => {
        if (live && cache.get(key) === promise && Date.now() < file.until)
          set({ key, url });
      },
      () => {
        if (cache.get(key) === promise) retire(key);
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
        if (cache.get(key) === promise) retire(key);
        set(undefined);
      }
    };
    expire();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [key, !!file]);
  if (!name && !(file && loaded?.key === key)) return null;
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
