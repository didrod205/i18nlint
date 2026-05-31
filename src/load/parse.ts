/** Parse a locale file into a LocaleData model. */

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import type { LocaleData } from "../types.js";
import { flatten } from "./flatten.js";

/** Derive a locale code from a file path, e.g. "locales/pt-BR.json" → "pt-BR". */
export function localeFromPath(file: string): string {
  return basename(file).replace(/\.(json|jsonc)$/i, "");
}

/** Read + parse a single JSON locale file. Never throws — parse errors are
 * captured on the returned object so one bad file doesn't abort the run. */
export function parseLocaleFile(file: string): LocaleData {
  const locale = localeFromPath(file);
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    return { locale, source: file, messages: {}, nonString: [], error: (e as Error).message };
  }
  let data: unknown;
  try {
    data = JSON.parse(stripBom(text));
  } catch (e) {
    return {
      locale,
      source: file,
      messages: {},
      nonString: [],
      error: `invalid JSON: ${(e as Error).message}`,
    };
  }
  const { messages, nonString } = flatten(data);
  return { locale, source: file, messages, nonString };
}

function stripBom(s: string): string {
  return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s;
}
