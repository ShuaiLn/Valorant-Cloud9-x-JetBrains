const encoder = new TextEncoder();
export function wireBytes(message: unknown) {
  return encoder.encode(JSON.stringify(message)).length;
}

export function boundedRequest<T>(message: T): T {
  return boundedReply(message);
}

export function* eventRequests<T, P extends object>(header: P, events: T[]) {
  for (let start = 0; start < events.length;) {
    const page = events.slice(start, start + 100);
    const meta = { ...header, start, total: events.length };
    const count = prefixLength(
      page,
      () => ({ ...meta, events: [] }),
      () => null,
    );
    yield boundedRequest({ ...meta, events: page.slice(0, count) });
    start += count;
  }
}

export function boundedReply<T>(message: T): T {
  if (wireBytes(message) > 524288) throw Error("storage");
  return message;
}

// Measure the empty array once. Include the actual continuation for each prefix.
export function prefixLength<T>(
  rows: T[],
  envelope: (count: number) => unknown,
  cursor: (count: number) => string | number | null,
) {
  const base = wireBytes(envelope(0)) - wireBytes(cursor(0));
  let used = base;
  let count = 0;
  for (const row of rows) {
    used += wireBytes(row) + (count ? 1 : 0);
    if (used + wireBytes(cursor(count + 1)) > 524288) break;
    count++;
    if (count === 100) break;
  }
  if (!count && rows.length) throw Error("storage");
  return count;
}
