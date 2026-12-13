// AST helpers shared by the Magik rules. Only the plain ESLint rule API is used (context.options,
// context.report, context.sourceCode.getText / getLocFromIndex / getScope, node.parent, node.range),
// so the same file runs under ESLint 10 and under oxlint JS plugins.

import { getData } from '../data.mjs';

export { getData };

const WRAPPERS = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'TSTypeAssertion', 'ParenthesizedExpression', 'ChainExpression']);

/** Strip TS casts and parentheses. */
export function unwrap(node) {
  while (node && WRAPPERS.has(node.type)) node = node.expression;
  return node;
}

/** Name of a non-computed (or string-literal computed) object key. */
export function keyName(prop) {
  if (!prop || prop.type !== 'Property') return null;
  const k = prop.key;
  if (!prop.computed && k.type === 'Identifier') return k.name;
  if (k.type === 'Literal' && typeof k.value === 'string') return k.value;
  if (k.type === 'TemplateLiteral' && k.expressions.length === 0) return k.quasis[0].value.cooked;
  return null;
}

/**
 * String pieces an expression can evaluate to: [{ text, node }]. Looks through ?:, &&, ||, ??,
 * string concatenation (+), TS casts, parentheses and tagged templates. A template literal gives
 * one piece per quasi (the text between ${}); `joined` gives the whole template with ${} as a space.
 */
export function stringPieces(node, out = [], opts = {}) {
  node = unwrap(node);
  if (!node) return out;
  const { joinTemplates = false, context = null, seen = new Set() } = opts;
  if (seen.has(node)) return out;
  seen.add(node);
  const next = { joinTemplates, context, seen };
  switch (node.type) {
    case 'Literal':
      if (typeof node.value === 'string') out.push({ text: node.value, node });
      break;
    case 'TemplateLiteral':
      if (joinTemplates) out.push({ text: node.quasis.map((q) => q.value.cooked ?? q.value.raw).join(' '), node });
      else for (const q of node.quasis) out.push({ text: q.value.cooked ?? q.value.raw, node, quasi: q });
      break;
    case 'TaggedTemplateExpression':
      stringPieces(node.quasi, out, next);
      break;
    case 'ConditionalExpression':
      stringPieces(node.consequent, out, next);
      stringPieces(node.alternate, out, next);
      break;
    case 'LogicalExpression':
      stringPieces(node.left, out, next);
      stringPieces(node.right, out, next);
      break;
    case 'BinaryExpression':
      if (node.operator === '+') {
        stringPieces(node.left, out, next);
        stringPieces(node.right, out, next);
      }
      break;
    case 'JSXExpressionContainer':
      stringPieces(node.expression, out, next);
      break;
    // with a context: follow consts declared in the file (const BRAND = '#f06'; COLORS.brand),
    // and the value an arrow returns (styled interpolations: ${(p) => p.on ? '#fff' : '#aaa'})
    case 'Identifier':
      if (context) {
        const init = resolveConst(context, node);
        if (init) stringPieces(init, out, next);
      }
      break;
    case 'MemberExpression':
      if (context && !node.computed && node.property?.type === 'Identifier') {
        const obj = unwrap(node.object);
        const init = obj?.type === 'Identifier' ? unwrap(resolveConst(context, obj)) : null;
        if (init?.type === 'ObjectExpression') {
          const prop = init.properties.find((p) => p.type === 'Property' && keyName(p) === node.property.name);
          if (prop) stringPieces(prop.value, out, next);
        }
      }
      break;
    case 'ArrowFunctionExpression':
      if (context && node.body.type !== 'BlockStatement') stringPieces(node.body, out, next);
      break;
  }
  return out;
}

/**
 * Report `messageId` on the exact characters `needle` inside `node`'s source (searched from
 * `from`), falling back to the whole node. Returns the index after the match for chained searches.
 */
