import { calleeName, getData, keyName, listText, rangeOf, reportText, resolveConst, stringPieces, unwrap } from '../utils.mjs';

// classes an app sets by hand on purpose: the scope root and the reading-measure wrapper
const DEFAULT_ALLOW = ['mg', 'mg-reading'];
const CLASS_HELPERS = /^(?:clsx|cn|cx|classnames|classNames|twMerge|twJoin|cva|tv|joinClasses|classList)$/;
const MG = /(?<![\w-])(mg(?:-[\w-]*)?)(?![\w-])/g;

/** A class string's mg-* names: full names, and a trailing prefix (`mg-btn--` before a `${}`). */
function mgNames(text, { open = false } = {}) {
  const out = [];
  for (const m of text.matchAll(MG)) {
    const name = m[1];
    const atEnd = m.index + name.length === text.length;
    out.push({ name, prefix: (open && atEnd) || /[-_]$/.test(name) });
  }
  return out;
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow hand-written mg-* class names: render the Magik React component that owns them instead.',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/no-mg-class.md',
      recommended: true,
    },
    messages: {
      owned: "Hand-written Magik class '{{name}}'. It belongs to <{{owner}}>: render <{{owner}}> from '{{from}}' with its props (variant, size, tone…) instead of the class. Classes written by hand drift from the component's markup, ARIA and behaviour.",
      family: "Hand-written Magik class '{{name}}', and it does not exist: '{{block}}' belongs to <{{owner}}>. Render <{{owner}}> from '{{from}}' and pick one of its props; never invent a modifier.",
      unknown: "Hand-written Magik class '{{name}}' does not exist in magik.css. Never invent mg-* classes. Use a Magik component from '{{from}}', or style your own markup with your own class names and var(--mg-*) tokens.",
      noComponent: "Hand-written Magik class '{{name}}'. No React component renders it yet, so this markup is yours to keep right: copy it exactly from the Magik docs (docs/components.md), or wrap it in a component of your own. If this is deliberate, add '{{name}}' to the rule's `allow` option in your lint config (not an inline disable).",
      dynamic: "Magik class built at run time ('{{name}}…'). Do not assemble mg-* names: render <{{owner}}> from '{{from}}' and pass the variant as a prop.",
      dynamicUnknown: "Magik class built at run time ('{{name}}…'). Do not assemble mg-* names; use a Magik component from '{{from}}' or your own class names.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          allow: { type: 'array', items: { type: 'string' }, description: `Classes (or prefixes ending in - or _) to accept. Replaces the default ${JSON.stringify(DEFAULT_ALLOW)}.` },
          allowUnowned: { type: 'boolean', description: 'Accept real mg-* classes that no React component renders yet (default false).' },
          importFrom: { type: 'string', description: 'Import path named in messages.' },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const data = getData();
    const opts = context.options[0] ?? {};
    const allow = opts.allow ?? DEFAULT_ALLOW;
    const from = opts.importFrom ?? data.importFrom;
    const allowUnowned = opts.allowUnowned === true;
    const allowed = (name) => allow.some((a) => a === name || (/[-_]$/.test(a) && name.startsWith(a)));
    // fills "<{{owner}}>": 'Button' or 'Button>, <Menu> or <SidebarWorkspace'
    const tags = (owners) => listText(owners, 'or').replace(/, /g, '>, <').replace(/ or /, '> or <');
    const done = new Set();

    // returns the offset after `name` in the node's text, for the next search
    const reportName = (node, { name, prefix }, offset) => {
      const r = rangeOf(context, node, name, offset);
      const next = r ? r[1] - node.range[0] : offset;
      const key = r ? r[0] : `${node.range[0]}:${name}`;
      if (done.has(key) || allowed(name)) return next;
      const desc = (messageId, extra = {}) => ({ messageId, data: { name, from, ...extra } });
      let d;
      if (prefix) {
        const owners = data.ownersOfPrefix(name);
        d = owners.length && owners.length <= 3 ? desc('dynamic', { owner: tags(owners) }) : desc('dynamicUnknown');
      } else {
        const { owners, how } = data.ownerOf(name);
        if (how === 'listed') d = desc('owned', { owner: tags(owners) });
        else if (how === 'family') d = desc('family', { owner: owners[0], block: name.replace(/(__|--).*$/, '') });
        else if (data.classes.has(name)) d = allowUnowned ? null : desc('noComponent');
        else d = desc('unknown');
      }
      if (!d) return next;
      done.add(key);
      reportText(context, node, name, d, offset);
      return next;
    };

    /** Check every string that can end up in a class list. */
    const check = (expr, seen = new Set()) => {
      expr = unwrap(expr);
      if (!expr || seen.has(expr)) return;
      seen.add(expr);
      switch (expr.type) {
        case 'Literal':
          if (typeof expr.value === 'string') scanText(expr, expr.value, false);
          return;
        case 'TemplateLiteral': {
          let offset = 0;
          expr.quasis.forEach((q, i) => {
            const text = q.value.cooked ?? q.value.raw ?? '';
            const open = i < expr.quasis.length - 1;
            for (const hit of mgNames(text, { open })) offset = reportName(expr, hit, offset) ?? offset;
          });
          expr.expressions.forEach((e) => check(e, seen));
          return;
        }
        case 'TaggedTemplateExpression':
          return check(expr.quasi, seen);
        case 'ConditionalExpression':
          check(expr.consequent, seen);
          return check(expr.alternate, seen);
        case 'LogicalExpression':
          check(expr.left, seen);
          return check(expr.right, seen);
        case 'BinaryExpression':
          if (expr.operator === '+') {
            // 'mg-btn--' + variant
            const left = unwrap(expr.left);
            if (left?.type === 'Literal' && typeof left.value === 'string' && /mg[-_\w]*$/.test(left.value) && unwrap(expr.right)?.type !== 'Literal') {
              scanText(left, left.value, true);
              return check(expr.right, seen);
            }
            check(expr.left, seen);
            return check(expr.right, seen);
          }
          return;
        case 'ArrayExpression':
          for (const el of expr.elements) if (el) check(el.type === 'SpreadElement' ? el.argument : el, seen);
          return;
        case 'ObjectExpression':
          // clsx({ 'mg-btn--primary': on })
          for (const p of expr.properties) {
            if (p.type === 'SpreadElement') check(p.argument, seen);
            else if (p.computed) check(p.key, seen);
            else {
              const k = keyName(p);
              if (k) scanText(p.key, k, false);
            }
          }
          return;
        case 'CallExpression': {
          const name = calleeName(expr.callee);
          const base = name.split('.').pop();
          if (CLASS_HELPERS.test(name) || CLASS_HELPERS.test(base)) for (const a of expr.arguments) check(a.type === 'SpreadElement' ? a.argument : a, seen);
          // ['mg-a', x].join(' '), [...].filter(Boolean).join(' ')
          else if (base === 'join' || base === 'filter' || base === 'concat' || base === 'trim') {
            check(expr.callee.object, seen);
            for (const a of expr.arguments) if (base === 'concat') check(a, seen);
          }
          return;
        }
        case 'Identifier': {
          const init = resolveConst(context, expr);
          if (init) check(init, seen);
          return;
        }
        case 'MemberExpression': {
          // styles.primary where const styles = { primary: 'mg-btn …' }
          const obj = unwrap(expr.object);
          const init = obj?.type === 'Identifier' ? resolveConst(context, obj) : null;
          if (init?.type === 'ObjectExpression') for (const p of init.properties) if (p.type === 'Property') check(p.value, seen);
          return;
        }
        case 'ArrowFunctionExpression':
          if (expr.body.type !== 'BlockStatement') check(expr.body, seen);
          return;
        default:
      }
    };

    const scanText = (node, text, open) => {
      let offset = 0;
      for (const hit of mgNames(text, { open })) offset = reportName(node, hit, offset) ?? offset;
    };

    const isClassAttr = (n) => n === 'className' || n === 'class' || /^[a-z]+ClassName$/.test(n) || n === 'classNames';

    return {
      JSXAttribute(node) {
        const n = node.name.type === 'JSXIdentifier' ? node.name.name : '';
        if (!isClassAttr(n) || !node.value) return;
        if (node.value.type === 'Literal') return check(node.value);
        if (node.value.type === 'JSXExpressionContainer') check(node.value.expression);
      },
      // el.className = '…', el.classList.add('…'), el.setAttribute('class', '…')
      AssignmentExpression(node) {
        const left = unwrap(node.left);
        if (left?.type === 'MemberExpression' && !left.computed && left.property.name === 'className') check(node.right);
      },
      CallExpression(node) {
        const name = calleeName(node.callee);
        if (/classList\.(add|toggle|replace)$/.test(name)) {
          const args = name.endsWith('toggle') ? node.arguments.slice(0, 1) : node.arguments;
          for (const a of args) check(a);
        } else if (/(^|\.)setAttribute$/.test(name)) {
          const a0 = unwrap(node.arguments[0]);
          if (a0?.type === 'Literal' && a0.value === 'class') check(node.arguments[1]);
        } else if (/(^|\.)(querySelector|querySelectorAll|closest|matches)$/.test(name)) {
          // reading the DS's markup is fine
        } else if (name === 'createElement' || name === 'React.createElement' || name === 'h' || name === 'jsx' || name === '_jsx') {
          const props = unwrap(node.arguments[1]);
          if (props?.type === 'ObjectExpression') for (const p of props.properties) if (p.type === 'Property' && isClassAttr(keyName(p) ?? '')) check(p.value);
        }
      },
      // string `class="mg-btn"` inside an HTML template string (innerHTML, dangerouslySetInnerHTML)
      'Literal, TemplateLiteral'(node) {
        const parts = stringPieces(node, [], { joinTemplates: true });
        for (const { text } of parts) {
          if (!/class(?:Name)?\s*=\s*["'{][^"'}]*\bmg/.test(text)) continue;
          for (const m of text.matchAll(/class(?:Name)?\s*=\s*["'{]([^"'}]*)/g)) scanText(node, m[1], false);
        }
      },
    };
  },
};
