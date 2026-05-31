/** Extract HTML/markup tag names from a translation string. */

const TAG = /<\/?\s*([a-zA-Z][\w-]*)/g;

/** Sorted, de-duplicated lowercase tag names found in the value. */
export function extractTags(value: string): string[] {
  const tags = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = TAG.exec(value))) {
    if (m[1]) tags.add(m[1].toLowerCase());
  }
  return [...tags].sort();
}

/** Items in `a` that are not in `b`. */
export function difference(a: string[], b: string[]): string[] {
  const set = new Set(b);
  return a.filter((x) => !set.has(x));
}
