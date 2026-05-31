/**
 * CLDR cardinal plural categories per language.
 *
 * This is a curated subset of the Unicode CLDR cardinal plural rules. Each
 * language maps to the set of plural categories a complete ICU `plural`
 * message must provide. Languages not listed default to `["one", "other"]`
 * (by far the most common shape). `"other"` is always required by ICU.
 *
 * Source of truth: https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html
 */

export type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

export const PLURAL_CATEGORIES_ORDER: PluralCategory[] = [
  "zero",
  "one",
  "two",
  "few",
  "many",
  "other",
];

/** Languages with a single category (no grammatical plural distinction). */
const ONLY_OTHER = [
  "ja", "zh", "ko", "vi", "th", "id", "ms", "lo", "km", "my", "fa", "tr",
  "az", "kk", "ky", "uz", "hu", "yo", "ig", "to", "wo",
];

/** Languages with the common {one, other} shape. */
const ONE_OTHER = [
  "en", "de", "nl", "sv", "da", "nb", "nn", "no", "fi", "et", "es", "it",
  "pt", "ca", "el", "he", "bg", "af", "eu", "gl", "ur", "hi", "bn", "ka",
  "sq", "sw", "ta", "te", "ml", "kn", "mr", "ne", "si", "am", "fo", "is",
];

/** Per-language overrides for more complex systems. */
const COMPLEX: Record<string, PluralCategory[]> = {
  // West/East Slavic
  pl: ["one", "few", "many", "other"],
  ru: ["one", "few", "many", "other"],
  uk: ["one", "few", "many", "other"],
  be: ["one", "few", "many", "other"],
  hr: ["one", "few", "other"],
  sr: ["one", "few", "other"],
  bs: ["one", "few", "other"],
  cs: ["one", "few", "many", "other"],
  sk: ["one", "few", "many", "other"],
  lt: ["one", "few", "many", "other"],
  lv: ["zero", "one", "other"],
  // Romance with extra forms
  fr: ["one", "many", "other"],
  ro: ["one", "few", "other"],
  // Celtic
  ga: ["one", "two", "few", "many", "other"],
  gd: ["one", "two", "few", "other"],
  cy: ["zero", "one", "two", "few", "many", "other"],
  // Semitic
  ar: ["zero", "one", "two", "few", "many", "other"],
  // Other
  mt: ["one", "few", "many", "other"],
  sl: ["one", "two", "few", "other"],
  he: ["one", "two", "many", "other"],
};

/** Normalize "pt-BR" / "en_US" → "pt" / "en". */
export function baseLanguage(locale: string): string {
  return locale.toLowerCase().split(/[-_]/)[0] ?? locale.toLowerCase();
}

/** The required plural categories for a locale. */
export function requiredPluralCategories(locale: string): PluralCategory[] {
  const lang = baseLanguage(locale);
  if (COMPLEX[lang]) return COMPLEX[lang];
  if (ONLY_OTHER.includes(lang)) return ["other"];
  if (ONE_OTHER.includes(lang)) return ["one", "other"];
  return ["one", "other"];
}

const PLURAL_HEADER = /\{\s*[\w.$-]+\s*,\s*(?:plural|selectordinal)\s*,/i;

/** Does this ICU message use a `plural` (or `selectordinal`) argument? */
export function isPluralMessage(value: string): boolean {
  return PLURAL_HEADER.test(value);
}

/**
 * Categories actually provided in an ICU plural message. Explicit `=0`/`=1`
 * matches are reported separately; categorical branches are what CLDR cares
 * about. (Deterministic regex scan — see README "Caveats".)
 */
export function providedPluralCategories(value: string): {
  categories: Set<PluralCategory>;
  explicit: Set<number>;
} {
  const categories = new Set<PluralCategory>();
  const explicit = new Set<number>();
  const branch = /(?:^|[\s{,])(zero|one|two|few|many|other|=\d+)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = branch.exec(value))) {
    const sel = m[1];
    if (!sel) continue;
    if (sel.startsWith("=")) explicit.add(Number(sel.slice(1)));
    else categories.add(sel as PluralCategory);
  }
  return { categories, explicit };
}
