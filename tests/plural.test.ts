import { describe, it, expect } from "vitest";
import {
  baseLanguage,
  isPluralMessage,
  providedPluralCategories,
  requiredPluralCategories,
} from "../src/plural.js";

describe("requiredPluralCategories", () => {
  it("knows simple {one, other} languages", () => {
    expect(requiredPluralCategories("en")).toEqual(["one", "other"]);
    expect(requiredPluralCategories("de")).toEqual(["one", "other"]);
  });

  it("knows single-category languages", () => {
    expect(requiredPluralCategories("ko")).toEqual(["other"]);
    expect(requiredPluralCategories("ja")).toEqual(["other"]);
  });

  it("knows complex Slavic systems", () => {
    expect(requiredPluralCategories("pl")).toEqual(["one", "few", "many", "other"]);
    expect(requiredPluralCategories("ru")).toEqual(["one", "few", "many", "other"]);
  });

  it("knows Arabic's six categories", () => {
    expect(requiredPluralCategories("ar")).toEqual([
      "zero",
      "one",
      "two",
      "few",
      "many",
      "other",
    ]);
  });

  it("normalizes region subtags and defaults unknown langs to {one, other}", () => {
    expect(baseLanguage("pt-BR")).toBe("pt");
    expect(requiredPluralCategories("pl_PL")).toEqual(["one", "few", "many", "other"]);
    expect(requiredPluralCategories("zz")).toEqual(["one", "other"]);
  });
});

describe("isPluralMessage / providedPluralCategories", () => {
  it("detects ICU plural messages", () => {
    expect(isPluralMessage("{count, plural, one {#} other {#}}")).toBe(true);
    expect(isPluralMessage("Total: {amount}")).toBe(false);
  });

  it("reads the provided categories and explicit selectors", () => {
    const { categories, explicit } = providedPluralCategories(
      "{n, plural, =0 {none} one {# item} other {# items}}",
    );
    expect([...categories].sort()).toEqual(["one", "other"]);
    expect([...explicit]).toEqual([0]);
  });
});
