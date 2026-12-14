import { priceData, priceVersion } from "./price-data";
export { priceVersion };

// Only externally established numeric labels enter this lookup. No date inference.
export function patchKey(label: string) {
  if (!/^(0|[1-9]\d?)\.\d{1,2}$/.test(label)) return null;
  const [major, minor] = label.split(".").map(Number);
  const key = major * 100 + minor;
  return key >= 50 && key < 1312 ? key : null;
}
const aliases = new Map([
  ["lightshield", "light_armor"],
  ["heavyshield", "heavy_armor"],
  ["regenshield", "regen_shield"],
  ["light shields", "light_armor"],
  ["heavy shields", "heavy_armor"],
]);
const index = new Map<string, string>();
for (const [id, [name, owner]] of Object.entries(priceData)) {
  for (const label of [name, id]) {
    const key = [owner, label].join("/").toLowerCase();
    if (index.has(key) && index.get(key) !== id) throw Error("Ambiguous item");
    index.set(key, id);
  }
}
export function quote(patch: string, raw: string, agent = "") {
  const key = patchKey(patch);
  if (key === null) return null;
  const label = raw.trim().toLowerCase();
  const id = index.get(
    [
      agent.trim().toLowerCase(),
      agent ? label : (aliases.get(label) ?? label),
    ].join("/"),
  );
  if (!id) return null;
  const [name, owner, unit, facts] = priceData[id];
  const row = facts
    .filter(([from]) => (owner ? from === key : from <= key))
    .at(-1);
  if (!row) return null;
  const [from, credits, source] = row;
  const basis =
    source === "baseline"
      ? "Reconstructed"
      : from !== key
        ? "Inferred continuity"
        : source === "checked"
          ? "Riot change checked"
          : "Seed observation";
  return {
    id,
    name,
    unit,
    credits,
    basis,
    sourcePatch:
      Math.floor(from / 100) + "." + String(from % 100).padStart(2, "0"),
  };
}

// Inventory rows are already serialized by the encrypted economy ledger.
export function inventoryPrices(
  patch: string,
  items: string[] | null | undefined,
) {
  const lines = (items ?? []).flatMap((text) => {
    const match = /^(.+) ×(\d+|\?)$/.exec(text);
    const label = match?.[1] ?? text;
    if (["Melee", "Spike"].includes(label)) return [];
    const item = quote(patch, label);
    const count = Number(match?.[2]);
    return [
      {
        label,
        item,
        cost:
          item &&
          Number.isSafeInteger(count) &&
          count > 0 &&
          Number.isSafeInteger(item.credits * count)
            ? item.credits * count
            : null,
      },
    ];
  });
  const total = lines.reduce((n, r) => n + (r.cost ?? 0), 0);
  return {
    lines,
    total:
      lines.length &&
      lines.every((r) => r.cost !== null) &&
      Number.isSafeInteger(total)
        ? total
        : null,
  };
}

export function catalogOptions(patch: string, agent: string) {
  return Object.values(priceData).flatMap(([name, owner]) => {
    if (owner && owner.toLowerCase() !== agent.toLowerCase()) return [];
    const value = quote(patch, name, owner);
    return value ? [value] : [];
  });
}

// One nominal unit per participant, no transfers or assumed purchase decisions.
export function budgetCheck(credits: number[], cap: number, unit: number) {
  if (
    ![1, 5].includes(credits.length) ||
    ![...credits, cap, unit].every((n) => Number.isSafeInteger(n) && n >= 0)
  )
    return null;
  const sum = credits.reduce((a, b) => a + b, 0);
  if (!Number.isSafeInteger(sum) || cap > sum) return null;
  const individual = credits.filter((n) => Math.min(n, cap) >= unit).length;
  const together = unit
    ? Math.min(individual, Math.floor(cap / unit))
    : individual;
  return { individual, together, left: cap - together * unit };
}
