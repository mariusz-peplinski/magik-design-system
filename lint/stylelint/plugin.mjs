// stylelint-plugin-magik: five rules for a consumer's own CSS (stylelint 18 plugin API:
// createPlugin(ruleName, rule), rule(primary, secondary, context) -> (root, result)).
//
//   magik/only-tokens     colour, font-family, radius, z-index, motion values come from var(--mg-*)
//   magik/known-token     every var(--mg-x) names a real token
//   magik/no-ds-override  no selector targets Magik's classes or data-mg-* hooks; --mg-* re-declared
//                         only for the Adjustable density/spacing tokens, inside their ranges
//   magik/no-forbidden    the Forbidden list: shadows, gradients, blur, radius > 4px, transition: all,
//                         springs, prefers-color-scheme as the only theme switch, !important on
//                         design properties, emoji in `content`, the accent on buttons or as a status
//   magik/paired-leading  font-size: var(--mg-text-*) comes with a line-height in the same rule
//
// Values are parsed with postcss-value-parser and selectors with postcss-selector-parser.

import stylelint from 'stylelint';
import valueParser from 'postcss-value-parser';
import selectorParser from 'postcss-selector-parser';
import { accentMisuse, ACCENT_MESSAGES } from '../accent.mjs';
import { COLOR_FUNCTIONS, COLOR_KEYWORDS, NAMED_COLORS } from '../colors.mjs';
import { COLOR_ONLY_PROPS, COLOR_PROPS } from '../css-props.mjs';
import { getData, nearest } from '../data.mjs';
import { checkDeclaration, stepAdvice } from '../forbidden.mjs';
import { findEmoji } from '../glyphs.mjs';
import { tokenHint } from '../eslint-plugin/rules/no-raw-color.mjs';

const { createPlugin, utils } = stylelint;
const DOCS = 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/docs/guidelines.md';
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const TOKENS = 'Magik colours come only from tokens: text var(--mg-ink) / var(--mg-ink-2) / var(--mg-mute), surfaces var(--mg-panel) / var(--mg-raised), lines var(--mg-line), status var(--mg-ok) / var(--mg-warn) / var(--mg-danger) / var(--mg-info). Allowed without a token: currentColor, transparent, inherit, none.';

// ------------------------------------------------------------------------------------- helpers

/** Index of the value inside the declaration's own text (`prop: value`). */
const valueStart = (decl) => decl.prop.length + (decl.raws.between ?? ':').length;

/** Report on `needle` inside the declaration's value (searched from `from`), else on the whole declaration. */
function reportInDecl(ruleName, result, decl, message, needle, from = 0) {
  const at = needle ? decl.value.indexOf(needle, from) : -1;
  const loc = at >= 0 ? { index: valueStart(decl) + at, endIndex: valueStart(decl) + at + needle.length } : {};
  utils.report({ ruleName, result, node: decl, message, ...loc });
}

/**
 * Raw colours in a parsed value: [{ text, index, kind: 'raw'|'rawFallback'|'foreignVar', name? }].
 * var(--mg-x, <fallback>) reports the fallback; a foreign var() is reported as such; color-mix()
 * of tokens is fine, a colour function of literals is raw.
 */
export function colourFindings(value) {
  const out = [];
  const walk = (nodes, kind, name) => {
    for (const n of nodes) {
      if (n.type === 'function') {
        const f = n.value.toLowerCase();
        if (f === 'url') continue;
        if (f === 'var') {
          const v = n.nodes.find((x) => x.type === 'word')?.value ?? '';
          const comma = n.nodes.findIndex((x) => x.type === 'div' && x.value === ',');
          const fallback = comma >= 0 ? n.nodes.slice(comma + 1) : [];
          if (!v.startsWith('--mg-')) out.push({ text: `var(${v}`, index: n.sourceIndex, kind: 'foreignVar', name: v });
          if (v.startsWith('--mg-')) walk(fallback, 'rawFallback', v);
          else walk(fallback, kind, name);
          continue;
        }
        if (f === 'color-mix') {
          walk(n.nodes, kind, name);
          continue;
        }
        if (COLOR_FUNCTIONS.includes(f)) {
          out.push({ text: valueParser.stringify(n), index: n.sourceIndex, kind, name });
          continue;
        }
        walk(n.nodes, kind, name);
      } else if (n.type === 'word') {
        const w = n.value.toLowerCase();
        if (COLOR_KEYWORDS.has(w)) continue;
        if (HEX.test(w) || NAMED_COLORS.has(w)) out.push({ text: n.value, index: n.sourceIndex, kind, name });
      }
    }
  };
  walk(valueParser(value).nodes, 'raw');
  return out;
}

