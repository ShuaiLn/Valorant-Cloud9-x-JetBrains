import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "./Access";
test("approved palettes and resolution", () => {
  const css = readFileSync("src/theme.css", "utf8").toUpperCase();
  for (const color of "101216 1C2028 FF4655 F4F5F7 A0A6B2 2D333D F4F5F7 FFFFFF C92F42 20232B 626875 E0E3E8".split(
    " ",
  ))
    expect(css).toContain("#" + color);
  expect(resolve("system")).toBe("dark");
  expect(resolve("system", true)).toBe("light");
  expect(resolve("dark", true)).toBe("dark");
  expect(resolve("light", false)).toBe("light");
});
