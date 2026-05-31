import type { Issue } from "../types.js";
import { keysOf, makeIssue, notIgnored, type Rule, type RuleContext } from "./context.js";

/** Keys present in the reference but absent from a translation. */
export const missingKeys: Rule = {
  id: "missing-keys",
  severity: "error",
  skipReference: true,
  run(ctx: RuleContext): Issue[] {
    const issues: Issue[] = [];
    for (const key of keysOf(ctx.reference, ctx.config)) {
      if (!(key in ctx.target.messages) && notIgnored(key, ctx.config)) {
        issues.push(
          makeIssue(this, ctx, {
            key,
            message: `Missing key "${key}"`,
            detail: `Reference (${ctx.reference.locale}): "${truncate(ctx.reference.messages[key])}"`,
            fix: `Add "${key}" to ${ctx.target.locale}.`,
          }),
        );
      }
    }
    return issues;
  },
};

function truncate(s: string | undefined, n = 60): string {
  if (!s) return "";
  return s.length > n ? `${s.slice(0, n)}…` : s;
}
