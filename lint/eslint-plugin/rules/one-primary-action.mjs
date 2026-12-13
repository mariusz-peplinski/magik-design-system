import { attrString, enclosingComponent, functionName, getAttr, importsFrom, jsxName } from '../utils.mjs';

/** Path of [ancestor, childKey-ish] from node up to (not including) `stop`. */
function ancestors(node, stop) {
  const out = [];
  let child = node;
  for (let p = node.parent; p && p !== stop; child = p, p = p.parent) out.push({ p, child });
  return out;
}

/** True when `a` and `b` (in the same function) can never render together. */
function exclusive(a, b, fn) {
  const pa = ancestors(a, fn);
  const setB = new Map(ancestors(b, fn).map(({ p, child }) => [p, child]));
  // lowest common ancestor and the branch each one comes from
  for (const { p, child } of pa) {
    if (!setB.has(p)) {
      continue;
    }
    const childB = setB.get(p);
    if (child === childB) continue;
    if (p.type === 'ConditionalExpression' || p.type === 'IfStatement') {
      const branches = [p.consequent, p.alternate];
      if (branches.includes(child) && branches.includes(childB)) return true;
    }
    if (p.type === 'SwitchStatement') return true; // different cases
    // different `return` statements of one function: only one runs
    break;
  }
  const returnOf = (n) => {
    for (let p = n.parent; p && p !== fn; p = p.parent) if (p.type === 'ReturnStatement') return p;
    return null;
  };
  const ra = returnOf(a);
  const rb = returnOf(b);
  if (ra && rb && ra !== rb && sameFunction(ra, rb)) return true;
  return false;
}

function owningFunction(n) {
  for (let p = n.parent; p; p = p.parent) if (/Function/.test(p.type)) return p;
  return null;
}
const sameFunction = (a, b) => owningFunction(a) === owningFunction(b);

/** The callback of a .map/.flatMap/.forEach the node is rendered in, if any. */
function listCallback(node, stop) {
  for (let p = node.parent; p && p !== stop; p = p.parent) {
    if (/Function/.test(p.type) && p.parent?.type === 'CallExpression' && p.parent.arguments.includes(p)) {
      const callee = p.parent.callee;
      if (callee.type === 'MemberExpression' && /^(map|flatMap|forEach)$/.test(callee.property?.name ?? '')) return p;
    }
  }
  return null;
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Warn when one component renders more than one primary Button at once (heuristic: one component, branches that exclude each other are understood).',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/one-primary-action.md',
      recommended: true,
    },
    messages: {
      second: "A second primary action in {{component}} (the first is on line {{line}}). Magik allows one primary action per view: it is the single inverse-ink button that says what the view is for. Make this one variant=\"secondary\" (or \"ghost\"), or show the two in different states. This check sees one component at a time; primaries in other components of the same view are not counted.",
      inList: "Primary Button inside a list ({{call}} callback): it renders once per item, so the view gets many primary actions. Use variant=\"secondary\" or \"ghost\" for per-row actions and keep one primary for the view.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          components: { type: 'array', items: { type: 'string' }, description: 'Component names that count as a button (default: Button, plus any local name Button is imported as from magik-design-system/react).' },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const names = new Set(context.options[0]?.components ?? ['Button']);
    const byComponent = new Map();

    return {
      Program() {
        for (const [local, imported] of importsFrom(context, /^magik-design-system(\/react)?$/)) if (imported === 'Button') names.add(local);
      },
      JSXOpeningElement(node) {
        if (!names.has(jsxName(node))) return;
        if (attrString(getAttr(node, 'variant')) !== 'primary') return;
        const comp = enclosingComponent(node);
        const list = listCallback(node, comp);
        if (list) {
          const callee = list.parent.callee;
          context.report({ node: getAttr(node, 'variant'), messageId: 'inList', data: { call: `.${callee.property.name}()` } });
          return;
        }
        if (!byComponent.has(comp)) byComponent.set(comp, []);
        byComponent.get(comp).push(node);
      },
      'Program:exit'() {
        for (const [comp, nodes] of byComponent) {
          const kept = [];
          for (const n of nodes) {
            const clash = kept.find((k) => !exclusive(k, n, comp));
            if (clash) {
              context.report({
                node: getAttr(n, 'variant'),
                messageId: 'second',
                data: { component: comp ? `<${functionName(comp) || 'this component'}>` : 'this file', line: context.sourceCode.getLocFromIndex(clash.range[0]).line },
              });
            } else kept.push(n);
          }
        }
      },
    };
  },
};
