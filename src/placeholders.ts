/**
 * Deterministic placeholder extraction. Supports the common interpolation
 * styles used across i18n libraries so a translation that drops or renames a
 * variable can be detected:
 *
 *   {name}          ICU / react-intl / Vue (single brace, incl. ICU args)
 *   {{name}}        i18next / Handlebars / Mustache (double brace)
 *   %s %d %1$s      printf (C / Java / gettext)
 *   %(name)s        Python named printf
 *   :name           Rails / named route style
 */

/** Returns a sorted, de-duplicated list of placeholder tokens in `value`. */
export function extractPlaceholders(value: string): string[] {
  const tokens = new Set<string>();
  let s = value;

  // {{ name }} — double brace first so the single-brace pass doesn't re-match.
  s = s.replace(/\{\{\s*([\w.$-]+)\s*\}\}/g, (_m, name: string) => {
    tokens.add(name);
    return " ";
  });

  // %(name)s — Python named printf.
  s = s.replace(/%\(([\w.$-]+)\)[sdifgeExXoc%]/g, (_m, name: string) => {
    tokens.add(name);
    return " ";
  });

  // %s %d %1$s — printf; normalize away positional index, keep the type.
  s = s.replace(/%(?:\d+\$)?([sdifgeExXoc])/g, (_m, type: string) => {
    tokens.add(`%${type}`);
    return " ";
  });

  // { name } or { name, type, ... } — ICU argument: capture the first
  // identifier after an opening brace (also covers nested plural/select args).
  const brace = /\{\s*([A-Za-z_][\w.$-]*)/g;
  let m: RegExpExecArray | null;
  while ((m = brace.exec(s))) {
    if (m[1]) tokens.add(m[1]);
  }

  // :name — leading-colon style (avoid matching "::" and time like 12:30).
  const colon = /(?:^|[^:\w]):([A-Za-z_]\w*)/g;
  while ((m = colon.exec(value))) {
    if (m[1]) tokens.add(`:${m[1]}`);
  }

  return [...tokens].sort();
}

/** Placeholders present in `a` but missing from `b`. */
export function missingPlaceholders(a: string[], b: string[]): string[] {
  const set = new Set(b);
  return a.filter((p) => !set.has(p));
}
