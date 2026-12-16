// What a single CSS declaration does wrong against the Magik guidelines, shared by the JSX rule
// magik/no-forbidden-style and the stylelint rules magik/no-forbidden, magik/only-tokens and
// magik/no-ds-override, so CSS files and inline styles get the same verdicts and the same words.
// Values are parsed with postcss-value-parser, not regular expressions.
//
// Colours are not checked here (lint/colors.mjs, magik/no-raw-color, magik/only-tokens).

import valueParser from 'postcss-value-parser';
import { ADJUSTABLE } from './data.mjs';
import { GLOBAL_KEYWORDS, RADIUS_PROPS } from './css-props.mjs';

/**
 * Message templates by kind. `category` says which rule reports it in stylelint:
 * forbidden -> magik/no-forbidden, token -> magik/only-tokens, redeclare -> magik/no-ds-override.
 */
export const KINDS = {
  shadow: {
    category: 'forbidden',
    text: "Forbidden: '{{prop}}: {{value}}'. Magik has no shadows or glow; depth is a surface tone plus a 1px line. Use background: var(--mg-raised) with border: var(--mg-line-w) solid var(--mg-line), or remove it ('{{prop}}: none').",
  },
  gradient: {
    category: 'forbidden',
    text: "Forbidden: {{value}}() in '{{prop}}'. Magik has no gradients; use one flat surface token (var(--mg-panel), var(--mg-raised)) and a 1px var(--mg-line) where a separation is needed.",
  },
  blur: {
    category: 'forbidden',
    text: "Forbidden: '{{prop}}: {{value}}'. No blur, glassmorphism or translucency in Magik; use an opaque surface token (var(--mg-raised)). The only translucent layer is the dialog scrim, which <Dialog> draws for you.",
  },
  radius: {
    category: 'forbidden',
    text: "Forbidden: '{{prop}}: {{value}}'. Nothing in Magik is rounder than 4px: no pills, no round avatars as decoration. Use var(--mg-radius-control) (3px) on controls, var(--mg-radius-panel) (4px) on panels and dialogs, var(--mg-radius-mark) (2px) on small marks, or 0.",
  },
  radiusToken: {
    category: 'token',
    text: "Literal radius '{{value}}' in '{{prop}}': use the token{{hint}}: var(--mg-radius-control) (3px) for controls, var(--mg-radius-panel) (4px) for panels, var(--mg-radius-mark) (2px) for small marks.",
  },
  transitionAll: {
    category: 'forbidden',
    text: "Forbidden: '{{prop}}: {{value}}' animates every property ('all', or no property named, which means all). Name the properties: transition: background-color var(--mg-dur-base) var(--mg-ease), border-color var(--mg-dur-base) var(--mg-ease).",
  },
  duration: {
    category: 'token',
    text: "Literal duration '{{value}}' in '{{prop}}': use var(--mg-dur-fast) (140ms), var(--mg-dur-base) (180ms) or var(--mg-dur-slow) (240ms). Magik motion stays within 140–240ms.",
  },
  easing: {
    category: 'token',
    text: "Literal easing '{{value}}' in '{{prop}}': use var(--mg-ease) (or var(--mg-ease-out) for things that enter). linear and steps() are fine for progress and frame animation.",
  },
  spring: {
    category: 'forbidden',
    text: "Forbidden: '{{value}}' in '{{prop}}' overshoots (a y value outside 0–1): no bouncy springs in Magik. Use var(--mg-ease).",
  },
  fontFamily: {
    category: 'token',
    text: "Font family '{{value}}' in '{{prop}}': Magik has two voices. Use var(--mg-font-sans) for words (labels, buttons, prose) and var(--mg-font-mono) for what is measured (IDs, numbers, code). Never another family.",
  },
  fontSize: {
    category: 'token',
    text: "Literal font size '{{value}}' in '{{prop}}': set a whole step of the type scale, size and line height together{{hint}}. A size token alone (var(--mg-text-*)) needs the var(--mg-leading-*) of its step in the same rule.",
  },
  fontSizeFamily: {
    category: 'token',
    text: "{{token}}{{px}} is not a type size, and '{{prop}}: {{value}}' takes it as one. Set a whole step of the type scale, size and line height together{{hint}}. A size token alone (var(--mg-text-*)) needs the line height of its step in the same rule (var(--mg-leading-*), `npx magik tokens leading`).",
  },
  fontToken: {
    category: 'token',
    text: "'{{prop}}: {{value}}' is not a font: the shorthand needs at least a size and a family, and {{token}} is one value, so the browser drops the whole declaration{{hint}}.",
  },
  fontWeight: {
    category: 'token',
    text: "Literal font weight '{{value}}' in '{{prop}}': use var(--mg-weight-regular) (400), var(--mg-weight-medium) (500) or var(--mg-weight-semibold) (600){{hint}}. Magik has no bold: 600 is its heaviest weight, and emphasis comes from size and space.",
  },
  lineHeight: {
    category: 'token',
    text: "Literal line height '{{value}}' in '{{prop}}': set a whole step of the type scale, size and line height together: <Text variant=\"…\">, or in CSS font: var(--mg-type-…) with the letter-spacing its token names (`npx magik tokens type`). Beside a size token, use the --mg-leading-* token that pairs with it{{hint}} (var(--mg-leading-ui) with --mg-text-ui, var(--mg-leading-title) with --mg-text-title…). 'normal', 1 and 0 are fine.",
  },
  zIndex: {
    category: 'token',
    text: "Literal z-index {{value}} in '{{prop}}': layers above the page use var(--mg-z-menu) (30) for menus and popovers or var(--mg-z-toast) (60) for toasts. Small local values (below {{min}}) are fine for stacking inside one component.",
  },
  redeclareFixed: {
    category: 'redeclare',
    text: "Do not re-declare --{{name}}: it is a Fixed Magik token, and changing it changes the brand (and every component that reads it). Only density and spacing tokens may be re-declared on your root: {{adjustable}}.",
  },
  redeclareUnknown: {
    category: 'redeclare',
    text: "Do not declare --{{name}}: the --mg- prefix belongs to Magik and this token does not exist. Name your own custom properties with your own prefix (--app-…), and never use them for colours.",
  },
  adjustableRange: {
    category: 'redeclare',
    text: "--{{name}}: {{value}} is outside its Adjustable range {{min}}–{{max}}px ({{guideline}}). Pick a value inside the range.",
  },
  adjustableUnit: {
    category: 'redeclare',
    text: "--{{name}}: {{value}} must be a px length (range {{min}}–{{max}}px, {{guideline}}), or another var(--mg-*) token.",
  },
};

