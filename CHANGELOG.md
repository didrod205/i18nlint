# Changelog

All notable changes are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/) and this project adheres to
[Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-05-31

### Added

- Initial public release.
- `scan` command: lint locale JSON files / directories against a reference locale.
- `report` command: re-render a saved JSON report as Markdown.
- `init` command: scaffold an `i18nlint.config.json`.
- Rules: missing keys, extra/orphan keys, empty values, placeholder mismatch,
  CLDR-aware incomplete plural forms, HTML tag mismatch, and untranslated
  (same-as-source) detection.
- Placeholder support for `{x}`, `{{x}}`, `%s`/`%d`/`%1$s`, `%(x)s`, and `:x`.
- Curated CLDR cardinal plural categories for 80+ languages.
- Per-locale coverage + correctness score with an A–F grade, plus an overall.
- JSON (`--json`) and Markdown (`--md`) export; colored console output.
- CI gates: `--min-coverage` and `--max-errors` (non-zero exit).
- Config file support: `reference`, `disableRules`, `ignoreKeys`,
  `ignoreLocales`, `untranslated`, `allowUntranslated`, `minCoverage`,
  `ruleSeverity`.
- Programmatic API: `lint`, `lintLocale`, `loadLocales`, `toJSON`, `toMarkdown`.
- ESM + CJS + TypeScript types.

[0.1.0]: https://github.com/didrod205/i18nlint/releases/tag/v0.1.0