function plugin(ruleName, messages, meta, impl) {
  const rule = (primary, secondary, context) => (root, result) => {
    // a rule without options validates the primary only (stylelint rejects an empty `possible`)
    const ok = utils.validateOptions(
      result, ruleName,
      { actual: primary, possible: [true, false] },
      ...(meta.secondary ? [{ actual: secondary, possible: meta.secondary, optional: true }] : []),
    );
    if (!ok || primary === false) return;
    impl(root, result, secondary ?? {}, context, getData());
  };
  rule.ruleName = ruleName;
  rule.messages = messages;
  rule.meta = { url: DOCS, fixable: false };
  return createPlugin(ruleName, rule);
}

// ------------------------------------------------------------------------------- only-tokens

const onlyTokensName = 'magik/only-tokens';
const onlyTokensMessages = utils.ruleMessages(onlyTokensName, {
  raw: (value, prop, hint) => `Raw colour '${value}' in '${prop}'. ${hint}${TOKENS}`,
  rawFallback: (value, name) => `Raw colour '${value}' as the fallback of var(${name}). Remove the fallback: Magik tokens are always defined once magik.css is loaded, and a raw fallback is a hard-coded colour.`,
  foreignVar: (prop, name) => `'${prop}' takes its colour from var(${name}), a custom property outside Magik. Colours come only from var(--mg-*) tokens; do not define colours of your own (that is how a raw colour hides).`,
  ownColour: (prop, value) => `Custom property '${prop}' holds the raw colour '${value}'. Do not define colours of your own: use var(--mg-*) tokens where the colour is used. ${TOKENS}`,
  token: (text) => text,
});

const onlyTokens = plugin(onlyTokensName, onlyTokensMessages, { secondary: { ignoreProperties: [(x) => typeof x === 'string'] } }, (root, result, opts, _ctx, data) => {
  const ignore = new Set(opts.ignoreProperties ?? []);
  root.walkDecls((decl) => {
    const prop = decl.prop.toLowerCase();
    if (ignore.has(prop)) return;
    // colours of your own: a custom property (not --mg-*) holding a raw colour
    if (prop.startsWith('--') && !prop.startsWith('--mg-')) {
      for (const f of colourFindings(decl.value)) if (f.kind !== 'foreignVar') reportInDecl(onlyTokensName, result, decl, onlyTokensMessages.ownColour(decl.prop, f.text), f.text);
      return;
    }
    if (COLOR_PROPS.has(prop) && !['box-shadow', 'text-shadow', 'filter'].includes(prop)) {
      let from = 0;
      for (const f of colourFindings(decl.value)) {
        if (f.kind === 'foreignVar' && !COLOR_ONLY_PROPS.has(prop)) continue;
        const message = f.kind === 'raw' ? onlyTokensMessages.raw(f.text, decl.prop, tokenHint(data, f.text))
          : f.kind === 'rawFallback' ? onlyTokensMessages.rawFallback(f.text, f.name)
            : onlyTokensMessages.foreignVar(decl.prop, f.name);
        reportInDecl(onlyTokensName, result, decl, message, f.text, from);
        from = Math.max(from, f.index);
      }
    }
    for (const f of checkDeclaration(prop, decl.value, data)) {
      if (f.category === 'token') reportInDecl(onlyTokensName, result, decl, onlyTokensMessages.token(f.message), f.needle);
    }
  });
});

