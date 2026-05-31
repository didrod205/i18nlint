/** Shared rule context, types, and helpers. */

import { isKeyIgnored } from "../config.js";
import type { I18nlintConfig, Issue, LocaleData, RuleId, Severity } from "../types.js";

export interface RuleContext {
  reference: LocaleData;
  target: LocaleData;
  config: I18nlintConfig;
  isReference: boolean;
}

export interface Rule {
  id: RuleId;
  /** Default severity (may be overridden per-config). */
  severity: Severity;
  /** Rules that only compare against a reference skip the reference itself. */
  skipReference: boolean;
  run(ctx: RuleContext): Issue[];
}

/** Resolve the effective severity for a rule given config overrides. */
export function severityOf(rule: Rule, config: I18nlintConfig): Severity {
  return config.ruleSeverity[rule.id] ?? rule.severity;
}

/** Build an Issue with the rule's resolved severity. */
export function makeIssue(
  rule: Rule,
  ctx: RuleContext,
  fields: { key?: string; message: string; detail?: string; fix?: string },
): Issue {
  return {
    rule: rule.id,
    severity: severityOf(rule, ctx.config),
    locale: ctx.target.locale,
    ...fields,
  };
}

/** Keys present in `data`, excluding ignored ones. */
export function keysOf(data: LocaleData, config: I18nlintConfig): string[] {
  return Object.keys(data.messages).filter((k) => !isKeyIgnored(k, config.ignoreKeys));
}

export function notIgnored(key: string, config: I18nlintConfig): boolean {
  return !isKeyIgnored(key, config.ignoreKeys);
}
