#!/usr/bin/env node
// Magik Design System: prove that the stylesheet built from tokens/src is the stylesheet we ship.
//   node scripts/tokens-verify.mjs                  build in memory, compare with css/tokens.css
//   --against <file>   the reference stylesheet (default css/tokens.css)
//   --css <file>       check this generated stylesheet instead of the in-memory build (for mutation tests)
//   --resolver <file>  build from another resolver document (default tokens/src/magik.resolver.json)
//   --no-browser       skip the Chromium check
//   --strict           a check that cannot run (missing package or schema) is a failure, not a SKIP
// Exits 1 on any difference or failed check. Optional checks (Terrazzo, JSON schema, Chromium) run when
// their package can be imported, from the repo or from $MAGIK_TOOLS_DIR/node_modules; otherwise SKIP.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, relative, resolve as resolvePath } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compute, parseRules, readTokensCss, STATES, themeSets } from './lib/tokens.mjs';
import { colorHex, cssName, flatten, isEmitted, letterSpacingCss, literalCss, loadModel, NS, permutations, resolve, RESOLVER_PATH, ROOT, tokenCss } from './lib/tokens-dtcg.mjs';
import { derivedChanges } from './tokens-derive.mjs';
import { buildOutputs, serialise, TARGETS } from './tokens-build.mjs';

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const AGAINST = resolvePath(arg('--against') || resolvePath(ROOT, 'css/tokens.css'));
const RESOLVER = resolvePath(arg('--resolver') || RESOLVER_PATH);
const CSS_FILE = arg('--css') && resolvePath(arg('--css'));
const BROWSER = !process.argv.includes('--no-browser');
const STRICT = process.argv.includes('--strict');
const rel = (p) => relative(ROOT, p).replace(/\\/g, '/');

let failures = 0;
const fail = (msg) => { failures++; console.log('  FAIL ' + msg); };
const ok = (msg) => console.log('  ok   ' + msg);
const skip = (msg, optional = false) => (STRICT && !optional ? fail('cannot run: ' + msg) : console.log('  SKIP ' + msg));
const section = (title) => console.log('\n' + title);
const norm = (v) => String(v).replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/\s*,\s*/g, ', ').trim().toLowerCase();

const model = loadModel(RESOLVER);
const built = buildOutputs({ model });
const files = serialise(built);
const newCss = CSS_FILE ? readFileSync(CSS_FILE, 'utf8') : built.css;
const oldCss = readTokensCss(AGAINST);
console.log(`reference ${rel(AGAINST)}  vs  generated ${CSS_FILE ? rel(CSS_FILE) : 'build of ' + rel(RESOLVER) + ' (in memory)'}`);

// ---- 0. the files on disk are the current build
section('0. Outputs on disk match the build');
if (CSS_FILE || RESOLVER !== RESOLVER_PATH) skip('custom --css / --resolver', true);
else for (const [key, p] of Object.entries(TARGETS)) {
  const abs = resolvePath(ROOT, p);
  if (!existsSync(abs)) fail(`${p} missing: run npm run tokens`);
  else if (readFileSync(abs, 'utf8').replace(/\r\n/g, '\n') !== files[key]) fail(`${p} is stale: run npm run tokens`);
  else ok(p);
}