// ------------------------------------------------------------------------------- known-token

const knownTokenName = 'magik/known-token';
const knownTokenMessages = utils.ruleMessages(knownTokenName, {
  unknown: (name, hint) => `Unknown token '--${name}': it does not exist in Magik, so it resolves to nothing. ${hint}Never invent a token name; use one from the token list (magik-design-system/tokens.json, or \`magik tokens\`).`,
});

const knownToken = plugin(knownTokenName, knownTokenMessages, { secondary: { allow: [(x) => typeof x === 'string'] } }, (root, result, opts, _ctx, data) => {
  const allow = new Set((opts.allow ?? []).map((n) => n.replace(/^--/, '')));
  root.walkDecls((decl) => {
    if (!decl.value.includes('--mg-')) return;
    valueParser(decl.value).walk((n) => {
      if (n.type !== 'function' || n.value.toLowerCase() !== 'var') return;
      const word = n.nodes.find((x) => x.type === 'word')?.value ?? '';
      if (!word.startsWith('--mg-')) return;
      const name = word.slice(2);
      if (data.isKnownProp(name) || allow.has(name)) return;
      const near = nearest(name, data.tokenList);
      const hint = near.length ? `Did you mean '--${near[0]}'${near.length > 1 ? ` (or ${near.slice(1).map((x) => `'--${x}'`).join(', ')})` : ''}? ` : '';
      utils.report({
        ruleName: knownTokenName, result, node: decl, message: knownTokenMessages.unknown(name, hint),
        index: valueStart(decl) + n.sourceIndex + 4, endIndex: valueStart(decl) + n.sourceIndex + 4 + word.length,
      });
    });
  });
});

// ---------------------------------------------------------------------------- no-ds-override

const noOverrideName = 'magik/no-ds-override';
const noOverrideMessages = utils.ruleMessages(noOverrideName, {
  selector: (what, selector) => `Selector '${selector}' targets Magik's own markup (${what}). Do not restyle the design system from outside: render the component with its props, or put a class of your own on your own wrapper element and style that.`,
  redeclare: (text) => text,
});

// scope classes and the temperature hook a product sets on its own root and may select as an ancestor
const ROOT_HOOKS = new Set(['mg', 'mg-reading']);
const ROOT_ATTRS = new Set(['data-mg-temp']);

const noOverride = plugin(noOverrideName, noOverrideMessages, { secondary: { allow: [(x) => typeof x === 'string'] } }, (root, result, opts, _ctx, data) => {
  const allow = new Set((opts.allow ?? []).map((c) => c.replace(/^\./, '')));
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
    let ast;
    try {
      ast = selectorParser().astSync(rule.selector);
    } catch {
      return;
    }
    for (const sel of ast.nodes) {
      const hits = [];
      // the last compound is the subject: a root hook is fine as an ancestor, never as the subject
      let lastCombinator = -1;
      sel.nodes.forEach((n, i) => { if (n.type === 'combinator') lastCombinator = i; });
      sel.walk((n) => {
        // inside :not() / :has() Magik markup is a condition, not the thing styled
        for (let p = n.parent; p && p !== sel; p = p.parent) if (p.type === 'pseudo' && /^:(?:not|has)$/i.test(p.value)) return;
        const top = sel.nodes.indexOf(n);
        const subject = top === -1 || top > lastCombinator;
        if (n.type === 'class') {
          const c = n.value;
          if (!/^mg(?:-|$)/.test(c) || allow.has(c)) return;
          if (ROOT_HOOKS.has(c) && !subject) return;
          hits.push(`.${c}`);
        } else if (n.type === 'attribute') {
          const a = n.attribute.toLowerCase();
          const v = String(n.value ?? '');
          if (/^data-mg(?:-|$)/.test(a)) {
            if (ROOT_ATTRS.has(a) && !subject) return;
            hits.push(`[${n.attribute}]`);
          } else if (a === 'class' && /(?:^|\s)mg(?:-|$|\s)/.test(v)) {
            // [class*="mg-"], [class~="mg-btn"], [class^="mg"]
            hits.push(`[class${n.operator ?? ''}"${v}"]`);
          }
        }
      });
      if (hits.length) {
        const text = String(sel).trim();
        const at = rule.selector.indexOf(text);
        utils.report({
          ruleName: noOverrideName, result, node: rule, message: noOverrideMessages.selector([...new Set(hits)].join(', '), text),
          ...(at >= 0 ? { index: at, endIndex: at + text.length } : {}),
        });
      }
    }
  });
  root.walkDecls((decl) => {
    if (!decl.prop.startsWith('--mg-')) return;
    for (const f of checkDeclaration(decl.prop.toLowerCase(), decl.value, data)) {
      if (f.category !== 'redeclare') continue;
      utils.report({ ruleName: noOverrideName, result, node: decl, message: noOverrideMessages.redeclare(f.message), index: 0, endIndex: decl.prop.length });
    }
  });
});

