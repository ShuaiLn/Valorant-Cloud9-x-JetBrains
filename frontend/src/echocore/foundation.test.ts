import { test, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import {
  book,
  outline,
  personal,
  admin,
  sheets,
  states,
  recover,
  type Sheet,
} from "../../review/book";
import {
  terms,
  consolidate,
  compliant,
  interpretation,
} from "./design-system/content";
import { Value, Evidence } from "./design-system/controls";

test("Every design has an entry, two explicit exits and a safe parent", () => {
  const visited = new Set<Sheet>([
    "signIn",
    ...outline,
    ...personal,
    ...admin,
    "notifications",
    "cell",
  ]);
  for (const key of visited) {
    const [title, layout, primary, target, secondary, alternate, inspection] =
      book[key];
    expect(
      [title, primary, secondary, inspection].every(
        (label) => compliant(label) && label.length > 0,
      ),
    ).toBe(true);
    for (const to of [target, alternate, recover[layout]]) {
      expect(sheets).toContain(to);
      visited.add(to);
    }
  }
  expect([...visited].sort()).toEqual([...sheets].sort());
  expect(states).toHaveLength(7);
});
test("English product terms and reviewed generation only", () => {
  for (const token of Object.values(terms).flat())
    expect(compliant(token)).toBe(true);
  for (const bad of [
    "Hello 世界",
    "Задача",
    "Match Room",
    "TODO",
    "TBD",
    "placeholder",
    "Bonjour",
    "hola",
    "Iniciar sesión",
    "Lorem ipsum",
  ])
    expect(compliant(bad)).toBe(false);
  expect(interpretation("Valid words with no authority")).toBeNull();
  expect(
    interpretation(
      "Review the recorded follow-up. Communication and visibility remain unknown.",
    ),
  ).toContain("follow-up");
  const src = "src/echocore/design-system/";
  for (const file of readdirSync(src).filter((n) => n.endsWith(".tsx"))) {
    const text = readFileSync(src + file, "utf8");
    expect(text).not.toMatch(
      /\b(?:placeholder|TODO|FIXME|Match Room)\b|[\u3400-\u9fff]/i,
    );
    expect(text).not.toMatch(
      /fetch\(|new Worker|import.*(?:api|Shell|Dashboard)/,
    );
  }
});
test("Verified zero, unknown and denial remain distinct", () => {
  const html = (reading: Parameters<typeof Value>[0]["reading"]) =>
    renderToStaticMarkup(createElement(Value, { reading }));
  expect(html({ kind: "value", value: 0, unit: "s" })).toBe("0 s");
  expect(html({ kind: "unknown" })).toContain('aria-label="Unknown value">—');
  expect(html({ kind: "value", value: NaN, unit: "s" })).not.toContain("NaN");
  const labels = ["unknown", "absent", "pending", "denied"] as const;
  expect(new Set(labels.map((kind) => html({ kind }))).size).toBe(4);
});
test("Availability, loading and reliability retain independent semantics", () => {
  for (const availability of terms.availability)
    for (const loading of terms.loadingStates)
      for (const reliability of terms.reliability) {
        const html = renderToStaticMarkup(
          createElement(Evidence, {
            state: { availability, loading, reliability },
            children: "Permitted observation",
            reason: "Coverage",
            retry: () => {},
          }),
        );
        if (availability === "Unsupported") {
          expect(html).toBe("");
          continue;
        }
        expect(html).toContain("Permitted observation");
        expect(html.includes("Try again")).toBe(loading === "Error");
        expect(html.includes('aria-busy="true"')).toBe(loading === "Loading");
        if (reliability !== "Observed") expect(html).toContain(reliability);
      }
  const item = {
    cause: "position",
    scope: "map",
    effect: "No path",
    alternative: "List",
  };
  expect(consolidate([item, item, { ...item, scope: "round" }])).toHaveLength(
    2,
  );
});
function luminance(hex: string) {
  const rgb = hex
    .slice(1)
    .match(/../g)!
    .map((part) => parseInt(part, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
test("Text, focus and analytical marks pass on both adjacent surfaces", () => {
  const source = readFileSync("src/echocore/design-system/tokens.css", "utf8");
  for (const block of source.match(/:root[^{]*\{[^}]+\}/g)!.slice(0, 2)) {
    const tokens = Object.fromEntries(
      Array.from(block.matchAll(/--ec-([a-z-]+):\s*(#[\da-f]{6})/gi), (m) => [
        m[1],
        luminance(m[2]),
      ]),
    );
    function check(a: string, b: string, min: number) {
      const x = tokens[a],
        y = tokens[b];
      expect(
        (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05),
        a + " on " + b,
      ).toBeGreaterThanOrEqual(min);
    }
    for (const surface of ["page", "raised"]) {
      for (const role of [
        "ink",
        "secondary",
        "team-a",
        "team-b",
        "selected",
        "warning",
        "success",
        "error",
        "hypothetical",
        "uncertain",
        "elimination",
        "utility",
        "objective",
        "attack",
        "defense",
      ])
        check(role, surface, 4.5);
      for (const role of [
        "focus",
        "red",
        "series-one",
        "series-two",
        "remaining",
      ])
        check(role, surface, 3);
    }
    check("red", "on-red", 4.5);
    expect(block).toMatch(
      /--ec-density:\s*transparent,\s*#[\da-f]{6},\s*#[\da-f]{6},\s*#[\da-f]{6},\s*#[\da-f]{6}/i,
    );
  }
});
