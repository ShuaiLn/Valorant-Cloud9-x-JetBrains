import { expect, test } from "vitest";
import { arrange } from "./Radial";

test.each([252, 288, 328, 557, 768])(
  "radial branches stay separate on a %i px map",
  (size) => {
    const cards = [
      { w: 100, h: 48 },
      { w: 112, h: 54 },
      { w: 148, h: 68 },
      { w: 129, h: 43 },
    ].map(({ w, h }) => ({ w: Math.min(w, size * 0.39), h }));
    for (const x of [0, 0.08, 0.33, 0.5, 0.84, 0.99])
      for (const y of [0, 0.1, 0.5, 0.78, 0.99]) {
        const points = arrange(size, [x * size, y * size], cards);
        expect(points, JSON.stringify([x, y])).toHaveLength(4);
        for (const a of points!) {
          expect(
            Math.min(
              a.x - a.w / 2,
              a.y - a.h / 2,
              size - a.x - a.w / 2,
              size - a.y - a.h / 2,
            ),
          ).toBeGreaterThanOrEqual(4);
          expect(
            Math.abs(a.x - x * size) > a.w / 2 + 10 ||
              Math.abs(a.y - y * size) > a.h / 2 + 10,
          ).toBe(true);
          for (const b of points!)
            if (a !== b)
              expect(
                Math.abs(a.x - b.x) > (a.w + b.w) / 2 ||
                  Math.abs(a.y - b.y) > (a.h + b.h) / 2,
              ).toBe(true);
        }
      }
  },
);
