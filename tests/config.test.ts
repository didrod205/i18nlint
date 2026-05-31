import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_CONFIG, loadConfig, isKeyIgnored } from "../src/config.js";

function withTempDir(fn: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), "i18nlint-"));
  try {
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("loadConfig", () => {
  it("returns defaults when no config file is present", () => {
    withTempDir((dir) => {
      expect(loadConfig(undefined, dir)).toEqual(DEFAULT_CONFIG);
    });
  });

  it("deep-merges a config file over the defaults", () => {
    withTempDir((dir) => {
      writeFileSync(
        join(dir, "i18nlint.config.json"),
        JSON.stringify({ reference: "en", minCoverage: 95, ruleSeverity: { "extra-keys": "error" } }),
      );
      const cfg = loadConfig(undefined, dir);
      expect(cfg.reference).toBe("en");
      expect(cfg.minCoverage).toBe(95);
      expect(cfg.ruleSeverity["extra-keys"]).toBe("error");
      expect(cfg.untranslated).toBe(DEFAULT_CONFIG.untranslated);
    });
  });

  it("throws clear errors for bad JSON and missing explicit paths", () => {
    withTempDir((dir) => {
      const file = join(dir, "broken.json");
      writeFileSync(file, "{ nope ");
      expect(() => loadConfig(file, dir)).toThrow(/invalid JSON/);
      expect(() => loadConfig("nope.json", dir)).toThrow(/not found/);
    });
  });
});

describe("isKeyIgnored", () => {
  it("matches exact keys and trailing wildcards", () => {
    expect(isKeyIgnored("legacy.old", ["legacy.*"])).toBe(true);
    expect(isKeyIgnored("a.b", ["a.b"])).toBe(true);
    expect(isKeyIgnored("a.c", ["a.b"])).toBe(false);
    expect(isKeyIgnored("x", [])).toBe(false);
  });
});