// ---- 1. same rule blocks, same selectors, same declarations
section('1. Rule blocks: selectors and declarations (whitespace and case normalised)');
const oldRules = parseRules(oldCss), newRules = parseRules(newCss);
if (oldRules.length !== newRules.length) fail(`${oldRules.length} rule blocks in the reference, ${newRules.length} generated`);
let reordered = 0;
for (let i = 0; i < Math.max(oldRules.length, newRules.length); i++) {
  const a = oldRules[i], b = newRules[i];
  if (!a || !b) continue;
  const label = `block ${i + 1} ${a.selectors[0]}${a.selectors.length > 1 ? ` (+${a.selectors.length - 1})` : ''}`;
  const problems = [];
  if (a.selectors.map(norm).join(' , ') !== b.selectors.map(norm).join(' , ')) problems.push(`selectors ${JSON.stringify(a.selectors)} -> ${JSON.stringify(b.selectors)}`);
  const da = new Map(a.decls.map((d) => [d.name, norm(d.value)])), db = new Map(b.decls.map((d) => [d.name, norm(d.value)]));
  if (da.size !== a.decls.length || db.size !== b.decls.length) problems.push(`duplicate declarations: ${a.decls.length - da.size} -> ${b.decls.length - db.size}`);
  for (const [n, v] of da) if (!db.has(n)) problems.push(`${n} missing`); else if (db.get(n) !== v) problems.push(`${n}: ${v} -> ${db.get(n)}`);
  for (const n of db.keys()) if (!da.has(n)) problems.push(`${n} extra`);
  if (problems.length) fail(`${label}: ${problems.join('; ')}`);
  else {
    const same = a.decls.map((d) => d.name).join() === b.decls.map((d) => d.name).join();
    if (!same) reordered++;
    ok(`${label}: ${a.selectors.length} selector(s), ${a.decls.length} declarations identical${same ? '' : ' (order differs; irrelevant inside one rule with no duplicates)'}`);
  }
}

// ---- 2. the four themes, property by property
section('2. Themes: every custom property on <html>, cascaded value after var(), then resolved colour');
const OLD = themeSets(oldCss), NEW = themeSets(newCss);
for (const [theme, chain] of Object.entries(STATES)) {
  const a = compute(oldRules, chain), b = compute(newRules, chain);
  const names = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  const text = names.filter((n) => norm(a[n]) !== norm(b[n]));
  const resolved = names.filter((n) => OLD.sets[theme][n] !== NEW.sets[theme][n]);
  if (text.length || resolved.length) {
    fail(`${theme}: ${names.length} properties, ${text.length} differ as text, ${resolved.length} differ resolved`);
    for (const n of new Set([...text, ...resolved])) console.log(`         ${n}: ${a[n]} -> ${b[n]}  (resolved ${OLD.sets[theme][n]} -> ${NEW.sets[theme][n]})`);
  } else ok(`${theme.padEnd(10)} ${names.length} properties: 0 differ as text, 0 differ resolved`);
}

// ---- 3. nested islands: every chain of up to three themed elements
section('3. Islands: every chain of 1–3 elements with any theme attributes (the cascade, not just <html>)');
const ATTRS = [{}, { 'data-theme': 'light' }, { 'data-theme': 'dark' }, { 'data-mg-temp': 'warm' },
  { 'data-theme': 'light', 'data-mg-temp': 'warm' }, { 'data-theme': 'dark', 'data-mg-temp': 'warm' }];
const chains = [];
for (const x of ATTRS) { chains.push([x]); for (const y of ATTRS) { chains.push([x, y]); for (const z of ATTRS) chains.push([x, y, z]); } }
let chainDiffs = 0;
for (const chain of chains) {
  const a = compute(oldRules, chain), b = compute(newRules, chain);
  const bad = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((n) => norm(a[n]) !== norm(b[n]));
  if (bad.length) { chainDiffs++; if (chainDiffs <= 5) fail(`${JSON.stringify(chain)}: ${bad.slice(0, 6).join(', ')}${bad.length > 6 ? '…' : ''}`); }
}
if (chainDiffs) fail(`${chainDiffs} of ${chains.length} chains differ`);
else ok(`${chains.length} chains, all properties identical`);

