import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { lint, lintLocale, type LocaleData } from "../src/index.js";
import { loadLocales } from "../src/load/discover.js";
import { DEFAULT_CONFIG } from "../src/config.js";

const LOCALES_DIR = resolve(__dirname, "../examples/locales");

function data(locale: string, source: string, messages: Record<string, string>): LocaleData {
  return { locale, source, messages, nonString: [] };
}

const ref = data("en", "en.json", {
  "app.title": "Acme",
  greet: "Hello, {name}!",
  items: "{count, plural, one {# item} other {# items}}",
  notice: "See <a>terms</a>.",
});

describe("lintLocale (synthetic)", () => {
  it("flags missing keys, placeholder, plural and html issues", () => {
    const target = data("pl", "pl.json", {
      "app.title": "Acme",
      greet: "Cześć, {imie}!", // placeholder renamed name -> imie
      items: "{count, plural, one {# produkt} other {# produktów}}", // missing few, many
      notice: "Zobacz warunki.", // lost <a>
    });
    const report = lintLocale(ref, target, DEFAULT_CONFIG);
    const rules = report.issues.map((i) => i.rule);
    expect(rules).toContain("placeholder-mismatch");
    expect(rules).toContain("plural-incomplete");
    expect(rules).toContain("html-mismatch");
    // "notice" key exists, so no missing-keys for it; nothing missing here
    expect(report.coverage).toBe(100);
    // correctness penalties pull the score below 100
    expect(report.score).toBeLessThan(100);
  });

  it("reports a clean translation with no issues and full score", () => {
    const target = data("ko", "ko.json", {
      "app.title": "Acme",
      greet: "안녕하세요, {name}!",
      items: "{count, plural, other {#개}}", // ko only needs `other`
      notice: "<a>약관</a> 보기.",
    });
    // "Acme" is identical to the source brand name → allow-list it.
    const report = lintLocale(ref, target, {
      ...DEFAULT_CONFIG,
      allowUntranslated: ["app.title"],
    });
    expect(report.issues).toHaveLength(0);
    expect(report.score).toBe(100);
    expect(report.grade).toBe("A");
  });

  it("counts missing keys and reduces coverage", () => {
    const target = data("fr", "fr.json", { "app.title": "Acme" });
    const report = lintLocale(ref, target, DEFAULT_CONFIG);
    expect(report.missingKeys).toBe(3);
    expect(report.coverage).toBe(25);
    expect(report.issues.filter((i) => i.rule === "missing-keys")).toHaveLength(3);
  });

  it("respects disableRules and ignoreKeys", () => {
    const target = data("fr", "fr.json", { "app.title": "Acme", extra: "x" });
    const noExtra = lintLocale(ref, target, { ...DEFAULT_CONFIG, disableRules: ["extra-keys"] });
    expect(noExtra.issues.some((i) => i.rule === "extra-keys")).toBe(false);

    const ignored = lintLocale(ref, target, { ...DEFAULT_CONFIG, ignoreKeys: ["extra"] });
    expect(ignored.issues.some((i) => i.key === "extra")).toBe(false);
  });
});

describe("lint over example locales (e2e)", () => {
  const report = lint(loadLocales([LOCALES_DIR]), { config: DEFAULT_CONFIG, version: "9.9.9" });

  it("auto-picks en as reference and lints every locale", () => {
    expect(report.reference).toBe("en");
    expect(report.summary.locales).toBe(4);
    expect(report.version).toBe("9.9.9");
  });

  it("finds the planted issues across fr and pl", () => {
    const pl = report.locales.find((l) => l.locale === "pl")!;
    const fr = report.locales.find((l) => l.locale === "fr")!;
    expect(pl.issues.some((i) => i.rule === "placeholder-mismatch")).toBe(true);
    expect(pl.issues.some((i) => i.rule === "extra-keys")).toBe(true);
    expect(fr.issues.some((i) => i.rule === "missing-keys")).toBe(true);
    expect(fr.issues.some((i) => i.rule === "empty-value")).toBe(true);
  });

  it("is deterministic (same input → same summary)", () => {
    const again = lint(loadLocales([LOCALES_DIR]), { config: DEFAULT_CONFIG, version: "9.9.9" });
    expect(again.summary).toEqual(report.summary);
  });
});
