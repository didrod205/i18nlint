import type { Issue } from "../types.js";
import { keysOf, makeIssue, type Rule, type RuleContext } from "./context.js";

/** Keys that exist but whose value is empty / whitespace-only. */
export const emptyValue: Rule = {
  id: "empty-value",
  severity: "warning",
  skipReference: false,
  run(ctx: RuleContext): Issue[] {
    const issues: Issue[] = [];
    for (const key of keysOf(ctx.target, ctx.config)) {
      const value = ctx.target.messages[key];
      if (value !== undefined && value.trim() === "") {
        issues.push(
          makeIssue(this, ctx, {
            key,
            message: `Empty value for "${key}"`,
            fix: `Provide a translation for "${key}", or remove the key.`,
          }),
        );
      }
    }
    return issues;
  },
};
