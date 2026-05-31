# Contributing to i18nlint

Thanks for your interest! i18nlint is built so that **adding a check is small,
isolated, and testable**. Most contributions are a new rule or a new locale
format.

## Getting started

```bash
git clone https://github.com/didrod205/i18nlint.git
cd i18nlint
npm install
npm test            # vitest
npm run typecheck   # tsc --noEmit
npm run build       # tsup -> dist/
node dist/cli.js scan examples/locales
```

## Project layout

```
src/
  load/             # discover -> parse JSON -> flatten to dot-path keys
  placeholders.ts   # interpolation token extraction ({x}, {{x}}, %s, ...)
  plural.ts         # CLDR cardinal plural categories per language
  rules/            # one module per rule (the interesting part)
  score.ts          # coverage + correctness penalties -> score & grade
  report/           # json | markdown | console renderers
  config.ts         # defaults + config loading & merge
  index.ts          # programmatic API (lint, lintLocale)
  cli.ts            # cac CLI: scan / report / init
tests/              # vitest specs
examples/           # sample locales + config + generated reports
```

## Adding a rule

1. Create `src/rules/myRule.ts` exporting a `Rule`:

   ```ts
   import type { Issue } from "../types.js";
   import { keysOf, makeIssue, type Rule, type RuleContext } from "./context.js";

   export const myRule: Rule = {
     id: "my-rule",            // add to RuleId in types.ts + RULE_LABELS
     severity: "warning",
     skipReference: true,       // true if it only compares vs the reference
     run(ctx: RuleContext): Issue[] {
       const issues: Issue[] = [];
       for (const key of keysOf(ctx.target, ctx.config)) {
         // ... inspect ctx.target.messages[key] vs ctx.reference.messages[key]
       }
       return issues;
     },
   };
   ```

2. Register it in `src/rules/index.ts` (order = report order) and add the id to
   `RuleId`, `RULES`, and `RULE_LABELS` in `src/types.ts`.
3. Add a test in `tests/` with a tiny synthetic locale proving it fires (and
   doesn't fire on a clean input).

## Principles

- **Deterministic.** No randomness, no network, no time-dependent output. Same
  files must always produce the same report.
- **Nothing leaves the machine.** Never add telemetry or uploads.
- **Dependency-light.** Only `cac` (CLI) and `picocolors` (color) at runtime.
- **Actionable.** Every problem finding should carry a concrete `fix` message.
- **Conservative.** Prefer a missed edge case over a false positive; document
  any heuristic in code comments and the README "FAQ".

## Adding plural data

`src/plural.ts` holds a curated CLDR subset. To add or correct a language, cite
the [CLDR plural rules chart](https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html)
in your PR.

## Checklist before opening a PR

- [ ] `npm run typecheck` passes
- [ ] `npm test` passes (tests added for new behavior)
- [ ] New rules have stable ids and a `fix` message
- [ ] `CHANGELOG.md` updated for user-facing changes
- [ ] Regenerated `examples/sample-report.*` if output changed

This project follows the [Contributor Covenant](./CODE_OF_CONDUCT.md).
