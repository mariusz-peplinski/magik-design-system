#!/usr/bin/env node
// Validate manifest/ and print a coverage report. Structuring the content is what exposes the
// gaps (Atlassian's lesson): this lists them.
//
//   node tools/build/check.mjs [--manifest <dir>] [--json] [--strict]
//
// Errors (exit 1): a component without summary, @useWhen, @import or a manifest story; a story or
// subcomponent without @summary / @import; a token without a description; a rule without a level;
// a Storybook docgen error. Warnings (exit 0 unless --strict): the softer gaps, such as no
// @avoidWhen, an alternative that names nothing that exists, a @see anchor that does not resolve.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { REPO, parseArgv, readJson, isMain } from './util.mjs';

const LEVELS = new Set(['must', 'must-not', 'should', 'should-not']);
const KNOWN_TYPES = new Set(['ReactNode', 'ReactElement', 'JSX', 'Element', 'HTMLElement', 'Record', 'Array', 'Partial', 'Readonly', 'CSSProperties', 'Date']);

/** GitHub-style heading anchors of a markdown file. */
function anchorsOf(file) {
  const seen = new Map();
  const anchors = new Set();
  let fence = false;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (/^```/.test(line)) fence = !fence;
    const m = !fence && line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const base = m[1]
      .replace(/`/g, '')
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    anchors.add(n ? `${base}-${n}` : base);
  }
  return anchors;
}

/**
 * @param {{ manifest: string, root?: string }} options
 */
