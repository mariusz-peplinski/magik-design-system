/** Joins class names, skipping falsy values. Internal: components build their own `mg-*` lists. */
export function cx(...parts) {
    return parts.filter(Boolean).join(' ');
}
