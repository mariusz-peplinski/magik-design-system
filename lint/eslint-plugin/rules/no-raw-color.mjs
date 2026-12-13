import { findColors } from '../../colors.mjs';
import { COLOR_PROPS, COLOR_ONLY_PROPS, cssDeclarations, toKebab } from '../../css-props.mjs';
import {
  attrName, attrString, calleeName, getData, isHostElement, isStyleMember, keyName, objectContext, reportText, stringPieces, unwrap,
} from '../utils.mjs';

/** SVG/HTML presentation attributes on host elements whose value is a colour. */
const COLOR_ATTRS = new Set(['fill', 'stroke', 'color', 'stopColor', 'stop-color', 'floodColor', 'flood-color', 'lightingColor', 'lighting-color', 'bgcolor', 'bgColor']);
const COLORISH_KEY = /colou?r|fill|stroke|background|^bg|Bg|shadow|border|outline|caret|accent/i;
const OK_VALUE = /^(?:currentcolor|transparent|inherit|initial|unset|revert|revert-layer|none|auto|context-fill|context-stroke)$/i;

const ALLOWED = 'Allowed without a token: currentColor, transparent, inherit, none.';

// a whole string that is one colour: 6/8-digit hex (3/4-digit is too often an anchor: '#add') or a colour function
const PURE_COLOR = /^(?:#[0-9a-f]{6}(?:[0-9a-f]{2})?|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*[\d.+-][^()]*\))$/i;
const LINK_ATTRS = /^(?:href|to|src|srcSet|action|id|htmlFor|xlinkHref|xlink:href|data-[\w-]+|aria-[\w-]+|key|name|value)$/;
const LINK_CALLS = /(?:^|\.)(?:querySelector|querySelectorAll|getElementById|closest|matches|push|replace|navigate|scrollIntoView)$/;

function inLinkContext(node) {
  const p = node.parent;
  if (p?.type === 'JSXAttribute') return LINK_ATTRS.test(attrName(p));
  if (p?.type === 'JSXExpressionContainer' && p.parent?.type === 'JSXAttribute') return LINK_ATTRS.test(attrName(p.parent));
  if (p?.type === 'CallExpression') return LINK_CALLS.test(calleeName(p.callee));
  if (p?.type === 'Property' && p.key === node) return true;
  // a stored value (a colour picker's value, a swatch's defaultValue) is data, not styling
  if (p?.type === 'Property' && /^(?:value|defaultValue|initialValue|placeholder|label|title)$/.test(keyName(p) ?? '')) return true;
  return false;
}
const TOKENS = 'Magik colours come only from tokens: text var(--mg-ink) / var(--mg-ink-2) / var(--mg-mute), surfaces var(--mg-panel) / var(--mg-raised), lines var(--mg-line), status var(--mg-ok) / var(--mg-warn) / var(--mg-danger) / var(--mg-info).';

/** "It equals --mg-bg (dark-cool) and --mg-frame (dark-cool): …" */
export function tokenHint(data, value) {
  const hits = data.tokensForColor(value);
  if (!hits.length) return '';
  const byName = new Map();
  for (const h of hits) {
    if (!byName.has(h.name)) byName.set(h.name, []);
    byName.get(h.name).push(h.theme);
  }
  const parts = [...byName].slice(0, 4).map(([n, themes]) => (themes.includes('all themes') ? `--${n}` : `--${n} (${themes.join(', ')})`));
  const more = byName.size > 4 ? ` and ${byName.size - 4} more` : '';
  return `It is the value of ${parts.join(', ')}${more}: if that role is what you mean, write var(--${[...byName.keys()][0]}), which also follows the theme. `;
}

function varSpans(text) {
  const spans = [];
  for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) {
    let depth = 0;
    let end = text.length;
    for (let i = m.index; i < text.length; i++) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')' && --depth === 0) { end = i + 1; break; }
    }
    spans.push({ start: m.index, end, name: m[1] });
  }
  return spans;
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow raw colours (hex, rgb/hsl/oklch…, named) in JSX styles, CSS-in-JS and SVG colour attributes; use var(--mg-*) tokens.',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/no-raw-color.md',
      recommended: true,
    },
    messages: {
      raw: `Raw colour '{{value}}' in {{where}}. {{hint}}${TOKENS} ${ALLOWED}`,
      rawFallback: "Raw colour '{{value}}' as the fallback of var({{name}}). Remove the fallback: Magik tokens are always defined once magik.css is loaded, and a raw fallback is a hard-coded colour.",
      foreignVar: "{{where}} takes its colour from var({{name}}), a custom property outside Magik. Colours come only from var(--mg-*) tokens; do not define colours of your own (that is how a raw colour hides). " + TOKENS,
    },
    schema: [
      {
        type: 'object',
        properties: {
          attributes: { type: 'array', items: { type: 'string' }, description: 'Extra host-element attributes whose value is a colour.' },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const data = getData();
    const attrs = new Set([...COLOR_ATTRS, ...(context.options[0]?.attributes ?? [])]);
    // node -> how it was checked: 'all' (named colours too) or 'hexfn' (hex and functions only).
    // A palette value checked as 'hexfn' is checked again, for named colours only, when a style uses it.
    const checked = new WeakMap();
    const done = { has: (n) => checked.has(n), add: (n) => checked.set(n, 'all') };

    /** Check a value expression; named colours only when `named`. Follows consts declared in the file. */
    const checkValue = (valueNode, where, { named, colorOnly }) => {
      for (const piece of stringPieces(valueNode, [], { context })) {
        const key = piece.quasi ?? piece.node;
        const before = checked.get(key);
        if (before === 'all' || (before === 'hexfn' && !named)) continue;
        checked.set(key, named ? 'all' : 'hexfn');
        checkText(piece.node, piece.text, where, { named, colorOnly, onlyNamed: before === 'hexfn' });
      }
    };

    const checkText = (node, text, where, { named, colorOnly, onlyNamed = false }) => {
      const spans = varSpans(text);
      let from = 0;
      for (const c of findColors(text, { named })) {
        if (onlyNamed && c.kind !== 'named') continue;
        if (OK_VALUE.test(c.value)) continue;
        const inVar = spans.find((s) => c.index > s.start && c.index < s.end);
        if (inVar) from = reportText(context, node, c.value, { messageId: 'rawFallback', data: { value: c.value, name: inVar.name } }, from);
        else from = reportText(context, node, c.value, { messageId: 'raw', data: { value: c.value, where, hint: tokenHint(data, c.value) } }, from);
      }
      if (colorOnly && !onlyNamed) {
        for (const s of spans) {
          if (s.name.startsWith('--mg-')) continue;
          // var(--app-x, var(--mg-ink)): still a colour of your own first
          from = reportText(context, node, `var(${s.name}`, { messageId: 'foreignVar', data: { where, name: s.name } }, 0);
        }
      }
    };

    /** CSS text (a string or template that looks like CSS, a style="" attribute). */
    const checkCssText = (node, text) => {
      for (const d of cssDeclarations(text)) {
        const custom = d.prop.startsWith('--');
        if (!custom && !COLOR_PROPS.has(d.prop)) continue;
        checkText(node, d.value, `'${d.prop}'`, { named: true, colorOnly: COLOR_ONLY_PROPS.has(d.prop) });
      }
    };

    /** `color: ${x}` inside a CSS template: the interpolated value is checked as that property's value. */
    const checkInterpolations = (tpl) => {
      tpl.expressions.forEach((expr, i) => {
        const before = tpl.quasis[i].value.cooked ?? tpl.quasis[i].value.raw ?? '';
        const m = /(--[\w-]+|-?[a-z][a-z-]*)\s*:[^;{}:]*$/.exec(before);
        if (!m) return;
        const prop = m[1];
        if (!COLOR_PROPS.has(prop) && !prop.startsWith('--')) return;
        checkValue(expr, `'${prop}'`, { named: true, colorOnly: false });
      });
    };

    const checkStyleProperty = (prop, ctx) => {
      const key = keyName(prop);
      if (key == null) return;
      const css = toKebab(key);
      const custom = css.startsWith('--');
      if (ctx === 'style') {
        if (!custom && !COLOR_PROPS.has(css)) return;
        checkValue(prop.value, `style '${key}'`, { named: true, colorOnly: COLOR_ONLY_PROPS.has(css) });
      } else if (ctx === 'palette' || COLORISH_KEY.test(key) || custom) {
        // colour tables and colour-named keys outside a style: hex and functions only, since a word
        // like 'red' there is usually a palette name passed to a component prop (<Tag color="red">)
        checkValue(prop.value, `'${key}'`, { named: false, colorOnly: false });
      }
    };

    return {
      Property(node) {
        if (node.parent?.type !== 'ObjectExpression') return;
        checkStyleProperty(node, objectContext(context, node.parent));
      },
      JSXAttribute(node) {
        const name = attrName(node);
        const opening = node.parent;
        if (name === 'style' && node.value && (node.value.type === 'Literal' || unwrap(node.value.expression)?.type === 'Literal' || unwrap(node.value.expression)?.type === 'TemplateLiteral')) {
          const target = node.value.type === 'Literal' ? node.value : unwrap(node.value.expression);
          if (done.has(target)) return;
          done.add(target);
          for (const p of stringPieces(target, [], { joinTemplates: true })) checkCssText(p.node, p.text);
          return;
        }
        if (!isHostElement(opening) || !attrs.has(name)) return;
        const v = node.value?.type === 'JSXExpressionContainer' ? node.value.expression : node.value;
        if (v && attrString(node) !== undefined && /^url\(/i.test(attrString(node))) return;
        checkValue(v, `the ${name}="…" attribute`, { named: true, colorOnly: true });
      },
      AssignmentExpression(node) {
        // el.style.color = '#fff'   el.style.backgroundColor = …
        const l = unwrap(node.left);
        if (l?.type === 'MemberExpression' && isStyleMember(l.object)) {
          const key = l.computed ? (l.property.type === 'Literal' ? String(l.property.value) : null) : l.property.name;
          if (!key) return;
          const css = toKebab(key);
          if (key === 'cssText') return; // handled as CSS text below
          if (COLOR_PROPS.has(css) || css.startsWith('--')) checkValue(node.right, `el.style.${key}`, { named: true, colorOnly: COLOR_ONLY_PROPS.has(css) });
        }
      },
      CallExpression(node) {
        // el.style.setProperty('color', '#fff')
        const name = calleeName(node.callee);
        const callee = unwrap(node.callee);
        if (name.endsWith('.setProperty') && callee?.type === 'MemberExpression' && isStyleMember(callee.object)) {
          const prop = unwrap(node.arguments[0]);
          const key = prop?.type === 'Literal' && typeof prop.value === 'string' ? prop.value : null;
          if (!key || !node.arguments[1]) return;
          if (COLOR_PROPS.has(key) || key.startsWith('--')) checkValue(node.arguments[1], `setProperty('${key}')`, { named: true, colorOnly: COLOR_ONLY_PROPS.has(key) });
        }
      },
      'Literal, TemplateLiteral'(node) {
        // any other string that looks like CSS: styled/css templates, cssText, <style>{`…`}</style>
        if (node.type === 'Literal' && typeof node.value !== 'string') return;
        if (done.has(node)) return;
        const text = node.type === 'Literal' ? node.value : node.quasis.map((q) => q.value.cooked ?? q.value.raw).join(' ');
        // a string that is nothing but a colour ('#ff0066', 'rgb(0 0 0)') is a colour wherever it
        // is: a const, a prop of a chart or icon component, a theme object
        if (node.type === 'Literal' && PURE_COLOR.test(text.trim()) && !inLinkContext(node)) {
          done.add(node);
          reportText(context, node, text.trim(), { messageId: 'raw', data: { value: text.trim(), where: 'a string', hint: tokenHint(data, text.trim()) } });
          return;
        }
        if (node.type === 'TemplateLiteral') checkInterpolations(node);
        if (!text.includes(':')) return;
        if (node.type === 'TemplateLiteral' && node.quasis.some((q) => done.has(q))) return;
        checkCssText(node, text);
      },
    };
  },
};