export function checkManifest({ manifest, root = REPO }) {
  const dir = resolve(manifest);
  const read = (f) => readJson(join(dir, f));
  const { components } = read('components.json');
  const { tokens } = read('tokens.json');
  const { rules } = read('rules.json');
  const { entries: glossary } = read('glossary.json');
  const { classes } = read('classes.json');
  /** @type {{ where: string, message: string }[]} */
  const errors = [];
  /** @type {{ where: string, message: string }[]} */
  const warnings = [];
  const err = (where, message) => errors.push({ where, message });
  const warn = (where, message) => warnings.push({ where, message });
  const anchorCache = new Map();

  const checkSee = (where, see) => {
    for (const s of see) {
      const m = s.match(/^([^\s#()]+)(?:#([^\s()]+))?/);
      if (!m) continue;
      const file = join(root, m[1]);
      if (!existsSync(file)) {
        warn(where, `@see ${s}: ${m[1]} does not exist`);
        continue;
      }
      if (m[2] && /\.md$/.test(m[1])) {
        if (!anchorCache.has(file)) anchorCache.set(file, anchorsOf(file));
        if (!anchorCache.get(file).has(m[2])) warn(where, `@see ${s}: no heading #${m[2]} in ${m[1]}`);
      }
    }
  };

  const coverage = [];
  for (const c of components) {
    const w = c.name;
    if (c.error) {
      err(w, `Storybook could not document it: ${c.error.name}: ${c.error.message}`);
      continue;
    }
    if (!c.summary) err(w, 'no @summary');
    if (!c.usage.useWhen.length) err(w, 'no @useWhen');
    if (!c.import) err(w, 'no @import');
    const manifestStories = c.stories.filter((s) => s.inManifest);
    if (!manifestStories.length) err(w, 'no story in the manifest (every story is tagged !manifest)');
    for (const s of c.stories) {
      if (!s.summary && !s.testOnly) err(`${w}/${s.exportName}`, 'story has no @summary');
      if (s.inManifest && !s.snippet) warn(`${w}/${s.exportName}`, 'manifest story has no snippet');
      if (s.error) err(`${w}/${s.exportName}`, `story error: ${s.error.message}`);
    }
    if (manifestStories.length > 7) warn(w, `${manifestStories.length} stories in the manifest; the conventions keep about seven`);
    if (!c.usage.avoidWhen.length) warn(w, 'no @avoidWhen (when NOT to use it)');
    if (!c.usage.alternatives.length) warn(w, 'no @alternative');
    if (!c.usage.rules.length) warn(w, 'no @must / @mustNot / @should / @shouldNot rule');
    for (const a of c.usage.alternatives) {
      if (!a.component && !a.classes?.length) warn(w, `@alternative "${a.name}" names no component in the manifest and no mg-* class`);
    }
    for (const p of c.props) if (!p.description) warn(w, `prop ${p.name} has no description`);
    for (const p of c.props) {
      // docgen shows a named alias mixed with other types (SpinnerPreset | (string & {})) unexpanded
      const aliases = (p.type.match(/\b[A-Z][A-Za-z0-9]*\b/g) ?? []).filter((t) => !KNOWN_TYPES.has(t));
      if (aliases.length && !aliases.every((t) => p.description.includes(t))) {
        warn(w, `prop ${p.name}: type ${p.type} names ${aliases.join(', ')}, which the manifest does not expand; list the allowed values in the prop's JSDoc`);
      }
    }
    if (!c.demoBlock) warn(w, 'no demo block in demo/index.html (parameters.magik.demo)');
    if (!c.group) warn(w, 'no group (the demo block sits in no demo-group section)');
    if (!c.renders.rootClass) warn(w, 'root mg-* class not found in the component source');
    checkSee(w, c.see);
    for (const s of c.subcomponents) {
      const sw = `${w}/${s.name}`;
      if (!s.summary) err(sw, 'subcomponent has no @summary');
      if (!s.import) err(sw, 'subcomponent has no @import');
      const u = s.usage;
      if (!u.useWhen.length && !u.rules.length) warn(sw, 'subcomponent has no usage tags (@useWhen, @must…)');
      for (const p of s.props) if (!p.description) warn(sw, `prop ${p.name} has no description`);
      checkSee(sw, s.see);
    }
    const count = (lvl) => c.usage.rules.filter((r) => r.level === lvl).length;
    coverage.push({
      component: c.name,
      group: c.group,
      useWhen: c.usage.useWhen.length,
      avoidWhen: c.usage.avoidWhen.length,
      alternatives: c.usage.alternatives.length,
      must: count('must'),
      mustNot: count('must-not'),
      should: count('should'),
      shouldNot: count('should-not'),
      props: c.props.length,
      propsDescribed: c.props.filter((p) => p.description).length,
      storiesInManifest: manifestStories.length,
      stories: c.stories.length,
      classes: c.classes.length,
      subcomponents: c.subcomponents.length,
    });
  }

  for (const t of tokens) {
    if (!t.description) err(t.name, 'token has no description');
    if (!t.type) err(t.name, 'token has no $type');
  }
  for (const r of rules) {
    if (!LEVELS.has(r.level)) err(r.id, `rule has no valid level (${r.level})`);
    if (!r.text) err(r.id, 'rule has no text');
  }
  const unchecked = rules.filter((r) => !r.check);
  const enforceable = rules.filter((r) => r.tier !== 'adjustable');

  const summary = {
    components: components.length,
    tokens: { total: tokens.length, described: tokens.filter((t) => t.description).length },
    rules: {
      total: rules.length,
      byTier: Object.fromEntries(['fixed', 'adjustable', 'forbidden'].map((t) => [t, rules.filter((r) => r.tier === t).length])),
      withCheck: rules.length - unchecked.length,
      enforceableWithoutCheck: enforceable.filter((r) => !r.check).length,
    },
    glossary: Object.fromEntries(['component', 'classes', 'missing'].map((s) => [s, glossary.filter((g) => g.status === s).length])),
    classes: {
      total: classes.length,
      owned: classes.filter((c) => c.owner).length,
      renderedByComponents: classes.filter((c) => c.usedBy.length).length,
    },
  };
  return { ok: errors.length === 0, errors, warnings, coverage, summary };
}

/** Plain-text report. */
export function formatReport(result) {
  const out = [];
  const { summary: s } = result;
  out.push('Magik manifest check');
  out.push('');
  out.push('Components (usage tags from JSDoc)');
  const head = ['component', 'useWhen', 'avoidWhen', 'altern.', 'must', 'mustNot', 'should', 'shouldNot', 'props', 'stories', 'classes'];
  const rows = result.coverage.map((c) => [
    c.component,
    c.useWhen,
    c.avoidWhen,
    c.alternatives,
    c.must,
    c.mustNot,
    c.should,
    c.shouldNot,
    `${c.propsDescribed}/${c.props}`,
    `${c.storiesInManifest}/${c.stories}`,
    c.classes,
  ]);
  const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)));
  out.push(`  ${head.map((h, i) => h.padEnd(widths[i])).join('  ')}`);
  for (const r of rows) out.push(`  ${r.map((v, i) => String(v).padEnd(widths[i])).join('  ')}`);
  out.push('');
  out.push(`Tokens: ${s.tokens.described}/${s.tokens.total} described`);
  out.push(
    `Rules: ${s.rules.total} (fixed ${s.rules.byTier.fixed}, adjustable ${s.rules.byTier.adjustable}, forbidden ${s.rules.byTier.forbidden}); ` +
      `${s.rules.withCheck} have a lint/doctor check, ${s.rules.enforceableWithoutCheck} fixed/forbidden rules have none yet`,
  );
  out.push(`Glossary: ${s.glossary.component} -> React component, ${s.glossary.classes} -> classes only, ${s.glossary.missing} missing in Magik`);
  out.push(`Classes: ${s.classes.total} in css/, ${s.classes.owned} owned by a React component, ${s.classes.renderedByComponents} rendered by one`);
  out.push('');
  out.push(`Errors: ${result.errors.length}`);
  for (const e of result.errors) out.push(`  ✗ ${e.where}: ${e.message}`);
  out.push(`Warnings (gaps): ${result.warnings.length}`);
  for (const w of result.warnings) out.push(`  ! ${w.where}: ${w.message}`);
  return out.join('\n');
}

if (isMain(import.meta.url)) {
  const { opts } = parseArgv(process.argv.slice(2), ['json', 'strict']);
  const manifest = resolve(String(opts.manifest ?? join(REPO, 'manifest')));
  try {
    const result = checkManifest({ manifest });
    console.log(opts.json ? JSON.stringify(result, null, 2) : formatReport(result));
    process.exitCode = result.errors.length || (opts.strict && result.warnings.length) ? 1 : 0;
  } catch (e) {
    console.error(`check: ${e.message}`);
    process.exitCode = 1;
  }
}
