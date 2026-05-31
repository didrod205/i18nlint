/** Configuration loading & defaults. */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { I18nlintConfig } from "./types.js";

export const DEFAULT_CONFIG: I18nlintConfig = {
  reference: null,
  disableRules: [],
  ignoreKeys: [],
  ignoreLocales: [],
  untranslated: "info",
  allowUntranslated: [],
  minCoverage: 0,
  ruleSeverity: {},
};

export const CONFIG_FILENAMES = [
  "i18nlint.config.json",
  ".i18nlintrc.json",
  ".i18nlintrc",
];

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function deepMerge<T>(base: T, override: Partial<T>): T {
  const out = { ...base } as Record<string, unknown>;
  for (const [key, value] of Object.entries(override ?? {})) {
    const current = out[key];
    if (isPlainObject(value) && isPlainObject(current)) {
      out[key] = deepMerge(current, value as Record<string, unknown>);
    } else if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as T;
}

/** Load and merge a config file over the defaults. */
export function loadConfig(explicitPath?: string, cwd = process.cwd()): I18nlintConfig {
  let file: string | undefined = explicitPath ? resolve(cwd, explicitPath) : undefined;
  if (!file) {
    for (const name of CONFIG_FILENAMES) {
      const candidate = resolve(cwd, name);
      if (existsSync(candidate)) {
        file = candidate;
        break;
      }
    }
  }
  if (!file) return DEFAULT_CONFIG;
  if (!existsSync(file)) {
    throw new Error(`config file not found: ${file}`);
  }
  let parsed: Partial<I18nlintConfig>;
  try {
    parsed = JSON.parse(readFileSync(file, "utf8")) as Partial<I18nlintConfig>;
  } catch (e) {
    throw new Error(`invalid JSON in config ${file}: ${(e as Error).message}`);
  }
  return deepMerge(DEFAULT_CONFIG, parsed);
}

/** Is a key excluded by the ignoreKeys patterns (exact or trailing `*`). */
export function isKeyIgnored(key: string, patterns: string[]): boolean {
  for (const p of patterns) {
    if (p.endsWith("*")) {
      if (key.startsWith(p.slice(0, -1))) return true;
    } else if (key === p) {
      return true;
    }
  }
  return false;
}