// ---- 4. the existing scripts, run unchanged against the generated stylesheet
section('4. scripts/contrast.mjs and scripts/derive-colors.mjs, unchanged, on both stylesheets');
function runOn(css, script) {
  const dir = mkdtempSync(join(tmpdir(), 'mg-tokens-'));
  try {
    mkdirSync(join(dir, 'scripts', 'lib'), { recursive: true });
    mkdirSync(join(dir, 'css'));
    for (const f of readdirSync(resolvePath(ROOT, 'scripts/lib'))) copyFileSync(resolvePath(ROOT, 'scripts/lib', f), join(dir, 'scripts/lib', f));
    copyFileSync(resolvePath(ROOT, 'scripts', script), join(dir, 'scripts', script));
    writeFileSync(join(dir, 'css', 'tokens.css'), css);
    const r = spawnSync(process.execPath, [join(dir, 'scripts', script)], { encoding: 'utf8' });
    return { status: r.status, out: (r.stdout + r.stderr).replaceAll(dir, '<dir>') };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
for (const script of ['contrast.mjs', 'derive-colors.mjs']) {
  if (!existsSync(resolvePath(ROOT, 'scripts', script))) { skip(`scripts/${script} not present (after the switch)`, true); continue; }
  const a = runOn(oldCss, script), b = runOn(newCss, script);
  if (a.status !== b.status || a.out !== b.out) {
    fail(`${script}: exit ${a.status} -> ${b.status}, output ${a.out === b.out ? 'identical' : 'differs'}`);
    const la = a.out.split('\n'), lb = b.out.split('\n');
    la.forEach((l, i) => { if (l !== lb[i]) console.log(`         - ${l}\n         + ${lb[i]}`); });
  } else if (b.status !== 0) fail(`${script} exits ${b.status} on both stylesheets: ${b.out.trim().split('\n').at(-1)}`);
  else ok(`${script}: exit ${b.status}, ${b.out.split('\n').length} lines of output identical` + (script === 'contrast.mjs' ? ` (${b.out.trim().split('\n').at(-1)})` : ''));
}

// ---- 5. tokens.json: the flat format, same content as today's
section('5. tokens.json (flat): same themes, constants, per-theme values and sources as tokens/tokens.json');
{
  const current = JSON.parse(readFileSync(resolvePath(ROOT, 'tokens/tokens.json'), 'utf8'));
  const flat = JSON.parse(files.flat);
  for (const key of ['themes', 'constant', 'theme', 'source']) {
    const diffs = [];
    const walk = (x, y, path) => {
      if (x && y && typeof x === 'object' && typeof y === 'object') {
        for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], path + '.' + k);
      } else if (x !== y) diffs.push(`${path}: ${JSON.stringify(x)} -> ${JSON.stringify(y)}`);
    };
    walk(current[key], flat[key], key);
    if (diffs.length) fail(`${key}: ${diffs.slice(0, 8).join('; ')}${diffs.length > 8 ? ` (+${diffs.length - 8})` : ''}`);
    else {
      const order = JSON.stringify(Object.keys(current[key])) === JSON.stringify(Object.keys(flat[key]));
      ok(`${key}: ${Object.keys(flat[key]).length} entries identical${order ? '' : ' (key order follows tokens/src)'}`);
    }
  }
}

