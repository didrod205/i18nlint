import type { Issue } from "../types.js";
import { keysOf, makeIssue, type Rule, type RuleContext } from "./context.js";

/** Keys in a translation that don't exist in the reference (orphans). */
export const extraKeys: Rule = {
  id: "extra-keys",
  severity: "warning",
  skipReference: true,
  run(ctx: RuleContext): Issue[] {
    const issues: Issue[] = [];
    for (const key of keysOf(ctx.target, ctx.config)) {
      if (!(key in ctx.reference.messages)) {
        issues.push(
          makeIssue(this, ctx, {
            key,
            message: `Orphan key "${key}" not in reference`,
            fix: `Remove "${key}" from ${ctx.target.locale}, or add it to ${ctx.reference.locale} if it's still used.`,
          }),
        );
      }
    }
    return issues;
  },
};
