/**
 * i18nlint — lint i18n/l10n translation files for missing keys, placeholder
 * mismatches, incomplete plural forms (CLDR-aware), HTML tag drift and
 * untranslated leftovers. Deterministic, local, no API key.
 *
 * This module is the programmatic API; see `cli.ts` for the command line.
 */

import { isKeyIgnored } from "./config.js";
import { DEFAULT_CONFIG } from "./config.js";
import { RULES_REGISTRY } from "./rules/index.js";
import { coverageOf, gradeFor, scoreLocale } from "./score.js";
import type {
  I18nlintConfig,
  Issue,
  LocaleData,
  LocaleReport,
  Report,
} from "./types.js";

export * from "./types.js";
export { DEFAULT_CONFIG, loadConfig, isKeyIgnored } from "./config.js";
export { loadLocales, discoverFiles } from "./load/discover.js";
export { parseLocaleFile } from "./load/parse.js";
export { flatten } from "./load/flatten.js";
export { extractPlaceholders } from "./placeholders.js";
export { requiredPluralCategories, isPluralMessage } from "./plural.js";
export { gradeFor } from "./score.js";
export { toJSON } from "./report/json.js";
export { toMarkdown } from "./report/markdown.js";

/** Pick the reference locale: explicit config, else "en", else most keys. */
export function pickReference(locales: LocaleData[], configured: string | null): LocaleData {
  if (locales.length === 0) throw new Error("no locales to lint.");
  if (configured) {
    const found = locales.find((l) => l.locale === configured);
    if (!found) {
      throw new Error(
        `reference locale "${configured}" not found (have: ${locales.map((l) => l.locale).join(", ")}).`,
      );
    }
    return found;
  }
  const en = locales.find((l) => l.locale.toLowerCase().split(/[-_]/)[0] === "en");
  if (en) return en;
  return [...locales].sort(
    (a, b) => Object.keys(b.messages).length - Object.keys(a.messages).length,
  )[0]!;
}

/** Run all enabled rules for a single locale against the reference. */
export function lintLocale(
  reference: LocaleData,
  target: LocaleData,
  config: I18nlintConfig = DEFAULT_CONFIG,
): LocaleReport {
  const isReference = target.source === reference.source;
  const issues: Issue[] = [];

  if (target.error) {
    issues.push({
      rule: "invalid-file",
      severity: "error",
      locale: target.locale,
      message: `Could not parse ${target.source}: ${target.error}`,
      fix: "Fix the JSON syntax so the file can be linted.",
    });
  }

  // Map the `untranslated` config knob onto the rule's severity.
  const effective: I18nlintConfig =
    config.untranslated === "off"
      ? config
      : {
          ...config,
          ruleSeverity: {
            untranslated: config.untranslated,
            ...config.ruleSeverity,
          },
        };

  const ctx = { reference, target, config: effective, isReference };
  for (const rule of RULES_REGISTRY) {
    if (effective.disableRules.includes(rule.id)) continue;
    if (rule.skipReference && isReference) continue;
    issues.push(...rule.run(ctx));
  }

  const referenceKeys = Object.keys(reference.messages).filter(
    (k) => !isKeyIgnored(k, config.ignoreKeys),
  ).length;
  const translatedKeys = isReference
    ? referenceKeys
    : Object.keys(reference.messages).filter(
        (k) =>
          !isKeyIgnored(k, config.ignoreKeys) &&
          target.messages[k] !== undefined &&
          target.messages[k]!.trim() !== "",
      ).length;
  const missingKeys = referenceKeys - translatedKeys;
  const coverage = coverageOf(referenceKeys, translatedKeys);
  const score = isReference
    ? scoreLocale(referenceKeys, referenceKeys, issues)
    : scoreLocale(referenceKeys, translatedKeys, issues);

  const counts = { error: 0, warning: 0, info: 0 };
  for (const i of issues) counts[i.severity]++;

  return {
    locale: target.locale,
    source: target.source,
    isReference,
    referenceKeys,
    translatedKeys,
    missingKeys: isReference ? 0 : missingKeys,
    coverage,
    score,
    grade: gradeFor(score),
    counts,
    issues,
  };
}

export interface LintOptions {
  config?: I18nlintConfig;
  version?: string;
  now?: Date;
}

/** Lint a set of loaded locales and assemble a full report. */
export function lint(locales: LocaleData[], options: LintOptions = {}): Report {
  const config = options.config ?? DEFAULT_CONFIG;
  const active = locales.filter((l) => !config.ignoreLocales.includes(l.locale));
  const reference = pickReference(active, config.reference);

  const reports = active
    .map((l) => lintLocale(reference, l, config))
    // Reference first, then by locale name.
    .sort((a, b) => Number(b.isReference) - Number(a.isReference) || a.locale.localeCompare(b.locale));

  const nonRef = reports.filter((r) => !r.isReference);
  const coverage = nonRef.length
    ? Math.round(nonRef.reduce((s, r) => s + r.coverage, 0) / nonRef.length)
    : 100;
  const score = nonRef.length
    ? Math.round(nonRef.reduce((s, r) => s + r.score, 0) / nonRef.length)
    : (reports[0]?.score ?? 100);

  const errors = reports.reduce((s, r) => s + r.counts.error, 0);
  const warnings = reports.reduce((s, r) => s + r.counts.warning, 0);
  const infos = reports.reduce((s, r) => s + r.counts.info, 0);

  return {
    tool: "i18nlint",
    version: options.version ?? "0.0.0",
    generatedAt: (options.now ?? new Date()).toISOString(),
    reference: reference.locale,
    summary: {
      locales: reports.length,
      referenceKeys: reports[0]?.referenceKeys ?? 0,
      coverage,
      score,
      grade: gradeFor(score),
      errors,
      warnings,
      infos,
    },
    locales: reports,
  };
}
