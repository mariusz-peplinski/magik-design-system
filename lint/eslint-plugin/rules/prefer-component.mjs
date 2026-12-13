import { normalizeSelector } from '../../data.mjs';
import { attrString, getAttr, getData, isHostElement, jsxName } from '../utils.mjs';

// <input type> values that are not form controls a component replaces
const SKIP_INPUT_TYPES = new Set(['hidden']);

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Use the Magik React component instead of the raw host element it replaces (<button> -> <Button>, <dialog> -> <Dialog>…).',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/prefer-component.md',
      recommended: true,
    },
    messages: {
      prefer: "Raw <{{element}}>: use <{{component}}> from '{{from}}' (import { {{component}} } from '{{from}}'). It renders the Magik markup, states, focus ring and ARIA for you; a hand-built <{{element}}> drifts from the design system.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          elements: {
            type: 'object',
            additionalProperties: { anyOf: [{ type: 'string' }, { type: 'boolean', enum: [false] }] },
            description: 'Element -> component overrides, merged over the map from the manifest. Keys: `button`, `input[type=checkbox]`… A value of false turns an element off.',
          },
          importFrom: { type: 'string', description: 'Import path named in messages (default magik-design-system/react).' },
          ignoreInside: { type: 'array', items: { type: 'string' }, description: 'Component names whose children are not checked (e.g. a wrapper that renders the raw element on purpose).' },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const data = getData();
    const opts = context.options[0] ?? {};
    const from = opts.importFrom ?? data.importFrom;
    const map = { ...data.elementMap };
    for (const [k, v] of Object.entries(opts.elements ?? {})) {
      const key = normalizeSelector(k);
      if (v === false) delete map[key];
      else map[key] = v;
    }
    const ignoreInside = new Set(opts.ignoreInside ?? []);
    if (!Object.keys(map).length) return {};

    const inIgnored = (node) => {
      for (let p = node.parent; p; p = p.parent) if (p.type === 'JSXElement' && ignoreInside.has(jsxName(p.openingElement))) return true;
      return false;
    };

    return {
      JSXOpeningElement(node) {
        if (!isHostElement(node)) return;
        const element = jsxName(node);
        let key = element;
        if (element === 'input') {
          const typeAttr = getAttr(node, 'type');
          const type = typeAttr ? attrString(typeAttr)?.toLowerCase() : 'text';
          if (type && SKIP_INPUT_TYPES.has(type)) return;
          if (type && map[`input[type=${type}]`]) key = `input[type=${type}]`;
          else if (type && !['text', 'email', 'password', 'number', 'search', 'tel', 'url'].includes(type) && !map[`input[type=${type}]`]) {
            // a typed input the map does not cover (date, file, color…) is not claimed by Input
            if (typeAttr && type !== undefined) return;
          }
        }
        const component = map[key];
        if (!component || inIgnored(node)) return;
        context.report({ node: node.name, messageId: 'prefer', data: { element: key === element ? element : key.replace(/\[type=(\w+)\]/, ' type="$1"'), component, from } });
      },
    };
  },
};
