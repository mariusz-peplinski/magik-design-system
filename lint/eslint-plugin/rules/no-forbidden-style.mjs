import { cssDeclarations, toKebab } from '../../css-props.mjs';
import { checkDeclaration, FORBIDDEN_PROPS, KINDS } from '../../forbidden.mjs';
import {
  attrName, calleeName, classPieces, getData, isHostElement, isStyleMember, jsxName, keyName, objectContext, reportText, stringPieces, unwrap,
} from '../utils.mjs';

// React appends px to bare numbers for these
const PX_NUMBER = /^(?:border(?:-[a-z]+)*-radius|font-size)$/;

const SVG_ELEMENTS = {
  linearGradient: 'svgGradient',
  radialGradient: 'svgGradient',
  feGaussianBlur: 'svgFilter',
  feDropShadow: 'svgFilter',
};

// utility classes (Tailwind and look-alikes) that spell a forbidden style
const UTILITIES = [
  [/^(?:[\w-]+:)*(?:shadow|drop-shadow)(?:-(?:sm|md|lg|xl|2xl|inner|\[.*\]|[a-z]+-\d+))?$/, 'a shadow; depth is a surface tone plus a 1px line (var(--mg-raised), var(--mg-line))'],
  [/^(?:[\w-]+:)*rounded(?:-[trblse]{1,2})?-(?:md|lg|xl|2xl|3xl|full|\[(?:[5-9]|\d{2,})px\]|\[\d+%\])$/, 'a radius above 4px; use var(--mg-radius-control) (3px) or var(--mg-radius-panel) (4px)'],
  [/^(?:[\w-]+:)*(?:bg-gradient-|bg-linear-|bg-radial-|bg-conic-)[\w-]+$/, 'a gradient; use one flat surface token'],
  [/^(?:[\w-]+:)*(?:backdrop-blur|blur)(?:-[\w[\]]+)?$/, 'blur; use an opaque surface token'],
  [/^(?:[\w-]+:)*transition(?:-all)?$/, 'transition of all properties; name them (transition: background-color var(--mg-dur-base) var(--mg-ease))'],
];

