// What Storybook's output does not carry, read from the source files with the TypeScript compiler
// API (the `typescript` package, TypeScript 6, a build-time devDependency):
//
//   stories file   parameters.magik of the meta (demo block, examples, demoOnly), and the JSDoc
//                  (@summary, description) of every story, also the `!manifest` ones that Storybook
//                  leaves out of story-docs
//   component file the element each exported component renders (forwardRef<HTMLButtonElement…>)
//                  and its root `mg-*` class (the first class literal in its render function)
//
// Only literals are read. A `parameters.magik` that is not a plain literal stops the build.
import { readFileSync } from 'node:fs';
import ts from 'typescript';

/** @param {string} file @param {string} text */
const parse = (file, text) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

/**
 * A plain literal (string, number, boolean, null, array, object) as a JS value.
 * @param {ts.Node} node
 * @param {string} where
 * @returns {any}
 */
function literal(node, where, consts = new Map()) {
  // a module-level `const NAME = <literal>` used as a value (a shared allowance reason)
  if (ts.isIdentifier(node) && consts.has(node.text)) return literal(consts.get(node.text), where, new Map());
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) {
    return -Number(node.operand.text);
  }
  if (ts.isArrayLiteralExpression(node)) return node.elements.map((e) => literal(e, where, consts));
  if (ts.isObjectLiteralExpression(node)) {
    /** @type {Record<string, any>} */
    const out = {};
    for (const p of node.properties) {
      if (!ts.isPropertyAssignment(p)) throw new Error(`${where}: only plain properties are allowed in parameters.magik`);
      const key = ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : null;
      if (key === null) throw new Error(`${where}: computed keys are not allowed in parameters.magik`);
      out[key] = literal(p.initializer, where, consts);
    }
    return out;
  }
  throw new Error(`${where}: parameters.magik must be a plain literal, or a module-level const holding one (found ${ts.SyntaxKind[node.kind]}${ts.isIdentifier(node) ? ` ${node.text}` : ''})`);
}

/** @param {ts.ObjectLiteralExpression} obj @param {string} name */
const prop = (obj, name) =>
  obj.properties.find((p) => ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name);

/**
 * JSDoc of a VariableStatement: description text and tags (repeatable).
 * @param {ts.Node} statement
 */
function jsDocOf(statement) {
  /** @type {ts.JSDoc[]} */
  const docs = /** @type {any} */ (statement).jsDoc ?? [];
  const doc = docs.at(-1);
  if (!doc) return { description: undefined, tags: {} };
  const text = (c) => (typeof c === 'string' ? c : c ? ts.getTextOfJSDocComment(c) : undefined);
  /** @type {Record<string, string[]>} */
  const tags = {};
  for (const tag of doc.tags ?? []) {
    const name = tag.tagName.text;
    (tags[name] ??= []).push((text(tag.comment) ?? '').trim());
  }
  const description = text(doc.comment)?.trim() || undefined;
  return { description, tags };
}

/**
 * Read a stories file: the meta's parameters.magik and each story export's JSDoc.
 * @param {string} file absolute path
 */
export function readStoriesSource(file) {
  const sf = parse(file, readFileSync(file, 'utf8'));
  /** @type {Record<string, any>} */
  let magik = {};
  /** @type {Map<string, {summary?: string, description?: string}>} */
  const stories = new Map();
  /** @type {Map<string, ts.Expression>} module-level consts, for values shared inside parameters.magik */
  const consts = new Map();
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st) || !(st.declarationList.flags & ts.NodeFlags.Const)) continue;
    for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) consts.set(d.name.text, d.initializer);
  }

  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    const exported = st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    for (const decl of st.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || !decl.initializer || !ts.isCallExpression(decl.initializer)) continue;
      const call = decl.initializer;
      const callee = call.expression;
      const method = ts.isPropertyAccessExpression(callee) ? callee.name.text : null;
      const arg = call.arguments[0];
      if (method === 'meta' && arg && ts.isObjectLiteralExpression(arg)) {
        const params = prop(arg, 'parameters');
        if (params && ts.isPropertyAssignment(params) && ts.isObjectLiteralExpression(params.initializer)) {
          const m = prop(params.initializer, 'magik');
          if (m && ts.isPropertyAssignment(m)) magik = literal(m.initializer, `${file} parameters.magik`, consts);
        }
      } else if (method === 'story' && exported) {
        const { description, tags } = jsDocOf(st);
        stories.set(decl.name.text, { summary: tags.summary?.[0], description });
      }
    }
  }
  return { magik, stories };
}

