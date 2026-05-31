/** Registry of all rules, in report order. */

import type { Rule } from "./context.js";
import { missingKeys } from "./missingKeys.js";
import { extraKeys } from "./extraKeys.js";
import { emptyValue } from "./emptyValue.js";
import { placeholderMismatch } from "./placeholderMismatch.js";
import { pluralIncomplete } from "./pluralIncomplete.js";
import { htmlMismatch } from "./htmlMismatch.js";
import { untranslated } from "./untranslated.js";

export const RULES_REGISTRY: Rule[] = [
  missingKeys,
  extraKeys,
  emptyValue,
  placeholderMismatch,
  pluralIncomplete,
  htmlMismatch,
  untranslated,
];

export type { Rule, RuleContext } from "./context.js";
