// Check `setup`: the package resolves (and which version); the app imports the stylesheet and the
// behaviours once (the imports of llms.txt / docs/install.md); `class="mg"` sits on <html> of the
// HTML entry or root layout (best effort: "not found" rather than a guess); one React, shared by
// the app and the package (read from node_modules, no subprocess).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findPackageDir, readJsonSafe, realpathOr, relTo } from '../project.mjs';

const STYLESHEET = [
  /(?:^|[\s;])import\s+['"]magik-design-system\/(?:dist\/magik(?:\.min)?\.css|magik\.css)['"]/,
  /require\(\s*['"]magik-design-system\/(?:dist\/magik(?:\.min)?\.css|magik\.css)['"]\s*\)/,
  /@import\s+(?:url\()?\s*['"]?[^'")]*magik-design-system\/(?:dist\/magik(?:\.min)?\.css|magik\.css)/,
  /<link\b[^>]*href=["'][^"']*magik(?:\.min)?\.css/,
];
const BEHAVIOURS = [
  /(?:^|[\s;])import\s+(?:[\w*{}\s,]+\s+from\s+)?['"]magik-design-system(?:\/js\/magik(?:\.js)?)?['"]/,
  /(?:require|import)\(\s*['"]magik-design-system(?:\/js\/magik(?:\.js)?)?['"]\s*\)/,
  /<script\b[^>]*src=["'][^"']*\/magik\.js/,
];
const DEEP = /['"]magik-design-system\/(?:dist\/react|src|lint|tools|css\/(?!tokens))[^'"]*['"]/;
const REACT_IMPORT = /from\s+['"]magik-design-system\/react['"]/;

const ENTRIES = [
  'index.html', 'public/index.html', 'src/index.html',
  ...['app', 'src/app'].flatMap((d) => ['tsx', 'jsx', 'ts', 'js'].map((x) => `${d}/layout.${x}`)),
  ...['pages', 'src/pages'].flatMap((d) => ['tsx', 'jsx', 'ts', 'js'].map((x) => `${d}/_document.${x}`)),
];

/** Lines of `text` where `res` match: [{ line }]. */
function sites(text, res) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(l)) return;
    if (res.some((r) => r.test(l))) out.push(i + 1);
  });
  return out;
}

/** Every copy of React under node_modules (one level of nesting), by realpath. */
function reactCopies(root) {
  const nm = join(root, 'node_modules');
  const found = new Map();
  const add = (dir) => {
    const pkg = readJsonSafe(join(dir, 'package.json'));
    if (pkg?.name === 'react') found.set(realpathOr(dir), { path: relTo(root, dir), version: pkg.version });
  };
  if (!existsSync(nm)) return found;
  add(join(nm, 'react'));
  let names = [];
  try {
    names = readdirSync(nm);
  } catch {
    return found;
  }
  for (const n of names) {
    if (n.startsWith('.')) continue;
    const dirs = n.startsWith('@') ? (() => {
      try {
        return readdirSync(join(nm, n)).map((m) => join(nm, n, m));
      } catch {
        return [];
      }
    })() : [join(nm, n)];
    for (const d of dirs) if (existsSync(join(d, 'node_modules', 'react'))) add(join(d, 'node_modules', 'react'));
  }
  return found;
}

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function setupCheck(ctx) {
  const { root, pkg } = ctx;
  const findings = [];
  const notes = [];
  const f = (severity, message, file = null, line = null) => findings.push({ rule: 'doctor/setup', severity, file, line, column: null, message });

  if (pkg.how === 'engine') {
    f('error', `magik-design-system is not installed in this project (no node_modules/magik-design-system here or above): npm i git+https://github.com/mariusz-peplinski/magik-design-system.git#v${pkg.version}. Checked against the doctor's own copy (${pkg.version}) instead.`, 'package.json');
  } else {
    notes.push(pkg.how === 'self' ? `this is magik-design-system ${pkg.version} itself` : `magik-design-system ${pkg.version} at ${relTo(root, pkg.pkgRoot)}`);
  }
  if (pkg.how === 'self') return { findings, notes, detail: `self ${pkg.version}` };

  // the imports, over the project's source, CSS and HTML files
  const candidates = ctx.files.filter((x) => /\.(?:[cm]?[jt]sx?|css|html?)$/.test(x) && !/\.(?:test|spec|stories)\.[^.]+$/.test(x));
  const css = [];
  const js = [];
  const deep = [];
  let reactFiles = 0;
  for (const file of candidates) {
    let text;
    try {
      text = readFileSync(join(root, file), 'utf8');
    } catch {
      continue;
    }
    if (!text.includes('magik')) continue;
    for (const line of sites(text, STYLESHEET)) css.push({ file, line });
    for (const line of sites(text, BEHAVIOURS)) js.push({ file, line });
    for (const line of sites(text, [DEEP])) deep.push({ file, line });
    if (REACT_IMPORT.test(text)) reactFiles++;
  }
  const where = (list) => list.map((s) => `${s.file}:${s.line}`).join(', ');
  if (!css.length) f('error', "The Magik stylesheet is not imported: add `import 'magik-design-system/dist/magik.css';` once, in the app entry (main.tsx, app/layout.tsx). Without it no component has its look.");
  else if (css.length > 1) f('warn', `The Magik stylesheet is imported ${css.length} times (${where(css)}): import it once, in the app entry.`, css[1].file, css[1].line);
  if (!js.length) f('warn', "The Magik behaviours are not imported: add `import 'magik-design-system';` once, in the app entry. Menus, dialogs, spinners and confirm-once buttons need it.");
  else if (js.length > 1) f('warn', `The Magik behaviours are imported ${js.length} times (${where(js)}): import 'magik-design-system' once, in the app entry.`, js[1].file, js[1].line);
  for (const d of deep) f('warn', "Deep import into the package's internals: import components from 'magik-design-system/react' (and the CSS from 'magik-design-system/dist/magik.css').", d.file, d.line);
  notes.push(`stylesheet imported at ${css.length ? where(css) : 'nowhere'}; behaviours at ${js.length ? where(js) : 'nowhere'}; ${reactFiles} file(s) import magik-design-system/react`);

  // class="mg" on <html>
  const entries = ENTRIES.filter((e) => existsSync(join(root, e)));
  let withHtml = 0;
  for (const e of entries) {
    const text = readFileSync(join(root, e), 'utf8');
    const m = /<(html|Html)\b([^>]*)>/.exec(text);
    if (!m) continue;
    withHtml++;
    const line = text.slice(0, m.index).split('\n').length;
    if (!/\bclass(?:Name)?\s*=\s*(?:\{[^}]*|["'`][^"'`]*)\bmg\b(?![-\w])/.test(m[2])) {
      f('warn', `<html> in ${e} has no class "mg": add class="mg" (className="mg" in JSX) to turn on Magik's base layer (body font and colour, headings, links, focus).`, e, line);
    }
  }
  if (!withHtml) notes.push(`class="mg" on <html>: not found (no <html> in ${entries.length ? entries.join(', ') : 'index.html, app/layout.*, pages/_document.*'}); check it by hand`);

  // one React, shared by the app and the package
  const usesReact = reactFiles > 0 || existsSync(join(pkg.pkgRoot, 'dist', 'react'));
  const appReact = findPackageDir('react', root);
  const pkgReact = findPackageDir('react', pkg.pkgRoot);
  const copies = reactCopies(root);
  if (reactFiles > 0 && !appReact) f('error', 'The project imports magik-design-system/react but React is not installed: npm i react react-dom.', 'package.json');
  else if (usesReact && appReact && pkgReact && realpathOr(appReact) !== realpathOr(pkgReact)) {
    const v = (d) => readJsonSafe(join(d, 'package.json'))?.version;
    f('error', `Two copies of React: the app gets ${relTo(root, appReact)} (${v(appReact)}), magik-design-system gets ${relTo(root, pkgReact)} (${v(pkgReact)}). Hooks break across copies: align the versions and run npm dedupe.`, 'package.json');
  }
  if (copies.size > 1) notes.push(`React copies under node_modules: ${[...copies.values()].map((c) => `${c.path} ${c.version}`).sort().join(', ')}`);
  else if (appReact) notes.push(`React ${readJsonSafe(join(appReact, 'package.json'))?.version} (one copy)`);
  return { findings, notes, detail: pkg.version };
}
