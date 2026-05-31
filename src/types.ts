/** Core types for i18nlint. */

export type Severity = "error" | "warning" | "info";

export type RuleId =
  | "invalid-file"
  | "missing-keys"
  | "extra-keys"
  | "empty-value"
  | "placeholder-mismatch"
  | "plural-incomplete"
  | "html-mismatch"
  | "untranslated";

export const RULES: RuleId[] = [
  "invalid-file",
  "missing-keys",
  "extra-keys",
  "empty-value",
  "placeholder-mismatch",
  "plural-incomplete",
  "html-mismatch",
  "untranslated",
];

export const RULE_LABELS: Record<RuleId, string> = {
  "invalid-file": "File could not be parsed",
  "missing-keys": "Missing keys",
  "extra-keys": "Extra (orphan) keys",
  "empty-value": "Empty values",
  "placeholder-mismatch": "Placeholder mismatch",
  "plural-incomplete": "Incomplete plural forms",
  "html-mismatch": "HTML tag mismatch",
  untranslated: "Untranslated (same as source)",
};

/** A single problem found in a locale. */
export interface Issue {
  rule: RuleId;
  severity: Severity;
  locale: string;
  /** Message key (dot-path), when the issue is about a specific entry. */
  key?: string;
  message: string;
  detail?: string;
  fix?: string;
}

/** Parsed contents of one locale file. */
export interface LocaleData {
  locale: string;
  source: string;
  /** Flattened dot-path -> string value (only string leaves). */
  messages: Record<string, string>;
  /** Non-string leaves (numbers, booleans, arrays) keyed by dot-path. */
  nonString: string[];
  error?: string;
}

export interface LocaleReport {
  locale: string;
  source: string;
  isReference: boolean;
  referenceKeys: number;
  translatedKeys: number;
  missingKeys: number;
  coverage: number;
  score: number;
  grade: string;
  counts: { error: number; warning: number; info: number };
  issues: Issue[];
}

export interface Report {
  tool: "i18nlint";
  version: string;
  generatedAt: string;
  reference: string;
  summary: {
    locales: number;
    referenceKeys: number;
    coverage: number;
    score: number;
    grade: string;
    errors: number;
    warnings: number;
    infos: number;
  };
  locales: LocaleReport[];
}

export interface I18nlintConfig {
  /** Reference locale code. `null` = auto-detect (prefer "en", else most keys). */
  reference: string | null;
  /** Rules to skip entirely. */
  disableRules: RuleId[];
  /** Keys (exact, or trailing-`*` wildcard) excluded from all rules. */
  ignoreKeys: string[];
  /** Locale codes to skip. */
  ignoreLocales: string[];
  /** Severity for the untranslated rule, or "off" to disable it. */
  untranslated: "off" | Severity;
  /** Keys allowed to be identical to the reference (brand names, etc.). */
  allowUntranslated: string[];
  /** CI gate: minimum overall coverage (0–100). */
  minCoverage: number;
  /** Per-rule severity overrides. */
  ruleSeverity: Partial<Record<RuleId, Severity>>;
}
