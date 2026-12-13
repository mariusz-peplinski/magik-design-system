import { ACCENT_MESSAGES, ACCENT_REF, STATUS_WORD, accentMisuse, statusToken } from '../../accent.mjs';
import { COLOR_PROPS, toKebab } from '../../css-props.mjs';
import {
  attrName, attrString, functionName, getAttr, getData, jsxName, keyName, objectContext, reportText, stringPieces, unwrap,
} from '../utils.mjs';

/** Names around a node that say what it styles: element, className, variant, object keys, variable and function names. */
function whereOf(context, node) {
  const parts = [];
  for (let p = node.parent, guard = 0; p && guard < 30; p = p.parent, guard++) {
    if (p.type === 'Property') parts.push(keyName(p) ?? '');
    else if (p.type === 'VariableDeclarator' && p.id.type === 'Identifier') parts.push(p.id.name);
    else if (/Function/.test(p.type)) parts.push(functionName(p));
    else if (p.type === 'TaggedTemplateExpression') parts.push(context.sourceCode.getText(p.tag).slice(0, 80)); // styled.button`…`
    else if (p.type === 'CallExpression') parts.push(context.sourceCode.getText(p.callee).slice(0, 80)); // styled('button')(…)
    else if (p.type === 'JSXAttribute') {
      const opening = p.parent;
      parts.push(jsxName(opening));
      for (const a of ['className', 'class', 'variant', 'role', 'type', 'tone', 'status']) {
        const s = attrString(getAttr(opening, a));
        if (s) parts.push(s);
      }
      break;
    }
  }
  return parts.filter(Boolean).join(' ');
}

/** `selector { decls }` blocks of CSS text. */
function cssBlocks(text) {
  const out = [];
  for (const m of text.matchAll(/([^{}]*)\{([^{}]*)\}/g)) out.push({ selector: m[1].trim(), body: m[2] });
  if (!out.length) out.push({ selector: '', body: text });
  return out;
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow the accent as the fill of a button or as a status colour in inline styles and CSS-in-JS (heuristic, by the names around the style).',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/no-accent-misuse.md',
      recommended: true,
    },
    messages: ACCENT_MESSAGES,
    schema: [],
  },
  create(context) {
    getData();
    const done = new WeakSet();

    const checkDecl = (node, prop, value, where) => {
      const kind = accentMisuse(prop, value, where);
      if (!kind) return;
      const needle = ACCENT_REF.exec(value)?.[0]?.replace(/[,)]$/, '') ?? value;
      reportText(context, node, needle, { messageId: kind, data: { prop, value: value.trim(), where: where || 'this element' } });
    };

    const checkCssText = (node, text, whereBase) => {
      if (!/--mg-(accent|focus)/.test(text)) return;
      for (const { selector, body } of cssBlocks(text)) {
        for (const m of body.matchAll(/(?:^|[;\s])([a-z-]+)\s*:\s*([^;]*)/g)) checkDecl(node, m[1], m[2], `${whereBase} ${selector}`.trim());
      }
    };

    return {
      Property(node) {
        if (node.parent?.type !== 'ObjectExpression') return;
        const key = keyName(node);
        if (key == null) return;
        const pieces = stringPieces(node.value, [], { joinTemplates: true }).filter((p) => ACCENT_REF.test(p.text));
        if (!pieces.length) return;
        const ctx = objectContext(context, node.parent);
        const css = toKebab(key);
        if (ctx === 'style' && COLOR_PROPS.has(css)) {
          const where = whereOf(context, node.parent);
          for (const p of pieces) {
            if (done.has(p.node)) continue;
            done.add(p.node);
            checkDecl(p.node, css, p.text, where);
          }
          return;
        }
        // { error: 'var(--mg-accent)' }, statusColors.failed = …: a status mapped to the accent
        if (STATUS_WORD.test(key)) {
          for (const p of pieces) {
            if (done.has(p.node)) continue;
            done.add(p.node);
            reportText(context, p.node, ACCENT_REF.exec(p.text)[0].replace(/[,)]$/, ''), { messageId: 'statusMap', data: { key, token: statusToken(key) } });
          }
        }
      },
      JSXAttribute(node) {
        if (attrName(node) !== 'style' || !node.value) return;
        const target = node.value.type === 'Literal' ? node.value : unwrap(node.value.expression);
        if (!target || (target.type !== 'Literal' && target.type !== 'TemplateLiteral')) return;
        done.add(target);
        const where = whereOf(context, target);
        for (const p of stringPieces(target, [], { joinTemplates: true })) checkCssText(p.node, p.text, where);
      },
      'Literal, TemplateLiteral'(node) {
        if (done.has(node)) return;
        if (node.type === 'Literal' && typeof node.value !== 'string') return;
        const text = node.type === 'Literal' ? node.value : node.quasis.map((q) => q.value.cooked ?? q.value.raw).join(' ');
        if (!text.includes('{') && !text.includes(':')) return;
        if (node.parent?.type === 'Property' && node.parent.value === node) return;
        checkCssText(node, text, whereOf(context, node));
      },
    };
  },
};
