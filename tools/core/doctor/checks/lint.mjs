// Checks `lint-js` (oxlint, or ESLint, or both, with the package's agent preset) and `lint-css`
// (stylelint with the package config). The project's own lint config is only reported on: it is
// present, it extends the Magik preset, it does not switch a magik/* rule off or down. Nothing in
// it changes what doctor finds.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CSS_EXT, LINT_JS_EXT, readJsonSafe } from '../project.mjs';
import { findBin, resolvable, runEslint, runOxlint, runStylelint } from '../engines.mjs';

const OXLINT_CONFIGS = ['oxlint.config.mts', 'oxlint.config.ts', 'oxlint.config.mjs', 'oxlint.config.js', '.oxlintrc.json', '.oxlintrc.jsonc'];
const ESLINT_CONFIGS = ['eslint.config.mjs', 'eslint.config.js', 'eslint.config.cjs', 'eslint.config.ts', 'eslint.config.mts', 'eslint.config.cts', '.eslintrc.json', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc'];
const STYLELINT_CONFIGS = ['stylelint.config.mjs', 'stylelint.config.js', 'stylelint.config.cjs', 'stylelint.config.ts', '.stylelintrc', '.stylelintrc.json', '.stylelintrc.js', '.stylelintrc.mjs', '.stylelintrc.cjs', '.stylelintrc.yaml', '.stylelintrc.yml'];

/** "magik/x": "off" | "allow" | "warn" | 0 | 1 | ["off", …] (JS and JSON configs). */
const WEAKENED_JS = /["']?(magik\/[\w-]+)["']?\s*:\s*(?:["'](off|allow|warn)["']|(0|1)\b|\[\s*(?:["'](off|allow|warn)["']|(0|1)\b))/g;
/** "magik/x": null | false | [null …] (stylelint). */
const WEAKENED_CSS = /["']?(magik\/[\w-]+)["']?\s*:\s*(?:(null|false)\b|\[\s*(null|false)\b)/g;

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/**
 * Findings and notes about the project's own lint configs (at the root, and nested ones among
 * `files`, e.g. src/.oxlintrc.json).
 * @param {string} root
 * @param {'js'|'css'} kind
 * @param {string[]} [files] the project's files
 */
export function reportProjectConfig(root, kind, files = []) {
  const findings = [];
  const notes = [];
  const sets =
    kind === 'js'
      ? [
          { tool: 'oxlint', names: OXLINT_CONFIGS, magik: /magik-design-system\/(oxlint|eslint-plugin)|oxlint\/preset/ },
          { tool: 'ESLint', names: ESLINT_CONFIGS, magik: /magik-design-system\/eslint/ },
        ]
      : [{ tool: 'stylelint', names: STYLELINT_CONFIGS, magik: /magik-design-system\/stylelint/ }];
  let any = false;
  for (const s of sets) {
    const nested = files.filter((f) => f.includes('/') && s.names.includes(f.slice(f.lastIndexOf('/') + 1)));
    for (const name of [...s.names, ...nested]) {
      const file = join(root, ...name.split('/'));
      if (!existsSync(file)) continue;
      any = true;
      const text = readFileSync(file, 'utf8');
      // a nested config only adds to the root one; it need not extend the preset itself
      if (!name.includes('/') && !s.magik.test(text)) {
        findings.push({ rule: 'doctor/lint-config', severity: 'warn', file: name, line: null, column: null, message: `${name} does not extend the Magik ${s.tool} preset, so your editor and \`npm run lint\` miss what doctor finds. Extend magik-design-system/${s.tool === 'stylelint' ? 'stylelint' : s.tool === 'ESLint' ? 'eslint' : 'oxlint'} (npx magik init --lint).` });
      }
      for (const m of text.matchAll(kind === 'js' ? WEAKENED_JS : WEAKENED_CSS)) {
        const level = m[2] ?? m[3] ?? m[4] ?? m[5];
        findings.push({
          rule: 'doctor/lint-config',
          severity: 'warn',
          file: name,
          line: lineOf(text, m.index),
          column: null,
          message: `${name} sets ${m[1]} to ${level}. doctor lints with the package preset anyway, so this only hides the rule from your editor and local lint; restore it.`,
        });
      }
      notes.push(`project ${s.tool} config: ${name}`);
    }
  }
  if (kind === 'css' && !any && readJsonSafe(join(root, 'package.json'))?.stylelint) {
    any = true;
    notes.push('project stylelint config: package.json "stylelint"');
  }
  if (!any) notes.push(`no project ${kind === 'js' ? 'oxlint/ESLint' : 'stylelint'} config (doctor does not need one; your editor does: npx magik init --lint)`);
  const ignores = (kind === 'js' ? ['.eslintignore', '.oxlintignore'] : ['.stylelintignore']).filter((n) => existsSync(join(root, n)));
  if (ignores.length) notes.push(`${ignores.join(', ')}: not used by doctor (it skips only .gitignore'd files and build output)`);
  return { findings, notes };
}

/** Drop findings on lines an approved disable comment covers. */
async function withoutApproved(ctx, findings) {
  const covered = await ctx.approved;
  let dropped = 0;
  const kept = findings.filter((f) => {
    const hit = f.file && f.line && covered.get(f.file)?.has(f.line);
    if (hit) dropped++;
    return !hit;
  });
  return { kept, dropped };
}

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function lintJsCheck(ctx) {
  const files = ctx.mode === 'files' ? ctx.targets.filter((f) => LINT_JS_EXT.test(f) && !/\.d\.[cm]?ts$/.test(f)) : ctx.js.files;
  const config = ctx.mode === 'full' ? reportProjectConfig(ctx.root, 'js', ctx.files) : { findings: [], notes: [] };
  const notes = [...config.notes];
  if (ctx.mode === 'full') {
    notes.unshift(`linted ${ctx.js.roots.join(', ')} (${files.length} files)`);
    const left = Object.entries(ctx.js.left);
    if (left.length) notes.push(`JS/TS not linted (outside ${ctx.js.roots.join(', ')}): ${left.map(([d, n]) => `${d} ${n}`).join(', ')}; --glob widens the scope`);
  }
  if (!files.length) return { findings: config.findings, notes, detail: 'no JS/TS files' };

  const from = [ctx.root, ctx.pkg.pkgRoot];
  const ox = findBin('oxlint', from);
  const es = findBin('eslint', from);
  const want = ctx.opts.engine;
  const engines = want === 'both' ? [ox && 'oxlint', es && 'eslint'].filter(Boolean) : want === 'oxlint' ? (ox ? ['oxlint'] : []) : want === 'eslint' ? (es ? ['eslint'] : []) : ox ? ['oxlint'] : es ? ['eslint'] : [];
  if (!engines.length) {
    const what = want === 'auto' || want === 'both' ? 'neither oxlint nor ESLint is installed' : `${want} is not installed`;
    return { skippedReason: `${what} (npm i -D ${want === 'eslint' ? 'eslint typescript-eslint' : 'oxlint'})`, findings: config.findings, notes };
  }
  if (want === 'both' && engines.length < 2) notes.push(`--engine both: only ${engines[0]} is installed`);

  const runs = {};
  const jobs = [];
  if (engines.includes('oxlint')) jobs.push(runOxlint({ bin: ox.bin, root: ctx.root, files, pkgRoot: ctx.pkg.pkgRoot, env: ctx.childEnv, lintData: ctx.opts.lintData }).then((r) => (runs.oxlint = r)));
  if (engines.includes('eslint')) {
    const ts = resolvable('typescript-eslint', [ctx.pkg.pkgRoot]) || resolvable('@typescript-eslint/parser', [ctx.pkg.pkgRoot]);
    const esFiles = ts ? files : files.filter((f) => /\.(js|jsx|mjs)$/.test(f));
    if (!ts && esFiles.length < files.length) notes.push(`ESLint: typescript-eslint is not installed, so ${files.length - esFiles.length} .ts/.tsx file(s) were not linted by ESLint (npm i -D typescript-eslint)`);
    if (esFiles.length) jobs.push(runEslint({ bin: es.bin, root: ctx.root, files: esFiles, pkgRoot: ctx.pkg.pkgRoot, env: ctx.childEnv }).then((r) => (runs.eslint = r)));
    else if (engines.length === 1) return { skippedReason: 'ESLint without typescript-eslint cannot lint .ts/.tsx (npm i -D typescript-eslint, or oxlint)', findings: config.findings, notes };
  }
  await Promise.all(jobs);
  for (const [name, r] of Object.entries(runs)) {
    if (!r.ok) return { error: r.error, findings: config.findings, notes };
    ctx.timings[name] = Math.round(r.ms);
  }
  const used = Object.keys(runs);
  notes.push(`engine: ${used.map((n) => `${n} ${(n === 'oxlint' ? ox : es).version}`).join(' + ')}, agent preset of the installed package`);

  let all = runs.oxlint?.findings ?? runs.eslint.findings;
  const parity = [];
  if (runs.oxlint && runs.eslint) {
    // union of both engines; magik/* findings only one engine reports are a canary of the
    // (alpha) JS-plugin API. Files with a disable comment are not compared: oxlint honours inline
    // disables, the ESLint agent preset does not.
    const key = (f) => `${f.rule}|${f.file}|${f.line}|${f.column}`;
    const oxKeys = new Set(runs.oxlint.findings.map(key));
    const esKeys = new Set(runs.eslint.findings.map(key));
    // native rules may place the column differently per engine: one finding per rule and line
    const lineKey = (f) => `${f.rule}|${f.file}|${f.line}`;
    const oxLines = new Set(runs.oxlint.findings.filter((f) => !f.rule.startsWith('magik/')).map(lineKey));
    all = [...runs.oxlint.findings, ...runs.eslint.findings.filter((f) => !oxKeys.has(key(f)) && !(!f.rule.startsWith('magik/') && oxLines.has(lineKey(f))))];
    const disabled = new Set([...(await ctx.disables).hits, ...(await ctx.disables).allowed].map((h) => h.file));
    const compare = (f) => f.rule.startsWith('magik/') && !disabled.has(f.file);
    for (const [only, other, list, keys] of [
      ['oxlint', 'ESLint', runs.oxlint.findings, esKeys],
      ['ESLint', 'oxlint', runs.eslint.findings, oxKeys],
    ]) {
      for (const f of list.filter((x) => compare(x) && !keys.has(key(x)))) {
        parity.push({ rule: 'doctor/engine-parity', severity: 'warn', file: f.file, line: f.line, column: f.column, message: `Only ${only} reports ${f.rule} here, ${other} does not: the engines disagree (a canary for oxlint's JS-plugin API). Fix the finding; report the disagreement to the design system (magik gap "engine parity: ${f.rule}").` });
      }
    }
    if (disabled.size) notes.push(`engine parity: ${disabled.size} file(s) with disable comments not compared`);
  }
  const { kept, dropped } = await withoutApproved(ctx, all);
  if (dropped) notes.push(`${dropped} finding(s) on lines of approved disable comments not reported`);
  return { findings: [...kept, ...parity, ...config.findings], notes, detail: used.join('+') };
}

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function lintCssCheck(ctx) {
  const files = ctx.mode === 'files' ? ctx.targets.filter((f) => CSS_EXT.test(f)) : ctx.css;
  const config = ctx.mode === 'full' ? reportProjectConfig(ctx.root, 'css', ctx.files) : { findings: [], notes: [] };
  const notes = [...config.notes];
  if (!files.length) return { findings: config.findings, notes, detail: 'no CSS files' };
  const sl = findBin('stylelint', [ctx.root, ctx.pkg.pkgRoot]);
  if (!sl) return { skippedReason: `stylelint is not installed (npm i -D stylelint); ${files.length} CSS file(s) not linted`, findings: config.findings, notes };
  const r = await runStylelint({ bin: sl.bin, root: ctx.root, files, pkgRoot: ctx.pkg.pkgRoot, env: ctx.childEnv });
  if (!r.ok) return { error: r.error, findings: config.findings, notes };
  ctx.timings.stylelint = Math.round(r.ms);
  notes.unshift(`linted ${files.length} CSS file(s) with stylelint ${sl.version}, config of the installed package`);
  const { kept, dropped } = await withoutApproved(ctx, r.findings);
  if (dropped) notes.push(`${dropped} finding(s) on lines of approved disable comments not reported`);
  return { findings: [...kept, ...config.findings], notes, detail: 'stylelint' };
}
