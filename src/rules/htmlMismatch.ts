import type { Issue } from "../types.js";
import { difference, extractTags } from "../utils/html.js";
import { keysOf, makeIssue, type Rule, type RuleContext } from "./context.js";

/**
 * Markup tags should be preserved across translations. A lost `<a>` breaks a
 * link; an unexpected tag can break layout or be an injection risk.
 */
export const htmlMismatch: Rule = {
  id: "html-mismatch",
  severity: "warning",
  skipReference: true,
  run(ctx: RuleContext): Issue[] {
    const issues: Issue[] = [];
    for (const key of keysOf(ctx.target, ctx.config)) {
      const ref = ctx.reference.messages[key];
      const value = ctx.target.messages[key];
      if (ref === undefined || value === undefined) continue;

      const refTags = extractTags(ref);
      const tags = extractTags(value);
      if (refTags.length === 0 && tags.length === 0) continue;

      const missing = difference(refTags, tags);
      const extra = difference(tags, refTags);
      if (missing.length === 0 && extra.length === 0) continue;

      const parts: string[] = [];
      if (missing.length) parts.push(`missing ${tagList(missing)}`);
      if (extra.length) parts.push(`unexpected ${tagList(extra)}`);
      issues.push(
        makeIssue(this, ctx, {
          key,
          message: `HTML tag mismatch in "${key}" (${parts.join(", ")})`,
          detail: `Reference tags: ${tagList(refTags) || "none"}; translation tags: ${tagList(tags) || "none"}.`,
          fix: `Keep the same markup tags as the reference (${tagList(refTags) || "none"}).`,
        }),
      );
    }
    return issues;
  },
};

function tagList(tags: string[]): string {
  return tags.map((t) => `<${t}>`).join(", ");
}
