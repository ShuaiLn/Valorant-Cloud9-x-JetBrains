import { wireBytes } from "../services/envelope";

export const target = 7168 * 1024;
export const hard = 8192 * 1024;
export function level(n: number) {
  if (!Number.isSafeInteger(n) || n < 0 || n > hard) throw Error("storage");
  return n > target ? "investigate" : "within";
}

// Each retained buffer has one owner. Transfers replace the owner atomically.
// Scratch is measured separately and cannot provide headroom.
export class Capacity {
  private owners = new Map<string, number>();
  peak = 0;
  scratch = 0;
  peakScratch = 0;
  get total() {
    return [...this.owners.values()].reduce((a, b) => a + b, 0);
  }
  snapshot() {
    const total = this.total;
    return {
      owners: Object.fromEntries(this.owners),
      total,
      peak: this.peak,
      scratch: this.scratch,
      peakScratch: this.peakScratch,
      headroom: hard - total,
      status: level(total),
    };
  }
  set(owner: string, size: number, from?: string) {
    const previous = this.owners.get(owner) ?? 0;
    const transfer = from && from !== owner ? (this.owners.get(from) ?? 0) : 0;
    level(size);
    const total = this.total - previous - transfer + size;
    level(total);
    if (from) this.owners.delete(from);
    if (size) this.owners.set(owner, size);
    else this.owners.delete(owner);
    this.peak = Math.max(this.peak, total);
  }
  temporary(delta: number) {
    this.scratch += delta;
    this.peakScratch = Math.max(this.peakScratch, this.scratch);
  }
}

const encoder = new TextEncoder();
export async function pack(value: unknown, meter: Capacity, exact = false) {
  const raw = encoder.encode(
    JSON.stringify(
      value,
      exact
        ? (_, v) =>
            typeof v === "bigint"
              ? { $integer: String(v) }
              : v instanceof Set
                ? { $set: [...v] }
                : v
        : undefined,
    ),
  );
  meter.temporary(raw.length);
  try {
    // Tiny JSON units need no codec framing. Some WebKit Workers cannot
    // round-trip their short gzip streams. JSON never starts with gzip magic.
    if (raw.length <= 256) return raw;
    const stream = new Blob([raw])
      .stream()
      .pipeThrough(new CompressionStream("gzip"));
    const data = new Uint8Array(await new Response(stream).arrayBuffer());
    meter.temporary(data.length);
    meter.temporary(-data.length);
    return data;
  } finally {
    meter.temporary(-raw.length);
  }
}
export async function unpack<T>(
  data: Uint8Array,
  meter: Capacity,
  exact = false,
): Promise<T> {
  const raw =
    data[0] === 0x1f
      ? await new Response(
          new Blob([data.slice()])
            .stream()
            .pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer()
      : data;
  meter.temporary(raw.byteLength);
  try {
    return JSON.parse(
      new TextDecoder().decode(raw),
      exact
        ? (_, v) =>
            v?.$integer !== undefined
              ? BigInt(v.$integer)
              : v?.$set
                ? new Set(v.$set)
                : v
        : undefined,
    );
  } finally {
    meter.temporary(-raw.byteLength);
  }
}
export const cost = (key: string, blocks: Uint8Array[]) =>
  wireBytes(key) + blocks.reduce((n, v) => n + v.byteLength, 0);
