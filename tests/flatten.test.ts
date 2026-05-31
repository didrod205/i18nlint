import { describe, it, expect } from "vitest";
import { flatten } from "../src/load/flatten.js";

describe("flatten", () => {
  it("flattens nested objects into dot-paths", () => {
    const { messages } = flatten({ a: { b: { c: "x" } }, d: "y" });
    expect(messages).toEqual({ "a.b.c": "x", d: "y" });
  });

  it("records non-string leaves separately", () => {
    const { messages, nonString } = flatten({ ok: "s", n: 1, b: true, arr: [1, 2] });
    expect(messages).toEqual({ ok: "s" });
    expect(nonString.sort()).toEqual(["arr", "b", "n"]);
  });

  it("handles empty objects", () => {
    expect(flatten({}).messages).toEqual({});
  });
});
