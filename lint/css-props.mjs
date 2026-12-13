// CSS property tables shared by the JSX rules and the stylelint rules (kebab-case names).

/** Properties whose value carries a colour (longhands and shorthands). */
export const COLOR_PROPS = new Set([
  'color', 'background', 'background-color', 'background-image',
  'border', 'border-color', 'border-top', 'border-right', 'border-bottom', 'border-left',
  'border-block', 'border-inline', 'border-block-start', 'border-block-end', 'border-inline-start', 'border-inline-end',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-block-color', 'border-inline-color', 'border-block-start-color', 'border-block-end-color',
  'border-inline-start-color', 'border-inline-end-color',
  'outline', 'outline-color', 'fill', 'stroke', 'caret-color', 'accent-color',
  'text-decoration', 'text-decoration-color', 'text-emphasis', 'text-emphasis-color',
  'column-rule', 'column-rule-color', 'box-shadow', 'text-shadow', 'filter',
  'stop-color', 'flood-color', 'lighting-color', 'scrollbar-color',
  '-webkit-text-fill-color', '-webkit-text-stroke', '-webkit-text-stroke-color', '-webkit-tap-highlight-color',
]);

/** Longhands whose whole value is one colour: any var() there must be a Magik token. */
export const COLOR_ONLY_PROPS = new Set([
  'color', 'background-color', 'border-color', 'border-top-color', 'border-right-color', 'border-bottom-color',
  'border-left-color', 'border-block-color', 'border-inline-color', 'border-block-start-color', 'border-block-end-color',
  'border-inline-start-color', 'border-inline-end-color', 'outline-color', 'fill', 'stroke', 'caret-color',
  'accent-color', 'text-decoration-color', 'text-emphasis-color', 'column-rule-color', 'stop-color', 'flood-color',
  'lighting-color', '-webkit-text-fill-color', '-webkit-text-stroke-color', '-webkit-tap-highlight-color',
]);

/** Shorthands that may carry a colour among other parts. */
export const COLOR_SHORTHANDS = new Set([
  'background', 'border', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-block', 'border-inline',
  'border-block-start', 'border-block-end', 'border-inline-start', 'border-inline-end', 'outline', 'text-decoration',
  'text-emphasis', 'column-rule', '-webkit-text-stroke',
]);

export const RADIUS_PROPS = new Set([
  'border-radius', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius',
  'border-bottom-right-radius', 'border-start-start-radius', 'border-start-end-radius', 'border-end-start-radius',
  'border-end-end-radius',
]);

/** Global keywords allowed for any property. */
export const GLOBAL_KEYWORDS = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

/** Every property one of the Magik rules looks at; a string with `prop: value` for one of these "looks like CSS". */
export const WATCHED_PROPS = new Set([
  ...COLOR_PROPS, ...RADIUS_PROPS,
  'font', 'font-family', 'font-size', 'z-index', 'transition', 'transition-property', 'transition-duration',
  'transition-timing-function', 'transition-delay', '-webkit-transition', 'animation-duration', 'animation-timing-function',
  'backdrop-filter', '-webkit-backdrop-filter', '-webkit-box-shadow', '-moz-box-shadow', 'mask', 'mask-image',
  'border-image', 'border-image-source', 'list-style-image',
]);

/** `backgroundColor` -> `background-color`, `WebkitTextFillColor` -> `-webkit-text-fill-color`; `--x` stays. */
export function toKebab(key) {
  if (key.startsWith('--')) return key;
  if (key.includes('-')) return key.toLowerCase();
  const k = key.replace(/^(Webkit|Moz|ms|O)(?=[A-Z])/, (m) => `-${m.toLowerCase()}`);
  return k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

/**
 * Declarations in a string that looks like CSS: `prop: value` pairs whose property is watched
 * (or a custom property), separated by `;`, `{` or `}`. Property names must be lowercase, so prose
 * such as "Background: we started" is not taken for CSS.
 * @returns {{ prop: string, value: string, valueIndex: number }[]}
 */
export function cssDeclarations(text) {
  const out = [];
  const re = /(?:^|[;{}\s])(--[\w-]+|-?[a-z][a-z-]*)\s*:\s*([^;{}]*)/g;
  for (const m of text.matchAll(re)) {
    const prop = m[1];
    if (!prop.startsWith('--') && !WATCHED_PROPS.has(prop)) continue;
    const value = m[2].replace(/\s+$/, '');
    if (!value) continue;
    const valueIndex = m.index + m[0].length - m[2].length;
    out.push({ prop, value, valueIndex });
  }
  return out;
}
