// Accent misuse, shared by magik/no-accent-misuse (JSX) and the stylelint rule magik/no-forbidden.
// Guidelines: the accent means "look here" (focus ring, current item, selection, the ^ mark, one
// highlight per view). It is never a status and never the fill of a button.
//
// What this can see: an accent token (--mg-accent, --mg-accent-NNN, --mg-accent-soft, --mg-focus)
// used as a background or fill where the surrounding names say "button", or as a colour where the
// surrounding names say "status" (success, error, warning…). What it cannot see: names that say
// neither, colours chosen at run time, or how many accent moments a whole view has.

/** var(--mg-accent…) or var(--mg-focus) in a value. */
export const ACCENT_REF = /var\(\s*--mg-(?:accent(?:-[\w-]+)?|focus)\s*[,)]/;

/** Words that make an element, class, selector or key a button. */
export const BUTTON_WORD = /(?:^|[^a-z])(?:btn|button|buttons|cta|submit)(?:$|[^a-z])|Button|Btn|Cta|Submit/;

/** Words that make an element, class, selector or key a status. */
export const STATUS_WORD = /(?:^|[^a-z])(?:success|succeeded|error|errors|danger|warning|warn|invalid|valid|failed|failure|fail|ok|done|status|alert|toast|critical|positive|negative|pending)(?:$|[^a-z])|Success|Error|Danger|Warning|Warn|Invalid|Failed|Failure|Status|Alert|Toast|Critical|Positive|Negative/;

const FILL_PROPS = new Set(['background', 'background-color', 'fill']);
const COLOR_PROPS = new Set(['color', 'background', 'background-color', 'border-color', 'border', 'border-left', 'border-left-color', 'border-inline-start', 'border-inline-start-color', 'outline-color', 'fill', 'stroke', 'text-decoration-color']);

/**
 * @param prop    kebab-case property
 * @param value   CSS value text
 * @param where   names around the declaration (element name, class names, selector, object keys…)
 * @returns 'buttonFill' | 'status' | null
 */
export function accentMisuse(prop, value, where) {
  if (!ACCENT_REF.test(value)) return null;
  const p = prop.toLowerCase();
  if (FILL_PROPS.has(p) && BUTTON_WORD.test(where)) return 'buttonFill';
  if (COLOR_PROPS.has(p) && STATUS_WORD.test(where)) return 'status';
  return null;
}

export const ACCENT_MESSAGES = {
  buttonFill: "Accent used as the fill of a button ('{{prop}}: {{value}}'). Magik never fills a button with the accent: the primary action is inverse ink. Render <Button variant=\"primary\"> (it draws var(--mg-ink) with var(--mg-bg) text), and keep the accent for focus, selection and the current item.",
  status: "Accent used as a status colour ('{{prop}}: {{value}}' on {{where}}). The accent means \"look here\", never success or error. Use the status tokens: var(--mg-ok), var(--mg-warn), var(--mg-danger), var(--mg-info), always with a glyph and a word (or render <Status>).",
  statusMap: "Accent mapped to the status '{{key}}'. The accent is never a status: map '{{key}}' to {{token}}, always with a glyph and a word.",
};

/** The status token for a status word. */
export function statusToken(word) {
  const w = word.toLowerCase();
  if (/success|succeeded|ok|done|valid|positive/.test(w) && !/invalid/.test(w)) return 'var(--mg-ok)';
  if (/warn|pending/.test(w)) return 'var(--mg-warn)';
  if (/error|danger|invalid|fail|critical|negative/.test(w)) return 'var(--mg-danger)';
  return 'var(--mg-info)';
}