export function reportText(context, node, needle, descriptor, from = 0) {
  const sc = context.sourceCode;
  const text = sc.getText(node);
  const i = needle ? text.indexOf(needle, from) : -1;
  if (i >= 0 && typeof sc.getLocFromIndex === 'function') {
    const start = node.range[0] + i;
    context.report({ ...descriptor, loc: { start: sc.getLocFromIndex(start), end: sc.getLocFromIndex(start + needle.length) } });
    return i + needle.length;
  }
  context.report({ ...descriptor, node });
  return from;
}

/** Range [start, end] in the file of `needle` inside `node`, or null. */
export function rangeOf(context, node, needle, from = 0) {
  const i = context.sourceCode.getText(node).indexOf(needle, from);
  return i < 0 ? null : [node.range[0] + i, node.range[0] + i + needle.length];
}

/** JSX element name as text: `button`, `Button`, `Magik.Button`. */
export function jsxName(opening) {
  const n = opening?.name;
  if (!n) return '';
  if (n.type === 'JSXIdentifier') return n.name;
  if (n.type === 'JSXMemberExpression') return `${jsxName({ name: n.object })}.${n.property.name}`;
  if (n.type === 'JSXNamespacedName') return `${n.namespace.name}:${n.name.name}`;
  return '';
}

/** A lowercase intrinsic element (`div`, `path`), not a component. */
export function isHostElement(opening) {
  const n = opening?.name;
  return n?.type === 'JSXIdentifier' && /^[a-z]/.test(n.name);
}

export function attrName(attr) {
  if (!attr || attr.type !== 'JSXAttribute') return '';
  const n = attr.name;
  return n.type === 'JSXNamespacedName' ? `${n.namespace.name}:${n.name.name}` : n.name;
}

export function getAttr(opening, name) {
  return opening?.attributes?.find((a) => a.type === 'JSXAttribute' && attrName(a) === name);
}

/** Static string value of a JSX attribute (`a="x"`, `a={'x'}`, a={`x`}), or undefined. */
export function attrString(attr) {
  if (!attr) return undefined;
  const v = attr.value;
  if (!v) return '';
  if (v.type === 'Literal' && typeof v.value === 'string') return v.value;
  if (v.type === 'JSXExpressionContainer') {
    const e = unwrap(v.expression);
    if (e?.type === 'Literal' && typeof e.value === 'string') return e.value;
    if (e?.type === 'TemplateLiteral' && e.expressions.length === 0) return e.quasis[0].value.cooked;
  }
  return undefined;
}

const STYLE_TYPE = /\b(?:CSSProperties|CSS\.Properties|CSSObject|CSSAttribute|StyleProp|SxProps|StyleObject|CSSStyleDeclaration)\b/;
const STYLE_NAME = /style|css|^sx$/i;
const PALETTE_NAME = /colou?rs?$|colou?rs?[A-Z_]|palette|theme/i;
const STYLE_CALLEES = /^(?:css|keyframes|createGlobalStyle|styled|injectGlobal|cx|sx|style)$/;

function calleeName(callee) {
  callee = unwrap(callee);
  if (!callee) return '';
  if (callee.type === 'Identifier') return callee.name;
  if (callee.type === 'MemberExpression') {
    const obj = unwrap(callee.object);
    const objName = obj?.type === 'Identifier' ? obj.name : obj?.type === 'CallExpression' ? calleeName(obj.callee) : obj?.type === 'MemberExpression' ? calleeName(obj) : '';
    const prop = callee.property?.name ?? '';
    return objName ? `${objName}.${prop}` : prop;
  }
  return '';
}
export { calleeName };

/** True when `member` is `<something>.style`. */
export function isStyleMember(member) {
  member = unwrap(member);
  return member?.type === 'MemberExpression' && !member.computed && member.property?.name === 'style';
}

/**
 * What kind of object literal `obj` (an ObjectExpression, possibly nested) is:
 *  'style'   inline style or CSS-in-JS: JSX style/sx/css, a CSSProperties-typed value, a variable
 *            named *style* / *css*, el.style = …, Object.assign(el.style, …), css({…}), styled.x({…})
 *  'palette' a colour table: a variable or key named colors/palette/theme
 *  null      anything else
 */