// ------------------------------------------------------------------------------ no-forbidden

const noForbiddenName = 'magik/no-forbidden';
const noForbiddenMessages = utils.ruleMessages(noForbiddenName, {
  forbidden: (text) => text,
  important: (prop) => `'!important' on '${prop}'. Do not force design properties past the design system: if a Magik component looks wrong, use its props; for your own elements, raise specificity with your own class instead.`,
  colorScheme: () => "'@media (prefers-color-scheme)' is this stylesheet's only theme switch. Magik themes are set with data-theme on the root (data-theme=\"dark\" | \"light\"); follow the system preference by setting data-theme from script, and style themes with [data-theme] selectors.",
  emoji: (value, fix) => `Emoji or uncovered glyph '${value}' in 'content' (${fix}). Glyphs come from the bundled Mono font: ← ↑ → ↓ ✓ × ▪ ▫ » · … ^, braille or box drawing.`,
  accent: (text) => text,
});

const IMPORTANT_OK_PROPS = new Set(['display', 'visibility', 'animation', 'animation-duration', 'animation-iteration-count', 'transition', 'transition-duration', 'scroll-behavior']);
const DESIGN_PROPS = /^(?:margin|padding|gap|row-gap|column-gap|font|line-height|letter-spacing|width|height|min-|max-|opacity|transform|outline|border|background|color|fill|stroke|box-shadow|text-|z-index|transition|filter|backdrop-filter)/;

