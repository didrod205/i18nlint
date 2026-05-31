import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { lint, toJSON, toMarkdown } from "../src/index.js";
import { loadLocales } from "../src/load/discover.js";

const report = lint(loadLocales([resolve(__dirname, "../examples/locales")]), {
  version: "1.2.3",
});

describe("JSON report", () => {
  it("round-trips and is pretty-printed", () => {
    const parsed = JSON.parse(toJSON(report));
    expect(parsed.tool).toBe("i18nlint");
    expect(parsed.version).toBe("1.2.3");
    expect(parsed.reference).toBe("en");
    expect(toJSON(report)).toContain("\n  ");
  });
});

describe("Markdown report", () => {
  const md = toMarkdown(report);
  it("includes a header, summary table and per-locale sections", () => {
    expect(md).toContain("# i18nlint report");
    expect(md).toMatch(/Overall: \d+\/100/);
    expect(md).toContain("| Locale | Coverage |");
    expect(md).toContain("## fr");
    expect(md).toContain("## pl");
  });
});
