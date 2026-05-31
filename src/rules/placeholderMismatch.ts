import { extractPlaceholders, missingPlaceholders } from "../placeholders.js";
import type { Issue } from "../types.js";
import { keysOf, makeIssue, type Rule, type RuleContext } from "./context.js";

/**
 * Placeholders (variables) must match between the reference and a translation.
 * A dropped variable renders blank; a renamed/extra one is undefined at runtime.
 */
export const placeholderMismatch: Rule = {
  id: "placeholder-mismatch",
  severity: "error",
  skipReference: true,
  run(ctx: RuleContext): Issue[] {
    const issues: Issue[] = [];
    for (const key of keysOf(ctx.target, ctx.config)) {
      const ref = ctx.reference.messages[key];
      const value = ctx.target.messages[key];
      if (ref === undefined || value === undefined) continue;

      const expected = extractPlaceholders(ref);
      const actual = extractPlaceholders(value);
      const missing = missingPlaceholders(expected, actual);
      const extra = missingPlaceholders(actual, expected);
      if (missing.length === 0 && extra.length === 0) continue;

      const parts: string[] = [];
      if (missing.length) parts.push(`missing ${fmt(missing)}`);
      if (extra.length) parts.push(`unexpected ${fmt(extra)}`);
      issues.push(
        makeIssue(this, ctx, {
          key,
          message: `Placeholder mismatch in "${key}" (${parts.join(", ")})`,
          detail: `Expected ${fmt(expected)}, found ${fmt(actual)}.`,
          fix: `Use exactly the reference placeholders ${fmt(expected)}.`,
        }),
      );
    }
    return issues;
  },
};

function fmt(list: string[]): string {
  return list.length ? list.map((p) => `\`${p}\``).join(", ") : "none";
}