const noForbidden = plugin(noForbiddenName, noForbiddenMessages, { secondary: { allowImportant: [(x) => typeof x === 'string'] } }, (root, result, opts, _ctx, data) => {
  const importantOk = new Set([...IMPORTANT_OK_PROPS, ...(opts.allowImportant ?? [])]);
  root.walkDecls((decl) => {
    const prop = decl.prop.toLowerCase();
    for (const f of checkDeclaration(prop, decl.value, data)) {
      if (f.category === 'forbidden') reportInDecl(noForbiddenName, result, decl, noForbiddenMessages.forbidden(f.message), f.needle);
    }
    if (decl.important && !prop.startsWith('--') && DESIGN_PROPS.test(prop) && !importantOk.has(prop)) {
      // the reduced-motion reset (`animation: none !important`) is the one usual exception
      let reduced = false;
      for (let p = decl.parent; p; p = p.parent) if (p.type === 'atrule' && /prefers-reduced-motion/i.test(p.params)) reduced = true;
      if (!reduced) {
        const raw = decl.raws.important ?? '!important';
        const text = decl.toString();
        const at = text.lastIndexOf(raw.trim());
        utils.report({ ruleName: noForbiddenName, result, node: decl, message: noForbiddenMessages.important(decl.prop), ...(at >= 0 ? { index: at, endIndex: at + raw.trim().length } : {}) });
      }
    }
    if (prop === 'content') {
      for (const hit of findEmoji(decl.value)) reportInDecl(noForbiddenName, result, decl, noForbiddenMessages.emoji(hit.value, hit.substitute ? `write ${hit.substitute} instead` : 'no emoji has a Magik equivalent'), hit.value);
    }
    if (/--mg-(?:accent|focus)/.test(decl.value)) {
      const selector = decl.parent?.type === 'rule' ? decl.parent.selector : '';
      const kind = accentMisuse(prop, decl.value, selector);
      if (kind) {
        const text = ACCENT_MESSAGES[kind].replace('{{prop}}', decl.prop).replace('{{value}}', decl.value).replace('{{where}}', `'${selector}'`);
        reportInDecl(noForbiddenName, result, decl, noForbiddenMessages.accent(text), decl.value.match(/var\(\s*--mg-(?:accent|focus)[\w-]*/)?.[0]);
      }
    }
  });
  // prefers-color-scheme as the only theme switch (per stylesheet)
  const schemeRules = [];
  root.walkAtRules('media', (at) => { if (/prefers-color-scheme/i.test(at.params)) schemeRules.push(at); });
  if (schemeRules.length) {
    let dataTheme = false;
    root.walkRules((r) => { if (/\[data-theme/.test(r.selector)) dataTheme = true; });
    if (!dataTheme) for (const at of schemeRules) utils.report({ ruleName: noForbiddenName, result, node: at, message: noForbiddenMessages.colorScheme(), word: 'prefers-color-scheme' });
  }
});

// ---------------------------------------------------------------------------- paired-leading

// The type scale is pairs: a size and its line height. Most line heights are pixel values, and an
// element inherits the computed pixels of its parent (20px for UI text), so a rule that sets only
// `font-size: var(--mg-text-title)` renders 36px type on 20px lines. Lint of values cannot see it
// (both are tokens); the rendered page shows it, and `magik audit` reports it as line-height.
const pairedLeadingName = 'magik/paired-leading';
const pairedLeadingMessages = utils.ruleMessages(pairedLeadingName, {
  missing: (size, fix) => `'font-size: var(--mg-text-${size})' in a rule with no line-height. The element keeps the line height it inherits, a fixed pixel value (20px for UI text), so type of another size sits on the wrong lines: large type overlaps itself. ${fix}`,
});

const SIZE_TOKEN = /^var\(\s*--mg-text-([a-z0-9-]+)\s*\)$/i;
// sizes with no line-height token of their own name: the token Magik's own styles pair them with
const LEADING_OF = { hero: 'display', 'ornament-sm': 'ornament', 'ornament-lg': 'ornament' };

/** The `--mg-leading-*` token that goes with a `--mg-text-*` size, or null when Magik has none by that name. */
export function leadingFor(size, data) {
  const name = LEADING_OF[size] ?? size;
  return data.isKnownProp(`mg-leading-${name}`) ? `--mg-leading-${name}` : null;
}

const pairedLeading = plugin(pairedLeadingName, pairedLeadingMessages, {}, (root, result, _opts, _ctx, data) => {
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
    let size = null;
    let leading = false;
    // direct declarations only: a nested rule is another element
    rule.each((node) => {
      if (node.type !== 'decl') return;
      const prop = node.prop.toLowerCase();
      if (prop === 'line-height' || prop === 'font') leading = true;
      else if (prop === 'font-size' && SIZE_TOKEN.test(node.value.trim())) size = node;
    });
    if (!size || leading) return;
    const name = size.value.trim().match(SIZE_TOKEN)[1].toLowerCase();
    const token = leadingFor(name, data);
    const step = stepAdvice(`mg-text-${name}`, data);
    const pair = token ? `add 'line-height: var(${token})'` : "add a 'line-height' from the --mg-leading-* tokens (`npx magik tokens leading`)";
    const fix = step
      ? `Set the whole step instead: ${step}. Or keep the size and ${pair}.`
      : `Render the text with a component that sets both (<Text variant="…">), or ${pair}.`;
    reportInDecl(pairedLeadingName, result, size, pairedLeadingMessages.missing(name, fix), size.value.trim());
  });
});

export const plugins = [onlyTokens, knownToken, noOverride, noForbidden, pairedLeading];
export const ruleNames = plugins.map((p) => p.ruleName);
export default plugins;
