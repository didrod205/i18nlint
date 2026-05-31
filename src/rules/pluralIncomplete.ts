import {
  isPluralMessage,
  providedPluralCategories,
  requiredPluralCategories,
} from "../plural.js";
import type { Issue } from "../types.js";
import { keysOf, makeIssue, type Rule, type RuleContext } from "./context.js";

/**
 * ICU `plural` messages must provide every plural category the locale's
 * language requires (CLDR). e.g. Polish needs one/few/many/other; missing a
 * category produces grammatically wrong output for whole ranges of numbers.
 */
export const pluralIncomplete: Rule = {
  id: "plural-incomplete",
  severity: "error",
  skipReference: false,
  run(ctx: RuleContext): Issue[] {
    const issues: Issue[] = [];
    const required = requiredPluralCategories(ctx.target.locale);
    for (const key of keysOf(ctx.target, ctx.config)) {
      const value = ctx.target.messages[key];
      if (value === undefined || !isPluralMessage(value)) continue;

      const { categories } = providedPluralCategories(value);
      const missing = required.filter((c) => !categories.has(c));
      if (missing.length === 0) continue;

      issues.push(
        makeIssue(this, ctx, {
          key,
          message: `Incomplete plural in "${key}" — missing ${missing.map((c) => `\`${c}\``).join(", ")}`,
          detail: `${ctx.target.locale} requires ${required.join(", ")}; found ${[...categories].join(", ") || "none"}.`,
          fix: `Add the ${missing.join(", ")} plural branch(es) for ${ctx.target.locale}.`,
        }),
      );
    }
    return issues;
  },
};
