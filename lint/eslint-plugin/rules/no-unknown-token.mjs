import { nearest } from '../../data.mjs';
import { getData, keyName, rangeOf, reportText } from '../utils.mjs';

const REF = /var\(\s*--(mg-[\w-]+)/g;
const BARE = /^--(mg-[\w-]+)$/;

export default {
  meta: {
    type: 'problem',
    hasSuggestions: true,
    docs: {
      description: 'Disallow var(--mg-x) and --mg-x names that are not real Magik tokens; suggests the nearest real one.',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/no-unknown-token.md',
      recommended: true,
    },
    messages: {
      unknown: "Unknown token '--{{name}}': it does not exist in Magik, so it resolves to nothing. {{hint}}Never invent a token name; use one from the token list (magik-design-system/tokens.json, or `magik tokens`).",
      replace: "Replace with '--{{to}}'",
    },
    schema: [
      {
        type: 'object',
        properties: { allow: { type: 'array', items: { type: 'string' }, description: 'Extra token names (without --) to accept.' } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const data = getData();
    const allow = new Set((context.options[0]?.allow ?? []).map((n) => n.replace(/^--/, '')));
    const known = (n) => data.isKnownProp(n) || allow.has(n);

    const report = (node, name, from) => {
      const near = nearest(name, data.tokenList);
      const hint = near.length ? `Did you mean '--${near[0]}'${near.length > 1 ? ` (or ${near.slice(1).map((n) => `'--${n}'`).join(', ')})` : ''}? ` : '';
      const range = rangeOf(context, node, `--${name}`, from);
      const suggest = near.length && range
        ? [{ messageId: 'replace', data: { to: near[0] }, fix: (fixer) => fixer.replaceTextRange([range[0] + 2, range[1]], near[0]) }]
        : [];
      return reportText(context, node, `--${name}`, { messageId: 'unknown', data: { name, hint }, suggest }, from);
    };

    const scan = (node, text, value = text) => {
      let from = 0;
      for (const m of text.matchAll(REF)) if (!known(m[1])) from = report(node, m[1], from);
      // a bare name: setProperty('--mg-x', …), getPropertyValue('--mg-x')
      const bare = BARE.exec(value.trim());
      if (bare && !known(bare[1])) report(node, bare[1], 0);
    };

    return {
      Literal(node) {
        if (typeof node.value !== 'string' || !node.value.includes('--mg-')) return;
        // an object key ('--mg-x': …) is checked as a key below
        if (node.parent?.type === 'Property' && node.parent.key === node) return;
        scan(node, context.sourceCode.getText(node), node.value);
      },
      TemplateLiteral(node) {
        if (node.quasis.some((q) => (q.value.raw ?? '').includes('--mg-'))) scan(node, context.sourceCode.getText(node));
      },
      JSXText(node) {
        // <style>--mg-x</style> is rare, but text children of <style> are CSS
        if (node.value.includes('var(--mg-')) scan(node, context.sourceCode.getText(node));
      },
      Property(node) {
        const k = keyName(node);
        if (!k || !k.startsWith('--mg-')) return;
        const name = k.slice(2);
        if (!known(name)) report(node.key, name, 0);
      },
    };
  },
};