// ---- 6. the DTCG $value is the truth for tools that ignore $extensions
section('6. Every $value equals what the stylesheet computes, in every permutation; derived values; descriptions');
const perms = permutations(model).map((p) => resolve(model, p));
for (const set of perms) {
  const s = NEW.sets[set.id];
  const bad = [];
  let n = 0;
  for (const t of set.tokens.values()) {
    if (!isEmitted(t)) continue;
    n++;
    const name = cssName(t.id), css = t.$extensions?.[NS]?.css;
    let got = s[name];
    let want;
    if (t.$type === 'color') want = colorHex(t.resolved);
    else if (css && /^clamp\(/.test(css)) { want = literalCss(t.$type, t.resolved); const max = norm(got).match(/^clamp\(.*, ([^,]+)\)$/)?.[1]; if (max === want) continue; }
    else if (css && t.$type === 'number') want = `${t.resolved}em`;
    else if (t.$type === 'typography') { want = literalCss(t.$type, t.resolved); got = norm(got).replace(/clamp\([^()]*, ([^,()]+)\)/g, '$1'); }
    else want = literalCss(t.$type, t.resolved);
    if (norm(want) !== norm(got)) bad.push(`${name} $value ${want}, CSS ${got}`);
  }
  if (bad.length) fail(`${set.id}: ${bad.join('; ')}`);
  else ok(`${set.id.padEnd(10)} ${n} tokens (colour mixes, clamp() maxima, em tracking, type composites included)`);
}
{
  const { changes } = derivedChanges(model);
  if (changes.length) fail(`derived $values out of date (run npm run derive): ${changes.map((c) => `${c.id} ${c.from} -> ${c.to}`).join('; ')}`);
  else ok('derived $values (accent ramp, text colours, mixes) are what scripts/tokens-derive.mjs computes');
  const all = model.files.flatMap((f) => flatten(f));
  const undescribed = all.filter((t) => typeof t.$description !== 'string' || !t.$description.trim());
  if (undescribed.length) fail(`no $description: ${undescribed.map((t) => `${t.file} ${t.id}`).join(', ')}`);
  else ok(`every token declaration has a $description (${all.length} declarations in ${model.files.length} files)`);
}

// ---- 7. tokens.claude.json: loads cleanly (the build checks the grammar) and says the same colours
section('7. tokens.claude.json: every colour in every theme equals the stylesheet');
{
  const claude = built.claude;
  const byName = new Map(claude.color.tokens.map((t) => [t.name, t]));
  const themes = claude.color.themes.map((t) => t.id);
  if (themes[0] !== 'dark-cool') fail(`first theme is ${themes[0]}, the default is dark-cool`);
  const valueIn = (t, theme, seen = 0) => {
    const v = typeof t.value === 'string' ? t.value : (t.value[theme] ?? t.value[themes[0]]);
    const alias = v.match(/^\{(.+)\}$/);
    return alias && seen < 10 ? valueIn(byName.get(alias[1]), theme, seen + 1) : v.toLowerCase();
  };
  const bad = [];
  for (const theme of themes) for (const t of claude.color.tokens) {
    const want = NEW.sets[theme]['--' + t.name];
    if (valueIn(t, theme) !== want) bad.push(`${theme} ${t.name}: ${valueIn(t, theme)} vs ${want}`);
  }
  const emittedColours = [...perms[0].tokens.values()].filter((t) => isEmitted(t) && t.$type === 'color').length;
  if (claude.color.tokens.length !== emittedColours) bad.push(`${claude.color.tokens.length} colour tokens, ${emittedColours} in the source`);
  for (const [fam, val] of Object.entries(claude)) {
    if (fam === 'color' || !Array.isArray(val?.tokens)) continue;
    for (const t of val.tokens) {
      const got = NEW.sets['dark-cool']['--' + t.name];
      if (got === undefined) bad.push(`${fam} ${t.name}: not a property`);
      else if (!got.includes('(') && norm(got) !== norm(t.value)) bad.push(`${fam} ${t.name}: ${t.value} vs ${got}`);
    }
  }
  if (bad.length) fail(bad.slice(0, 10).join('; '));
  else ok(`${claude.color.tokens.length} colours × ${themes.length} themes, ${Object.entries(claude).filter(([k, v]) => k !== 'color' && Array.isArray(v?.tokens)).map(([k, v]) => `${k} ${v.tokens.length}`).join(', ')}; type: ${claude.type.fonts.length} font files, ${claude.type.groups.reduce((n, g) => n + g.styles.length, 0)} styles`);
}

// ---- 8. the type styles in $extensions say what the .mg-text-* classes in css/components.css say
section('8. Type styles ($extensions styles) against the .mg-text-* rules in css/components.css');
{
  // top-level rules whose whole selector is one .mg-text-* class (the first one wins; @media overrides come later)
  const comp = readFileSync(resolvePath(ROOT, 'css/components.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = new Map();
  for (const [, name, body] of comp.matchAll(/(?<=^|\})\s*\.(mg-text-[a-z-]+)\s*\{([^{}]*)\}/g)) if (!rules.has(name)) rules.set(name, body);
  const typo = model.files.find((f) => f.doc.typography).doc.typography;
  const styles = typo.$extensions[NS].styles;
  const ref = (s) => (/^\{(.+)\}$/.test(s) ? `var(${cssName(s.slice(1, -1))})` : s);
  const fontOf = (s) => `${ref(s.fontWeight)} ${ref(s.fontSize)} / ${ref(s.lineHeight)} ${ref(s.fontFamily)}`;
  // the type composites: a rule may set `font: var(--mg-type-x)`, which stands for the composite's shorthand
  const set = perms[0];
  const composites = [...set.tokens.values()].filter((t) => t.$type === 'typography' && isEmitted(t));
  const expand = (font) => {
    const t = composites.find((c) => norm(font) === `var(${cssName(c.id)})`);
    return t ? tokenCss(t, set) : font;
  };
  const bad = [];
  for (const s of styles) {
    const base = s.name.replace(/--.*$/, '');
    let body = rules.get(base);
    if (!body) { bad.push(`${s.name}: no .${base} rule`); continue; }
    const variant = s.name !== base ? rules.get(s.name) : null;
    const prop = (b, p) => b?.match(new RegExp(`(?:^|;|\\s)${p}:\\s*([^;]+);`))?.[1].trim();
    const sizeVar = prop(variant, '--mg-ornament-size') || prop(body, '--mg-ornament-size');
    const font = expand(prop(body, 'font')).replace('var(--mg-ornament-size)', sizeVar || 'var(--mg-ornament-size)');
    const want = fontOf(s);
    if (norm(font) !== norm(want)) bad.push(`${s.name}: font ${font} vs ${want}`);
    if (norm(prop(body, 'letter-spacing') ?? '') !== norm(ref(s.letterSpacing))) bad.push(`${s.name}: letter-spacing ${prop(body, 'letter-spacing')} vs ${ref(s.letterSpacing)}`);
    if ((prop(body, 'text-transform') === 'uppercase') !== (s.textTransform === 'uppercase')) bad.push(`${s.name}: text-transform`);
  }
  const missing = [...rules.keys()].filter((n) => !styles.some((s) => s.name === n));
  if (missing.length) bad.push(`no style for .${missing.join(', .')}`);
  // every composite is the font and letter-spacing of the style of the same step
  for (const t of composites) {
    const s = styles.find((x) => x.name === `mg-text-${t.path.at(-1)}`);
    if (!s) { bad.push(`${cssName(t.id)}: no style mg-text-${t.path.at(-1)}`); continue; }
    if (norm(tokenCss(t, set)) !== norm(fontOf(s))) bad.push(`${cssName(t.id)}: ${tokenCss(t, set)} vs ${s.name} ${fontOf(s)}`);
    if (norm(letterSpacingCss(t, set)) !== norm(ref(s.letterSpacing))) bad.push(`${cssName(t.id)}: letter-spacing ${letterSpacingCss(t, set)} vs ${s.name} ${ref(s.letterSpacing)}`);
  }
  if (bad.length) fail(bad.join('; '));
  else ok(`${styles.length} styles match ${rules.size} rules (font shorthand, letter-spacing, text-transform); ${composites.length} type composites match their styles`);
}

// ---- optional tools, from the repo or $MAGIK_TOOLS_DIR
// Only node_modules of the repo or of $MAGIK_TOOLS_DIR count (never a copy further up the tree).
async function load(pkg) {
  for (const dir of [ROOT, process.env.MAGIK_TOOLS_DIR].filter(Boolean)) {
    let file;
    try { file = createRequire(resolvePath(dir, 'package.json')).resolve(pkg); } catch { continue; }
    const nm = resolvePath(dir, 'node_modules', pkg);
    if (!resolvePath(file).startsWith(nm)) continue;
    const mod = await import(pathToFileURL(file).href);
    const { version } = JSON.parse(readFileSync(resolvePath(nm, 'package.json'), 'utf8'));
    return { mod, label: `${pkg}@${version} (${dir === ROOT ? 'repo' : '$MAGIK_TOOLS_DIR'})` };
  }
  return null;
}

// ---- 9. Terrazzo: an independent DTCG 2025.10 parser, linter and resolver
section('9. Terrazzo: parse + lint tokens/src, and resolve all four permutations independently');
const tz = await load('@terrazzo/parser');
if (!tz) skip('@terrazzo/parser not importable (add it as a devDependency, or set MAGIK_TOOLS_DIR)');
else {
  const { defineConfig, Logger, parse } = tz.mod;
  const rules = { 'core/valid-dimension': ['error', { allowedUnits: ['px', 'rem'] }], 'core/descriptions': ['error', {}], 'core/consistent-naming': ['error', { format: 'kebab-case' }] };
  const url = pathToFileURL(RESOLVER);
  const messages = [];
  const logger = new Logger({ level: 'warn' });
  for (const lvl of ['warn', 'error']) { const orig = logger[lvl].bind(logger); logger[lvl] = (...e) => { messages.push(`${lvl}: ${e.map((x) => x.message).join(' ')}`); return orig(...e); }; }
  try {
    const config = defineConfig({ lint: { rules } }, { cwd: new URL('./', url) });
    const { resolver } = await parse([{ filename: url, src: readFileSync(RESOLVER, 'utf8') }], { config, logger });
    const tzPerms = resolver.listPermutations();
    ok(`${tz.label}: parsed, lint clean with ${Object.keys(rules).join(', ')} + recommended; ${tzPerms.length} permutations, orthogonal: ${resolver.orthogonal}`);
    const show = (t, v) => (t === 'color' ? colorHex(v) : t === 'fontFamily' ? [].concat(v).join(', ') : JSON.stringify(v));
    for (const set of perms) {
      const theirs = resolver.apply(set.input);
      const bad = [];
      const ids = new Set([...set.tokens.keys(), ...Object.keys(theirs)]);
      for (const id of ids) {
        const m = set.tokens.get(id), t = theirs[id];
        if (!m || !t) { bad.push(`${id} only in ${m ? 'ours' : 'Terrazzo'}`); continue; }
        if (m.$type !== t.$type) bad.push(`${id} $type ${m.$type} vs ${t.$type}`);
        else if (show(m.$type, m.resolved) !== show(t.$type, t.$value)) bad.push(`${id} ${show(m.$type, m.resolved)} vs ${show(t.$type, t.$value)}`);
        if (m.$description !== t.$description) bad.push(`${id} $description differs`);
      }
      if (bad.length) fail(`${set.id}: ${bad.slice(0, 8).join('; ')}`);
      else ok(`${set.id.padEnd(10)} ${ids.size} tokens: $type, resolved $value and $description agree with ours`);
    }
  } catch (e) {
    fail(`Terrazzo: ${e.message.split('\n').slice(0, 12).join('\n         ')}`);
  }
  if (messages.length) console.log(messages.map((m) => '         ' + m.split('\n')[0]).join('\n'));
}

// ---- 10. the published JSON schemas of DTCG 2025.10
section('10. JSON Schema: tokens/src against designtokens.org/schemas/2025.10 (format.json, resolver.json)');
const ajvMod = await load('ajv');
// local copies of https://www.designtokens.org/schemas/2025.10/{format,resolver}.json (no network here)
const schemaDir = [resolvePath(ROOT, 'tokens/schemas/2025.10'), process.env.MAGIK_TOOLS_DIR && resolvePath(process.env.MAGIK_TOOLS_DIR, 'schemas')]
  .find((d) => d && existsSync(resolvePath(d, 'format.json')) && existsSync(resolvePath(d, 'resolver.json')));
if (!ajvMod || !schemaDir) skip('needs ajv, and the two published schemas in tokens/schemas/2025.10/ or $MAGIK_TOOLS_DIR/schemas/');
else {
  const Ajv = ajvMod.mod.default?.default ?? ajvMod.mod.default;
  // draft-07 schemas; the "uri-reference" and "json-pointer-uri-fragment" formats are not checked (no ajv-formats)
  const ajv = new Ajv({ allErrors: true, strict: false, logger: false });
  console.log(`  ${ajvMod.label}, schemas from ${schemaDir.replace(/\\/g, '/')}`);
  const check = (schemaFile, docs) => {
    const schema = JSON.parse(readFileSync(resolvePath(schemaDir, schemaFile), 'utf8'));
    const validate = ajv.getSchema(schema.$id) ?? ajv.compile(schema);
    for (const [name, doc] of docs) {
      if (validate(doc)) ok(`${name} valid against ${schemaFile}`);
      else fail(`${name}: ${validate.errors.slice(0, 5).map((e) => `${e.instancePath} ${e.message}`).join('; ')}`);
    }
  };
  check('resolver.json', [[rel(RESOLVER), model.doc]]);
  check('format.json', model.files.map((f) => [f.file, f.doc]));
  check('format.json', [['tokens.dtcg.json (built)', built.dtcg]]);
}

// ---- 11. Chromium: both stylesheets in a real browser
section('11. Chromium: getComputedStyle of every --mg-* property and of every colour token as `color`');
const pwMod = BROWSER ? await load('playwright') : null;
if (!pwMod) skip(BROWSER ? 'playwright not importable' : '--no-browser', !BROWSER);
else {
  const pw = pwMod.mod.default ?? pwMod.mod;
  let browser;
  try {
    browser = await pw.chromium.launch().catch(() => pw.chromium.launch({ channel: 'chrome' }));
    const page = await browser.newPage();
    const colourNames = [...perms[0].tokens.values()].filter((t) => isEmitted(t) && t.$type === 'color').map((t) => cssName(t.id));
    const sample = (css) => page.evaluate(([css, chains, colours]) => {
      const out = [];
      for (const chain of chains) {
        document.head.innerHTML = '';
        const style = document.createElement('style');
        style.textContent = css;
        document.head.append(style);
        const html = document.documentElement;
        for (const a of [...html.attributes]) html.removeAttribute(a.name);
        for (const [k, v] of Object.entries(chain[0])) html.setAttribute(k, v);
        document.body.innerHTML = '';
        let el = document.body;
        for (const attrs of chain.slice(1)) { const d = document.createElement('div'); for (const [k, v] of Object.entries(attrs)) d.setAttribute(k, v); el.append(d); el = d; }
        const probe = document.createElement('i');
        el.append(probe);
        const cs = getComputedStyle(el === document.body ? html : el);
        const props = {};
        for (let i = 0; i < cs.length; i++) if (cs[i].startsWith('--mg-')) props[cs[i]] = cs.getPropertyValue(cs[i]).trim();
        for (const c of colours) { probe.style.color = `var(${c})`; props['color:' + c] = getComputedStyle(probe).color; }
        out.push(props);
      }
      return out;
    }, [css, chains, colourNames]);
    const a = await sample(oldCss), b = await sample(newCss);
    let diffs = 0, values = 0;
    a.forEach((pa, i) => {
      for (const k of new Set([...Object.keys(pa), ...Object.keys(b[i])])) {
        values++;
        if (pa[k] !== b[i][k]) { diffs++; if (diffs <= 8) fail(`${JSON.stringify(chains[i])} ${k}: ${pa[k]} -> ${b[i][k]}`); }
      }
    });
    if (diffs) fail(`${diffs} of ${values} computed values differ`);
    else ok(`${pwMod.label}, Chromium ${browser.version()}: ${chains.length} chains, ${values} computed values (properties + ${colourNames.length} colours as rgb), all identical`);
  } catch (e) {
    fail('Chromium: ' + e.message.split('\n')[0]);
  } finally { await browser?.close(); }
}

console.log(failures ? `\n${failures} failure(s).` : `\nAll checks pass${reordered ? ` (${reordered} rule block(s) list their declarations in another order)` : ''}.`);
process.exit(failures ? 1 : 0);