export function objectContext(context, obj) {
  let cur = obj;
  let p = obj.parent;
  let palette = false;
  for (let guard = 0; p && guard < 40; guard++) {
    switch (p.type) {
      case 'JSXExpressionContainer':
        break;
      case 'JSXAttribute':
        return /^(style|sx|css)$/.test(attrName(p)) ? 'style' : palette ? 'palette' : null;
      case 'Property': {
        if (p.value !== cur) return palette ? 'palette' : null;
        const k = keyName(p);
        if (k && PALETTE_NAME.test(k)) palette = true;
        break;
      }
      case 'ObjectExpression':
      case 'ArrayExpression':
      case 'SpreadElement':
      case 'ConditionalExpression':
      case 'LogicalExpression':
      case 'ParenthesizedExpression':
      case 'TSNonNullExpression':
      case 'ChainExpression':
        break;
      case 'TSAsExpression':
      case 'TSSatisfiesExpression':
        if (STYLE_TYPE.test(context.sourceCode.getText(p.typeAnnotation))) return 'style';
        break;
      case 'VariableDeclarator': {
        const ann = p.id?.typeAnnotation ? context.sourceCode.getText(p.id.typeAnnotation) : '';
        if (STYLE_TYPE.test(ann)) return 'style';
        const name = p.id?.type === 'Identifier' ? p.id.name : '';
        if (STYLE_NAME.test(name)) return 'style';
        if (PALETTE_NAME.test(name) || palette) return 'palette';
        return null;
      }
      case 'AssignmentExpression':
        if (isStyleMember(p.left)) return 'style';
        if (p.left.type === 'Identifier' && STYLE_NAME.test(p.left.name)) return 'style';
        return palette ? 'palette' : null;
      case 'CallExpression': {
        const name = calleeName(p.callee);
        if (name === 'Object.assign' && isStyleMember(p.arguments[0])) return 'style';
        if (STYLE_CALLEES.test(name.split('.')[0]) || /^styled\./.test(name)) return 'style';
        return palette ? 'palette' : null;
      }
      case 'ArrowFunctionExpression':
        if (p.body !== cur) return palette ? 'palette' : null;
        break;
      case 'ReturnStatement':
      case 'BlockStatement': {
        // `function cardStyle() { return {…} }`
        let f = p;
        while (f && !/Function/.test(f.type)) f = f.parent;
        if (!f) return null;
        const fname = f.id?.name ?? (f.parent?.type === 'VariableDeclarator' && f.parent.id.type === 'Identifier' ? f.parent.id.name : '');
        if (STYLE_NAME.test(fname)) return 'style';
        if (PALETTE_NAME.test(fname) || palette) return 'palette';
        return null;
      }
      default:
        return palette ? 'palette' : null;
    }
    cur = p;
    p = p.parent;
  }
  return palette ? 'palette' : null;
}

/** Nearest enclosing function node. */
export function enclosingFunction(node) {
  for (let p = node.parent; p; p = p.parent) if (/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(p.type)) return p;
  return null;
}

/** Name a function is known by: `function Foo`, `const Foo = () =>`, `const Foo = forwardRef(function Foo…)`, `memo(…)`. */
export function functionName(fn) {
  if (!fn) return '';
  if (fn.id?.name) return fn.id.name;
  let p = fn.parent;
  while (p && (p.type === 'CallExpression' || WRAPPERS.has(p.type))) p = p.parent;
  if (p?.type === 'VariableDeclarator' && p.id.type === 'Identifier') return p.id.name;
  if (p?.type === 'Property') return keyName(p) ?? '';
  if (p?.type === 'ExportDefaultDeclaration') return 'default';
  return '';
}

