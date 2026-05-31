import { extractPlaceholders } from "../placeholders.js";
import type { Issue } from "../types.js";
import { keysOf, makeIssue, type Rule, type RuleContext } from "./context.js";

const HAS_LETTER = /\p{L}/u;

/**
 * Values identical to the reference are often untranslated leftovers. Brand
 * names / short tokens can be allow-listed; placeholder-only strings are
 * skipped. Severity comes from `config.untranslated` ("off" disables it).
 */
export const untranslated: Rule = {
  id: "untranslated",
  severity: "info",
  skipReference: true,
  run(ctx: RuleContext): Issue[] {
    if (ctx.config.untranslated === "off") return [];
    const issues: Issue[] = [];
    const allow = new Set(ctx.config.allowUntranslated);
    for (const key of keysOf(ctx.target, ctx.config)) {
      if (allow.has(key)) continue;
      const ref = ctx.reference.messages[key];
      const value = ctx.target.messages[key];
      if (ref === undefined || value === undefined) continue;
      if (value.trim() !== ref.trim()) continue;
      if (value.trim().length <= 1 || !HAS_LETTER.test(value)) continue;
      // Skip strings that are entirely placeholder(s), e.g. "{name}".
      const stripped = stripPlaceholders(value, extractPlaceholders(value));
      if (!HAS_LETTER.test(stripped)) continue;

      issues.push(
        makeIssue(this, ctx, {
          key,
          message: `"${key}" looks untranslated (same as ${ctx.reference.locale})`,
          detail: `Value: "${truncate(value)}"`,
          fix: `Translate "${key}" for ${ctx.target.locale}, or add it to allowUntranslated.`,
        }),
      );
    }
    return issues;
  },
};

function stripPlaceholders(value: string, tokens: string[]): string {
  let s = value;
  for (const t of tokens) s = s.split(t).join(" ");
  return s.replace(/[{}%():#]/g, " ");
}

function truncate(s: string, n = 60): string {
  return s.length > n ? `${s.slice(0, n)}…` : s;
}