const messages = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.text]));
messages.svgGradient = 'Forbidden: <{{element}}>. Magik has no gradients; fill with one flat token (fill="var(--mg-ink)" or currentColor).';
messages.svgFilter = 'Forbidden: <{{element}}>. No blur, glow or shadows in Magik; draw flat shapes in token colours.';
messages.utility = "Forbidden utility class '{{name}}': it is {{why}}.";

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow the Forbidden list in inline styles and CSS-in-JS: shadows, gradients, blur, radius above 4px, transition: all, other font families, literal font sizes, durations, easings and high z-index where a token exists, and re-declared Magik tokens.',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/no-forbidden-style.md',
      recommended: true,
    },
    messages,
    schema: [
      {
        type: 'object',
        properties: {
          utilityClasses: { type: 'boolean', description: 'Also check className for utility classes that spell a forbidden style (shadow-lg, rounded-full, bg-gradient-*, backdrop-blur, transition-all). Default true.' },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const data = getData();
    const utilityClasses = context.options[0]?.utilityClasses !== false;
    const done = new WeakSet();

    // findings of one declaration can overlap ('all 0.2s' and '0.2s'): each is searched from the declaration's start
    const reportFindings = (node, findings, from = 0) => {
      for (const f of findings) reportText(context, node, f.needle, { messageId: f.kind, data: f.data }, from);
    };

    /** A style object property, or el.style.x = … */
    const checkValue = (valueNode, key, reportNode) => {
      const css = toKebab(key);
      if (!css.startsWith('--') && !FORBIDDEN_PROPS.has(css) && !/^(background|background-image|border-image|border-image-source|mask|mask-image|list-style|list-style-image)$/.test(css)) return;
      const v = unwrap(valueNode);
      if (!v) return;
      if (v.type === 'Literal' && typeof v.value === 'number') {
        const text = PX_NUMBER.test(css) && v.value !== 0 ? `${v.value}px` : String(v.value);
        reportFindings(v, checkDeclaration(css, text, data));
        return;
      }
      if (css.startsWith('--') && !css.startsWith('--mg-')) return;
      for (const piece of stringPieces(v, [], { joinTemplates: true })) {
        if (done.has(piece.node)) continue;
        done.add(piece.node);
        reportFindings(piece.node, checkDeclaration(css, piece.text, data));
      }
      // a re-declared --mg-* key whose value is not a string (a variable): still a re-declaration
      if (css.startsWith('--mg-') && !stringPieces(v).length && !(v.type === 'Literal')) {
        const f = checkDeclaration(css, 'var(--unknown)', data).filter((x) => x.kind.startsWith('redeclare'));
        for (const x of f) context.report({ node: reportNode, messageId: x.kind, data: x.data });
      }
    };

    const checkCssText = (node, text) => {
      const source = context.sourceCode.getText(node);
      let declFrom = 0;
      for (const d of cssDeclarations(text)) {
        const at = source.indexOf(d.prop, declFrom);
        const base = at >= 0 ? at : declFrom;
        for (const f of checkDeclaration(d.prop, d.value, data)) {
          // a custom-property finding points at the property name
          const needle = f.kind.startsWith('redeclare') || f.kind.startsWith('adjustable') ? d.prop : f.needle;
          reportText(context, node, needle, { messageId: f.kind, data: f.data }, base);
        }
        declFrom = base + d.prop.length;
      }
    };

    const checkClasses = (expr) => {
      for (const piece of classPieces(context, expr)) {
        for (const name of piece.text.split(/\s+/)) {
          if (!name) continue;
          const hit = UTILITIES.find(([re]) => re.test(name));
          if (hit) reportText(context, piece.node, name, { messageId: 'utility', data: { name, why: hit[1] } });
        }
      }
    };

    return {
      Property(node) {
        if (node.parent?.type !== 'ObjectExpression') return;
        const key = keyName(node);
        if (key == null) return;
        if (objectContext(context, node.parent) !== 'style') return;
        checkValue(node.value, key, node.key);
      },
      JSXAttribute(node) {
        const name = attrName(node);
        if (name === 'style' && node.value) {
          const target = node.value.type === 'Literal' ? node.value : unwrap(node.value.expression);
          if (target && (target.type === 'Literal' || target.type === 'TemplateLiteral') && !done.has(target)) {
            done.add(target);
            for (const p of stringPieces(target, [], { joinTemplates: true })) checkCssText(p.node, p.text);
          }
          return;
        }
        if (utilityClasses && (name === 'className' || name === 'class') && node.value) {
          checkClasses(node.value.type === 'JSXExpressionContainer' ? node.value.expression : node.value);
        }
      },
      JSXOpeningElement(node) {
        if (!isHostElement(node)) return;
        const el = jsxName(node);
        if (SVG_ELEMENTS[el]) context.report({ node: node.name, messageId: SVG_ELEMENTS[el], data: { element: el } });
      },
      AssignmentExpression(node) {
        const l = unwrap(node.left);
        if (l?.type === 'MemberExpression' && isStyleMember(l.object)) {
          const key = l.computed ? (l.property.type === 'Literal' ? String(l.property.value) : null) : l.property.name;
          if (key && key !== 'cssText') checkValue(node.right, key, l.property);
        }
      },
      CallExpression(node) {
        const name = calleeName(node.callee);
        const callee = unwrap(node.callee);
        if (name.endsWith('.setProperty') && callee?.type === 'MemberExpression' && isStyleMember(callee.object)) {
          const prop = unwrap(node.arguments[0]);
          if (prop?.type === 'Literal' && typeof prop.value === 'string' && node.arguments[1]) checkValue(node.arguments[1], prop.value, prop);
        }
      },
      'Literal, TemplateLiteral'(node) {
        if (node.type === 'Literal' && typeof node.value !== 'string') return;
        if (done.has(node)) return;
        const text = node.type === 'Literal' ? node.value : node.quasis.map((q) => q.value.cooked ?? q.value.raw).join(' ');
        if (!text.includes(':')) return;
        // a style object value is checked as a property above
        if (node.parent?.type === 'Property' && node.parent.value === node && objectContext(context, node.parent.parent) === 'style') return;
        checkCssText(node, text);
      },
    };
  },
};
