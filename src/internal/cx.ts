/** Joins class names, skipping falsy values. Internal: components build their own `mg-*` lists. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