const ELEMENT = {
  Anchor: 'a', Button: 'button', Div: 'div', Span: 'span', Input: 'input', Select: 'select', TextArea: 'textarea',
  Dialog: 'dialog', Table: 'table', Progress: 'progress', Details: 'details', UList: 'ul', OList: 'ol', LI: 'li',
  Label: 'label', Paragraph: 'p', Pre: 'pre', Form: 'form', FieldSet: 'fieldset', Image: 'img', Heading: 'h1-h6',
  Meter: 'meter', Output: 'output', Quote: 'blockquote', Time: 'time', DList: 'dl', Hr: 'hr',
};

const MG = /^mg-[a-z0-9_-]+$/;

/**
 * The first `mg-*` class of the element a render function returns: the `className` of the
 * returned JSX element, as a literal, the first literal argument of `cx(…)`, or a local constant
 * holding either. Falls back to the first `mg-*` literal in the function.
 * @param {ts.Node} fn
 * @returns {string | null}
 */
function rootClassOf(fn) {
  /** @type {Map<string, ts.Expression>} */
  const locals = new Map();
  /** @type {ts.Expression[]} */
  const returns = [];
  /** @type {string[]} */
  const literals = [];
  const visit = (node, depth) => {
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && MG.test(node.text)) literals.push(node.text);
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) locals.set(node.name.text, node.initializer);
    if (ts.isReturnStatement(node) && node.expression && depth === 1) returns.push(node.expression);
    const nested = ts.isFunctionLike(node);
    ts.forEachChild(node, (child) => visit(child, depth + (nested ? 1 : 0)));
  };
  visit(fn, 0);

  /** @param {ts.Expression | undefined} expr @returns {string | null} */
  const classIn = (expr, hops = 0) => {
    if (!expr || hops > 3) return null;
    while (ts.isParenthesizedExpression(expr)) expr = expr.expression;
    if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
      return expr.text.split(/\s+/).find((c) => MG.test(c)) ?? null;
    }
    if (ts.isTemplateExpression(expr)) return expr.head.text.split(/\s+/).find((c) => MG.test(c)) ?? null;
    if (ts.isCallExpression(expr)) {
      for (const a of expr.arguments) {
        const found = classIn(a, hops);
        if (found) return found;
      }
      return null;
    }
    if (ts.isIdentifier(expr)) return classIn(locals.get(expr.text), hops + 1);
    return null;
  };
  for (let expr of returns) {
    while (ts.isParenthesizedExpression(expr)) expr = expr.expression;
    const el = ts.isJsxElement(expr) ? expr.openingElement : ts.isJsxSelfClosingElement(expr) ? expr : null;
    if (!el) continue;
    for (const attr of el.attributes.properties) {
      if (!ts.isJsxAttribute(attr) || attr.name.getText() !== 'className' || !attr.initializer) continue;
      const init = attr.initializer;
      const found = ts.isStringLiteral(init) ? classIn(init) : ts.isJsxExpression(init) ? classIn(init.expression) : null;
      if (found) return found;
    }
  }
  return literals[0] ?? null;
}

/**
 * Read a component file: for each exported `forwardRef` component, the elements it renders as its
 * root (from the ref type) and the first `mg-*` class of the element it returns.
 * @param {string} file absolute path
 * @returns {Map<string, {elements: string[], rootClass: string | null}>}
 */
export function readComponentSource(file) {
  const sf = parse(file, readFileSync(file, 'utf8'));
  const out = new Map();
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st) || !st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    for (const decl of st.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || !decl.initializer || !ts.isCallExpression(decl.initializer)) continue;
      const call = decl.initializer;
      if (!(ts.isIdentifier(call.expression) && call.expression.text === 'forwardRef')) continue;
      const refType = call.typeArguments?.[0];
      const elements = refType
        ? [...refType.getText(sf).matchAll(/HTML(\w*)Element/g)].map((m) => ELEMENT[m[1]] ?? (m[1] ? m[1].toLowerCase() : 'element'))
        : [];
      const fn = call.arguments[0];
      out.set(decl.name.text, { elements: [...new Set(elements)], rootClass: fn ? rootClassOf(fn) : null });
    }
  }
  return out;
}