/** The component a node belongs to: the outermost enclosing function whose name is capitalised (or the default export). */
export function enclosingComponent(node) {
  let found = null;
  for (let f = enclosingFunction(node); f; f = enclosingFunction(f)) {
    const n = functionName(f);
    if (/^[A-Z]/.test(n) || n === 'default') found = f;
  }
  return found ?? enclosingFunction(node);
}

/** Initialiser of a `const` identifier in scope (one level), or null. */
export function resolveConst(context, ident) {
  if (ident?.type !== 'Identifier') return null;
  const sc = context.sourceCode;
  if (typeof sc.getScope !== 'function') return null;
  let scope;
  try {
    scope = sc.getScope(ident);
  } catch {
    return null;
  }
  for (let s = scope; s; s = s.upper) {
    const v = s.set?.get(ident.name) ?? s.variables?.find((x) => x.name === ident.name);
    if (!v) continue;
    const def = v.defs?.[0];
    if (def?.type === 'Variable' && def.parent?.kind === 'const' && def.node?.init) return def.node.init;
    return null;
  }
  return null;
}

/**
 * Strings that can end up in a class list: [{ text, node }]. Looks through ?:, &&, ||, +, arrays,
 * object keys (clsx({ 'a': on })), arguments of any call (clsx, cn, classnames, twMerge…),
 * `[...].join(' ')`, and const identifiers declared in the file.
 */
export function classPieces(context, expr, out = [], seen = new Set()) {
  expr = unwrap(expr);
  if (!expr || seen.has(expr)) return out;
  seen.add(expr);
  switch (expr.type) {
    case 'Literal':
      if (typeof expr.value === 'string') out.push({ text: expr.value, node: expr });
      break;
    case 'TemplateLiteral':
      for (const q of expr.quasis) out.push({ text: q.value.cooked ?? q.value.raw ?? '', node: expr });
      for (const e of expr.expressions) classPieces(context, e, out, seen);
      break;
    case 'JSXExpressionContainer':
      classPieces(context, expr.expression, out, seen);
      break;
    case 'ConditionalExpression':
      classPieces(context, expr.consequent, out, seen);
      classPieces(context, expr.alternate, out, seen);
      break;
    case 'LogicalExpression':
    case 'BinaryExpression':
      classPieces(context, expr.left, out, seen);
      classPieces(context, expr.right, out, seen);
      break;
    case 'ArrayExpression':
      for (const el of expr.elements) if (el) classPieces(context, el.type === 'SpreadElement' ? el.argument : el, out, seen);
      break;
    case 'ObjectExpression':
      for (const p of expr.properties) {
        if (p.type === 'SpreadElement') classPieces(context, p.argument, out, seen);
        else if (p.computed) classPieces(context, p.key, out, seen);
        else {
          const k = keyName(p);
          if (k) out.push({ text: k, node: p.key });
        }
      }
      break;
    case 'CallExpression':
      for (const a of expr.arguments) classPieces(context, a.type === 'SpreadElement' ? a.argument : a, out, seen);
      if (expr.callee.type === 'MemberExpression') classPieces(context, expr.callee.object, out, seen);
      break;
    case 'Identifier': {
      const init = resolveConst(context, expr);
      if (init) classPieces(context, init, out, seen);
      break;
    }
    default:
  }
  return out;
}

/** Imported local names from sources matching `re`: Map<localName, importedName>. */
export function importsFrom(context, re) {
  const map = new Map();
  for (const st of context.sourceCode.ast.body) {
    if (st.type !== 'ImportDeclaration' || typeof st.source.value !== 'string' || !re.test(st.source.value)) continue;
    for (const s of st.specifiers) {
      if (s.type === 'ImportSpecifier') map.set(s.local.name, s.imported.name ?? s.imported.value);
      else if (s.type === 'ImportNamespaceSpecifier') map.set(s.local.name, '*');
    }
  }
  return map;
}

/** "a", "a and b", "a, b and c" */
export function listText(items, word = 'and') {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ${word} ${items[items.length - 1]}`;
}
