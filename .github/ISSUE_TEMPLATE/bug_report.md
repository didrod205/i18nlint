---
name: Bug report
about: A wrong or unexpected lint result
title: ""
labels: bug
assignees: ""
---

**What happened**
A clear description of the bug.

**Minimal reproduction**
The smallest locale snippet(s) that trigger it:

```json
// en.json (reference)
```

```json
// xx.json (translation)
```

```bash
i18nlint scan ...
```

**Expected vs actual**
What you expected, and what i18nlint reported (paste the rule id, e.g.
`plural-incomplete`).

**Environment**
- i18nlint version: (`i18nlint --version`)
- Node version: (`node -v`)
- OS:
