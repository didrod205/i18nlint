import { describe, it, expect } from "vitest";
import { extractPlaceholders, missingPlaceholders } from "../src/placeholders.js";

describe("extractPlaceholders", () => {
  it("extracts ICU single-brace args", () => {
    expect(extractPlaceholders("Hi {name}, you have {count} messages")).toEqual([
      "count",
      "name",
    ]);
  });

  it("extracts double-brace (i18next/handlebars) and not duplicate as single", () => {
    expect(extractPlaceholders("Hello {{user}}!")).toEqual(["user"]);
  });

  it("extracts the ICU plural argument name", () => {
    expect(extractPlaceholders("{count, plural, one {# item} other {# items}}")).toEqual([
      "count",
    ]);
  });

  it("extracts printf specifiers by type", () => {
    expect(extractPlaceholders("%s scored %d points")).toEqual(["%d", "%s"]);
  });

  it("extracts python named printf", () => {
    expect(extractPlaceholders("Hello %(name)s")).toEqual(["name"]);
  });

  it("extracts leading-colon style without matching time", () => {
    expect(extractPlaceholders("Go to :path at 12:30")).toEqual([":path"]);
  });

  it("returns nothing for plain text", () => {
    expect(extractPlaceholders("Just words here.")).toEqual([]);
  });
});

describe("missingPlaceholders", () => {
  it("finds placeholders in a not present in b", () => {
    expect(missingPlaceholders(["amount", "name"], ["name"])).toEqual(["amount"]);
    expect(missingPlaceholders(["name"], ["name"])).toEqual([]);
  });
});
