/** Discover locale files from a list of paths (files or directories). */

import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { LocaleData } from "../types.js";
import { parseLocaleFile } from "./parse.js";

const LOCALE_FILE = /\.(json|jsonc)$/i;
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", "coverage"]);

function walk(dir: string, out: string[]): void {
  let entries: import("node:fs").Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      walk(full, out);
    } else if (entry.isFile() && LOCALE_FILE.test(entry.name)) {
      out.push(full);
    }
  }
}

/** Resolve targets into a de-duplicated, sorted list of locale file paths. */
export function discoverFiles(targets: string[]): string[] {
  const files: string[] = [];
  for (const target of targets) {
    let st: import("node:fs").Stats;
    try {
      st = statSync(target);
    } catch {
      throw new Error(`path not found: ${target}`);
    }
    if (st.isDirectory()) walk(target, files);
    else if (st.isFile()) files.push(target);
  }
  return [...new Set(files)].sort();
}

/** Discover + parse all locale files under the given targets. */
export function loadLocales(targets: string[]): LocaleData[] {
  const files = discoverFiles(targets);
  if (files.length === 0) {
    throw new Error("no locale files (*.json) found in the given path(s).");
  }
  return files.map(parseLocaleFile);
}
