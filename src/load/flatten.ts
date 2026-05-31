/** Flatten a nested message object into dot-path keys. */

export interface FlatResult {
  messages: Record<string, string>;
  nonString: string[];
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Flatten nested translation objects into `{ "a.b.c": "value" }`. Only string
 * leaves go into `messages`; any other leaf (number, boolean, array, null) is
 * recorded in `nonString` so it can be flagged.
 */
export function flatten(input: unknown): FlatResult {
  const messages: Record<string, string> = {};
  const nonString: string[] = [];

  const walk = (node: unknown, prefix: string): void => {
    if (typeof node === "string") {
      messages[prefix] = node;
      return;
    }
    if (isPlainObject(node)) {
      for (const [k, v] of Object.entries(node)) {
        const key = prefix ? `${prefix}.${k}` : k;
        walk(v, key);
      }
      return;
    }
    // Leaf that isn't a string or object.
    if (prefix) nonString.push(prefix);
  };

  walk(input, "");
  return { messages, nonString };
}
