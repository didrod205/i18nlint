# i18nlint — Product & Launch Strategy

The strategy brief behind i18nlint, so the project can be maintained, marketed,
and grown by one person.

## 1. Idea & rationale

Every app that ships in more than one language maintains a pile of translation
JSON files. They drift constantly: a developer adds an English key and forgets
the other 12 locales; a translator renames a `{variable}`; nobody remembers that
Polish needs four plural forms. These bugs reach production as blank labels,
literal `{nom}` strings, and grammatically wrong sentences — real UX and brand
damage. i18nlint is a **deterministic CLI** that catches all of it locally, with
a coverage score you can gate a deploy on.

## 2. Competitor analysis

| Tool | Focus | Gap i18nlint fills |
| --- | --- | --- |
| **i18next-parser** | Extract keys from source | Doesn't validate placeholders/plurals across locales |
| **i18n-tasks (Ruby)** | Rails key health | Ruby-only; no ICU plural-category validation |
| **various `i18n-check` npm pkgs** | Missing/extra keys | No placeholder, CLDR plural, or HTML checks; no scoring |
| **FormatJS CLI** | Compile/extract react-intl | Build tooling, not a cross-locale linter with a report |
| **Lokalise / Crowdin / Phrase** | Hosted TMS | Paid, account-bound, data leaves your machine; overkill for a CI gate |

**White space:** a free, offline, dependency-light CLI that unifies key health
**+ placeholder integrity + CLDR plural completeness + HTML preservation** into
one gate-able score and report.

## 3. Differentiation

- **CLDR plural completeness** per language — the standout feature.
- **Placeholder integrity** across five interpolation styles.
- **Deterministic & local** — same files → same report; no key, no server.
- **Library-agnostic** — any JSON-based i18n setup (i18next, react-intl, vue-i18n…).
- **Transparent scoring** + JSON/Markdown reports for CI and humans.
- **Tiny dependency surface** (`cac`, `picocolors`) → trustworthy, maintainable.

## 4. Folder structure

```
i18nlint/
├─ src/
│  ├─ load/{discover,parse,flatten}.ts   # files -> flat dot-path messages
│  ├─ placeholders.ts                    # interpolation token extraction
│  ├─ plural.ts                          # CLDR cardinal categories
│  ├─ rules/                             # one module per rule + registry
│  ├─ score.ts                           # coverage + penalties -> grade
│  ├─ report/{json,markdown,console}.ts
│  ├─ config.ts, types.ts, index.ts, cli.ts
├─ tests/                                # vitest specs (31+)
├─ examples/locales/{en,ko,fr,pl}.json + config + sample reports
├─ .github/                             # CI, release, FUNDING, templates
└─ README.md, CONTRIBUTING.md, CHANGELOG.md, LICENSE, package.json, tsconfig.json
```

## 5. Source

Full TypeScript in `src/` (ESM+CJS via tsup), MIT-licensed. See README
"Programmatic API" and CONTRIBUTING "Adding a rule".

## 6. README

See [README.md](./README.md): one-liner, why-it-exists, features, install,
quick start, CLI usage, example result, config, 3 use cases, roadmap, FAQ,
contributing, license, sponsor (Lemon Squeezy), screenshot placeholder.

## 7. License

[MIT](./LICENSE).

## 8. GitHub topics

`i18n`, `l10n`, `internationalization`, `localization`, `translation`,
`locale`, `i18n-linter`, `translation-checker`, `missing-keys`, `icu`,
`pluralization`, `cldr`, `i18next`, `react-intl`, `cli`, `typescript`.

## 9. Product Hunt blurb

> **i18nlint — catch broken translations before your users do.**
> A free, local CLI that lints your locale files against a reference: missing
> keys, renamed `{variables}`, incomplete plural forms (it knows Polish needs
> four, Arabic six), dropped `<a>` tags, and untranslated leftovers — with a
> coverage score and JSON/Markdown reports. No API key, no server.
> `npx @didrod2539/i18nlint scan ./locales`. Gate CI with `--min-coverage 95`.

## 10. npm name

Package `@didrod2539/i18nlint`, bin `i18nlint`. Scoped to satisfy npm's
name-similarity policy while keeping the memorable `*lint` brand and the
high-intent `i18n` keyword. ESM+CJS+types.

## 11. SEO/keyword strategy

- **Primary:** i18n linter, l10n checker, translation file validator, missing
  translation keys, ICU plural checker, CLDR pluralization, i18next lint.
- **Long-tail:** "validate translation placeholders", "check plural forms per
  language", "find untranslated strings CLI", "translation CI gate".
- **Channels:** README (keyword-rich + FAQ answering real queries), npm
  keywords, GitHub topics, a dev.to post ("The 5 ways your translations break —
  and a linter that catches them"), Product Hunt, r/webdev, r/javascript, Show HN,
  i18n library Discords/discussions.
- **Content moat:** a per-language plural-rules explainer page that doubles as
  documentation and ranks for "language plural forms".

## 12. Monetization

- **Sponsorship via Lemon Squeezy only** (one-time/recurring) — FUNDING.yml +
  README. Funds: YAML/.properties support, source-key scanning, `--fix`, a PR
  GitHub Action, issue triage.
- **Future optional paid tier (never gates the OSS):** a hosted GitHub App that
  comments coverage on PRs and tracks translation health over time. CLI + library
  stay free and MIT forever.

## 13. Maintenance plan (one person)

- Each rule is an isolated pure function with its own test → low-risk changes.
- Plural data is declarative and CLDR-sourced; corrections are one-line PRs.
- CI matrix (Node 18/20/22) + example smoke test guards regressions.
- Tagged releases auto-publish via `release.yml`.
- Determinism + committed sample reports make output changes obvious in diffs.