/** Fill a template's {{placeholders}}. */
export function render(kind, data) {
  return KINDS[kind].text.replace(/\{\{(\w+)\}\}/g, (_, k) => (data[k] === undefined ? '' : String(data[k])));
}

const SHADOW_PROPS = new Set(['box-shadow', 'text-shadow', '-webkit-box-shadow', '-moz-box-shadow']);
const BACKDROP_PROPS = new Set(['backdrop-filter', '-webkit-backdrop-filter']);
const TRANSITION_PROPS = new Set(['transition', '-webkit-transition']);
const DURATION_PROPS = new Set(['transition-duration', 'transition-delay', 'animation-duration']);
const EASING_PROPS = new Set(['transition-timing-function', 'animation-timing-function']);
const GRADIENT = /^(?:-webkit-|-moz-|-o-)?(?:repeating-)?(?:linear|radial|conic)-gradient$/i;
const TIMING_KEYWORDS = new Set(['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'step-start', 'step-end']);
const EASING_FLAGGED = new Set(['ease', 'ease-in', 'ease-out', 'ease-in-out']);
const GENERIC_FAMILIES = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong']);
const SYSTEM_FONTS = new Set(['caption', 'icon', 'menu', 'message-box', 'small-caption', 'status-bar']);

const isMgVar = (n) => n.type === 'function' && n.value.toLowerCase() === 'var' && /^--mg-/.test(n.nodes.find((x) => x.type === 'word')?.value ?? '');
const isVar = (n) => n.type === 'function' && n.value.toLowerCase() === 'var';
const isGlobal = (v) => GLOBAL_KEYWORDS.has(v.trim().toLowerCase());

/** Split top-level nodes by commas. */
function segments(nodes) {
  const out = [[]];
  for (const n of nodes) {
    if (n.type === 'div' && n.value === ',') out.push([]);
    else if (n.type !== 'space' && n.type !== 'comment') out[out.length - 1].push(n);
  }
  return out;
}

/** px for a length word, or undefined. rem/em count as 16px. */
function px(word) {
  const u = valueParser.unit(word);
  if (!u) return undefined;
  const n = Number(u.number);
  const unit = u.unit.toLowerCase();
  if (unit === 'px' || (unit === '' && n === 0)) return n;
  if (unit === 'rem' || unit === 'em') return n * 16;
  if (unit === 'pt') return (n * 4) / 3;
  return undefined;
}

function ms(word) {
  const u = valueParser.unit(word);
  if (!u) return undefined;
  const unit = u.unit.toLowerCase();
  if (unit === 'ms') return Number(u.number);
  if (unit === 's') return Number(u.number) * 1000;
  return undefined;
}

/** Magik text-* tokens with px sizes: [{name, px}]. */
function textScale(data) {
  const out = [];
  for (const [name, list] of data?.tokenValues ?? []) {
    if (!/^mg-text-/.test(name) || /ornament|display|hero/.test(name)) continue;
    const v = /^([\d.]+)px$/.exec(list[0]?.value ?? '');
    if (v) out.push({ name, px: Number(v[1]) });
  }
  return out;
}

/** Magik tokens of one family with a plain numeric (or px) value: [{name, n}]. */
function numericTokens(data, family, unit = '') {
  const out = [];
  const re = new RegExp(`^([\\d.]+)${unit}$`);
  for (const [name, list] of data?.tokenValues ?? []) {
    if (!name.startsWith(family)) continue;
    const v = re.exec(list[0]?.value ?? '');
    if (v) out.push({ name, n: Number(v[1]) });
  }
  return out;
}
/** The first value of a token (`mg-space-6` -> `32px`), or undefined. */
function tokenValue(data, name) {
  for (const [n, list] of data?.tokenValues ?? []) if (n === name) return list[0]?.value;
  return undefined;
}

/**
 * The type-scale steps (--mg-type-*) that set the size token `size` (`mg-text-title`): the step of
 * the same name first ([title, readout] for mg-text-title).
 * @returns {{ name: string, size?: string, family?: string, mono: boolean, letterSpacing?: string }[]}
 */
export function stepsForSize(size, data) {
  const same = size.replace(/^mg-text-/, 'mg-type-');
  return [...(data?.typeSteps ?? new Map())]
    .filter(([, st]) => st.size === size)
    .map(([name, st]) => ({ name, ...st }))
    .sort((a, b) => Number(b.name === same) - Number(a.name === same) || a.name.localeCompare(b.name));
}

/** How to set one step: `<Text variant="title">, or font: var(--mg-type-title) with letter-spacing: var(--mg-tracking-title)`. */
function stepFix(st) {
  const spacing = st.letterSpacing ? `letter-spacing: ${st.letterSpacing}` : 'the letter-spacing its token names';
  return `<Text variant="${st.name.replace(/^mg-type-/, '')}">, or font: var(--${st.name}) with ${spacing}${st.mono ? ' and, after it, font-variant-numeric: tabular-nums' : ''}`;
}

/**
 * The steps to offer for the size token `size`, in words, or '' when no step has that size:
 * "<Text variant="title">, or font: var(--mg-type-title) with …; in Mono, <Text variant="readout">, …".
 */
export function stepAdvice(size, data) {
  const [first, ...rest] = stepsForSize(size, data);
  if (!first) return '';
  return [stepFix(first), ...rest.map((st) => `in ${st.mono ? 'Mono' : 'Sans'}, ${stepFix(st)}`)].join('; ');
}

/** The size tokens that have a step: [{name, px}] (for the nearest step to a literal size). */
function stepScale(data) {
  const sizes = new Set([...(data?.typeSteps ?? new Map()).values()].map((st) => st.size));
  return textScale(data).filter((x) => sizes.has(x.name));
}

/** The hint for a size of `asPx` pixels: the nearest step and how to set it, or the nearest size token. */
function sizeHint(asPx, data) {
  const general = ': <Text variant="…">, or in CSS font: var(--mg-type-…) with the letter-spacing its token names (`npx magik tokens type`)';
  if (asPx === undefined) return general;
  const steps = stepScale(data);
  const list = steps.length ? steps : textScale(data);
  if (!list.length) return general;
  const best = list.reduce((a, b) => (Math.abs(b.px - asPx) < Math.abs(a.px - asPx) ? b : a));
  const advice = stepAdvice(best.name, data);
  const at = Math.round(asPx * 10) / 10;
  return advice
    ? `; the nearest step to ${at}px is ${best.name.replace(/^mg-text-/, '')} (${best.px}px): ${advice}`
    : `; the nearest step to ${at}px is var(--${best.name}) (${best.px}px)`;
}

/** Tokens and component parameters that are font sizes: the type scale, the ASCII size, --mg-glyphs-size… */
const isSizeToken = (name, data) => /^mg-text-/.test(name) || /^mg-ascii-size/.test(name) || Boolean(data?.internalProps?.has(name));

const nearest = (list, n) => list.reduce((a, b) => (Math.abs(b.n - n) < Math.abs(a.n - n) ? b : a));

function minZ(data) {
  let min = Infinity;
  for (const [name, list] of data?.tokenValues ?? []) if (/^mg-z-/.test(name)) for (const { value } of list) if (/^\d+$/.test(value)) min = Math.min(min, Number(value));
  return Number.isFinite(min) ? min : 30;
}

/**
 * Findings for one declaration. `prop` is kebab-case (custom properties keep their `--`), `value`
 * the CSS value text (a number from JSX must be passed as `${n}px` where React would add px).
 * @returns {{ kind: string, category: string, needle: string, message: string, data: object }[]}
 */
export function checkDeclaration(prop, value, data) {
  const out = [];
  const p = prop.toLowerCase();
  const v = String(value).trim();
  if (!v) return out;
  const add = (kind, needle, extra = {}) => {
    const d = { prop, value: needle, ...extra };
    out.push({ kind, category: KINDS[kind].category, needle, message: render(kind, d), data: d });
  };

  // custom properties: re-declaring Magik tokens
  if (p.startsWith('--')) {
    if (!p.startsWith('--mg-')) return out;
    const name = p.slice(2);
    const adj = ADJUSTABLE.find((a) => a.token === name);
    const adjustable = ADJUSTABLE.filter((a) => !a.inferred || a.token.startsWith('mg-control')).map((a) => `--${a.token} (${a.min}–${a.max}px)`).join(', ');
    if (!adj) {
      // component parameters (--mg-progress, --mg-glyphs-size…) are set by components or documented as hooks
      if (data?.internalProps?.has(name)) return out;
      if (data?.tokenNames?.has(name)) add('redeclareFixed', p, { name, adjustable });
      else add('redeclareUnknown', p, { name });
      return out;
    }
    const nodes = valueParser(v).nodes.filter((n) => n.type !== 'space' && n.type !== 'comment');
    if (nodes.length === 1 && isMgVar(nodes[0])) return out;
    const u = nodes.length === 1 && nodes[0].type === 'word' ? valueParser.unit(nodes[0].value) : false;
    const base = { name, min: adj.min, max: adj.max, guideline: adj.guideline };
    if (!u || u.unit.toLowerCase() !== 'px') add('adjustableUnit', v, base);
    else if (Number(u.number) < adj.min || Number(u.number) > adj.max) add('adjustableRange', v, base);
    return out;
  }

  if (isGlobal(v)) return out;
  const parsed = valueParser(v);
  const top = parsed.nodes;

  // gradients anywhere (background, background-image, border-image, mask-image, list-style…)
  valueParser.walk(top, (n) => {
    if (n.type === 'function' && GRADIENT.test(n.value)) add('gradient', n.value);
  });

  if (SHADOW_PROPS.has(p)) {
    if (v.toLowerCase() !== 'none') add('shadow', v);
    return out;
  }
  if (BACKDROP_PROPS.has(p)) {
    if (v.toLowerCase() !== 'none') add('blur', v);
    return out;
  }
  if (p === 'filter') {
    valueParser.walk(top, (n) => {
      if (n.type !== 'function') return;
      const f = n.value.toLowerCase();
      if (f === 'blur') add('blur', valueParser.stringify(n));
      if (f === 'drop-shadow') add('shadow', valueParser.stringify(n));
    });
    return out;
  }

  if (RADIUS_PROPS.has(p)) {
    let forbidden = false;
    const small = [];
    for (const n of top) {
      if (n.type !== 'word') continue;
      const u = valueParser.unit(n.value);
      if (!u) continue;
      const num = Number(u.number);
      const unit = u.unit.toLowerCase();
      if (num === 0) continue;
      const asPx = px(n.value);
      if (unit === '%' || /^(vw|vh|vmin|vmax|svh|lvh|dvh|cqw|cqh)$/.test(unit) || (asPx !== undefined && asPx > 4)) forbidden = true;
      else if (asPx !== undefined) small.push(asPx);
    }
    if (forbidden) add('radius', v);
    else if (small.length) {
      const token = { 2: 'var(--mg-radius-mark)', 3: 'var(--mg-radius-control)', 4: 'var(--mg-radius-panel)' }[small[0]];
      add('radiusToken', v, { hint: token ? ` ${token}` : '' });
    }
    return out;
  }

  if (TRANSITION_PROPS.has(p) || p === 'transition-property') {
    for (const seg of segments(top)) {
      if (!seg.length) continue;
      // the property names in this transition: words that are not times, easings or numbers
      const names = seg.filter((n) => n.type === 'word' && ms(n.value) === undefined && !TIMING_KEYWORDS.has(n.value.toLowerCase()) && !['normal', 'allow-discrete'].includes(n.value.toLowerCase()) && !/^[\d.]+$/.test(n.value));
      if (names.some((n) => n.value.toLowerCase() === 'none')) continue;
      // `all`, or a shorthand with no property at all (`transition: 200ms ease`), animates everything
      if (names.some((n) => n.value.toLowerCase() === 'all') || (p !== 'transition-property' && names.length === 0)) {
        add('transitionAll', v.slice(seg[0].sourceIndex, seg[seg.length - 1].sourceEndIndex ?? v.length));
      }
    }
    if (p === 'transition-property') return out;
  }

  if (TRANSITION_PROPS.has(p) || DURATION_PROPS.has(p) || EASING_PROPS.has(p)) {
    for (const n of top) {
      if (n.type === 'word') {
        const t = ms(n.value);
        if (t !== undefined && t !== 0 && (TRANSITION_PROPS.has(p) || DURATION_PROPS.has(p))) add('duration', n.value);
        if (EASING_FLAGGED.has(n.value.toLowerCase())) add('easing', n.value);
      } else if (n.type === 'function' && n.value.toLowerCase() === 'cubic-bezier') {
        const nums = n.nodes.filter((x) => x.type === 'word').map((x) => Number(x.value));
        const text = valueParser.stringify(n);
        if (nums.length === 4 && (nums[1] < 0 || nums[1] > 1 || nums[3] < 0 || nums[3] > 1)) add('spring', text);
        else add('easing', text);
      }
    }
    return out;
  }

  if (p === 'font-family') {
    const onlyMg = top.filter((n) => n.type !== 'space' && n.type !== 'div' && n.type !== 'comment').every((n) => isMgVar(n));
    if (!onlyMg) add('fontFamily', v);
    return out;
  }
  if (p === 'font') {
    // one Magik token that is not a step is not a font (font: var(--mg-text-title)): the browser drops it
    const parts = top.filter((n) => n.type !== 'space' && n.type !== 'comment');
    if (parts.length === 1 && isVar(parts[0])) {
      const name = (parts[0].nodes.find((x) => x.type === 'word')?.value ?? '').slice(2);
      const isStep = data?.typeSteps?.size ? data.typeSteps.has(name) : /^mg-type-/.test(name);
      if (name.startsWith('mg-') && data?.tokenNames?.has(name) && !isStep) {
        const advice = /^mg-text-/.test(name) ? stepAdvice(name, data) : '';
        add('fontToken', v, {
          token: `--${name}`,
          hint: advice
            ? `. Set the whole step: ${advice}`
            : '. Set a whole step of the type scale: <Text variant="…">, or font: var(--mg-type-…) (`npx magik tokens type`); or put the token in the one property it is for (font-size, font-weight, font-family, line-height)',
        });
        return out;
      }
    }
    let mg = false;
    let family = false;
    valueParser.walk(top, (n) => {
      if (isMgVar(n) && /--mg-font-/.test(valueParser.stringify(n))) mg = true;
      if (n.type === 'string' || (n.type === 'word' && GENERIC_FAMILIES.has(n.value.toLowerCase()))) family = true;
      return !isVar(n);
    });
    if (family && !mg && !SYSTEM_FONTS.has(v.toLowerCase())) add('fontFamily', v);
    return out;
  }

  if (p === 'font-size') {
    for (const n of top) {
      if (n.type !== 'word') continue;
      const u = valueParser.unit(n.value);
      if (!u) continue;
      const unit = u.unit.toLowerCase();
      const num = Number(u.number);
      if ((unit === 'em' && num === 1) || (unit === '%' && num === 100)) continue;
      const asPx = px(n.value) ?? (unit === '%' ? (num / 100) * 16 : undefined);
      if (asPx === undefined && !['px', 'rem', 'em', 'pt', '%', 'vw', 'vh', 'cqi', 'ch'].includes(unit)) continue;
      add('fontSize', n.value, { hint: sizeHint(asPx, data) });
    }
    // A token of another family (spacing, control height, layout width) is a token, so the check
    // above passes it, and it renders as type of that many pixels on the inherited lines. Own
    // custom properties cannot be judged here; a value that starts from a size token
    // (calc(var(--mg-text-ui) + var(--mg-space-1))) is left alone.
    const others = [];
    let sized = false;
    valueParser.walk(top, (n) => {
      if (!isVar(n)) return undefined;
      const name = (n.nodes.find((x) => x.type === 'word')?.value ?? '').slice(2);
      if (!name.startsWith('mg-') || isSizeToken(name, data)) sized = true;
      else if (data?.tokenNames?.has(name)) others.push({ name, text: valueParser.stringify(n) }); // an unknown name is magik/known-token's
      return false; // not into the fallback
    });
    if (!sized) {
      for (const { name, text } of others) {
        const m = /^([\d.]+)px$/.exec(tokenValue(data, name) ?? '');
        const asPx = m ? Number(m[1]) : undefined;
        const step = data?.typeSteps?.get(name);
        add('fontSizeFamily', text, {
          token: `--${name}`,
          px: asPx !== undefined ? ` (${asPx}px)` : '',
          hint: step ? `: ${stepFix({ name, ...step })}` : sizeHint(asPx, data),
        });
      }
    }
    return out;
  }

  if (p === 'font-weight') {
    const n = top.find((x) => x.type === 'word');
    if (!n) return out;
    const w = n.value.toLowerCase();
    const weight = { bold: 700, bolder: 700, lighter: 300 }[w] ?? (/^\d+(?:\.\d+)?$/.test(w) ? Number(w) : undefined);
    if (weight === undefined) return out; // normal, a token, a keyword of no weight
    const scale = numericTokens(data, 'mg-weight-');
    const best = scale.length ? nearest(scale, weight) : null;
    add('fontWeight', n.value, { hint: best ? `; the nearest to ${weight} is var(--${best.name}) (${best.n})` : '' });
    return out;
  }

  if (p === 'line-height') {
    for (const n of top) {
      if (n.type !== 'word') continue;
      const u = valueParser.unit(n.value);
      if (!u) continue; // normal
      const num = Number(u.number);
      const unit = u.unit.toLowerCase();
      if (unit === '' && (num === 0 || num === 1)) continue;
      const asPx = px(n.value);
      const scale = unit === '' ? [] : numericTokens(data, 'mg-leading-', 'px');
      const best = asPx !== undefined && scale.length ? nearest(scale, asPx) : null;
      add('lineHeight', n.value, { hint: best ? ` (the nearest to ${Math.round(asPx * 10) / 10}px is var(--${best.name}), ${best.n}px)` : '' });
    }
    return out;
  }

  if (p === 'z-index') {
    const min = minZ(data);
    const n = top.find((x) => x.type === 'word');
    if (n && /^-?\d+$/.test(n.value) && Number(n.value) >= min) add('zIndex', n.value, { min });
    return out;
  }

  return out;
}

/** Properties checkDeclaration looks at (besides gradients, which it finds in any property). */
export const FORBIDDEN_PROPS = new Set([
  ...SHADOW_PROPS, ...BACKDROP_PROPS, ...TRANSITION_PROPS, ...DURATION_PROPS, ...EASING_PROPS, ...RADIUS_PROPS,
  'filter', 'transition-property', 'font-family', 'font', 'font-size', 'font-weight', 'line-height', 'z-index',
]);
