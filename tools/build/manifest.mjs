#!/usr/bin/env node
// Build manifest/: the machine-readable Magik data every channel (llms.txt, docs, the CLI, the MCP
// server, the linter) is generated from. One source: the component source (JSDoc + custom tags,
// typed props, stories with @summary) as Storybook extracted it at build time, plus the DTCG
// tokens, the CSS, the demo catalogue and docs/guidelines.md.
//
//   node tools/build/manifest.mjs [--storybook <built storybook>] [--out <dir>] [--quiet]
//
// --storybook defaults to $MAGIK_STORYBOOK_STATIC, then storybook-static. --out defaults to manifest/.
// Output is deterministic (stable order, no timestamps), so a diff of manifest/ shows real changes.
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { blockOf, kindOf, readCss } from './css-read.mjs';
import { readDemo } from './demo-read.mjs';
import { readGuidelines } from './guidelines-read.mjs';
import { readComponentSource, readStoriesSource } from './source-read.mjs';
import { openStorybook } from './storybook-read.mjs';
import { THEMES, readTokens } from './tokens-read.mjs';
import { REPO, parseArgv, readJson, writeJson, writeText, isMain } from './util.mjs';

export const SCHEMA_VERSION = 1;

// The audit's rule table (tools/core/audit/check.mjs RULES: rule -> { ids: guideline ids }), read once.
// The audit is optional to the build: without it, guidelines just list fewer checks.
let AUDIT_RULES = {};
let AUDIT_ERROR = null;
if (existsSync(join(REPO, 'tools', 'core', 'audit', 'check.mjs'))) {
  try {
    AUDIT_RULES = (await import('../core/audit/check.mjs')).RULES ?? {};
  } catch (e) {
    AUDIT_ERROR = e instanceof Error ? e.message : String(e);
  }
}

/**
 * Guideline rule id -> the ids of the checks that enforce it, sorted (magik/* lint rules first, then
 * other lint rules, audit/*, doctor/*): lint/rules.json (each lint rule's `enforces`), the audit's RULES (as
 * audit/<rule>) and tools/build/rule-checks.json (check id -> guideline ids). Free-text entries
 * of `enforces` (no dot-separated id) are not guideline ids and are skipped.
 * @param {string} root
 * @param {{ audit?: Record<string, { ids?: string[] }> }} [options]
 * @returns {{ checks: Record<string, string[]>, sources: Record<string, string>, notes: string[] }}
 *   sources: check id -> where it comes from (lint, audit, rule-checks)
 */
export function guidelineChecks(root, { audit = AUDIT_RULES } = {}) {
  /** @type {Record<string, Set<string>>} */
  const by = {};
  /** @type {Record<string, string>} */
  const sources = {};
  const notes = AUDIT_ERROR ? [`tools/core/audit/check.mjs could not be read (${AUDIT_ERROR}): no audit checks listed`] : [];
  const add = (guideline, check, source) => {
    (by[guideline] ??= new Set()).add(check);
    sources[check] ??= source;
  };
  const isId = (s) => /^[a-z]+(\.[a-z0-9-]+)+$/.test(s);
  const lintFile = join(root, 'lint', 'rules.json');
  if (existsSync(lintFile)) {
    for (const r of readJson(lintFile).rules ?? []) for (const g of r.enforces ?? []) if (isId(g)) add(g, r.id, 'lint');
  } else notes.push('lint/rules.json not found: no lint checks listed');
  for (const [rule, def] of Object.entries(audit)) for (const g of def.ids ?? []) add(g, `audit/${rule}`, 'audit');
  const extraFile = join(root, 'tools', 'build', 'rule-checks.json');
  const extra = existsSync(extraFile) ? readJson(extraFile) : {};
  for (const [check, ids] of Object.entries(extra)) {
    if (check.startsWith('$')) continue;
    for (const g of [].concat(ids)) add(g, check, 'rule-checks');
  }
  // Magik's own lint rules first (so `check`, the first, names one), then other lint rules, audit, doctor
  const rank = (c) => (c.startsWith('magik/') ? 0 : c.startsWith('doctor/') ? 3 : c.startsWith('audit/') ? 2 : 1);
  const checks = Object.fromEntries(
    Object.entries(by)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([g, set]) => [g, [...set].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))]),
  );
  return { checks, sources, notes };
}

const LEVEL_OF_TAG = { must: 'must', mustNot: 'must-not', should: 'should', shouldNot: 'should-not' };
const LEVEL_ORDER = ['must', 'must-not', 'should', 'should-not'];

/** Split "Name (`mg-x`, note): when to use it" at the first colon outside backticks and parentheses. */
export function parseAlternative(text) {
  let depth = 0;
  let tick = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '`') tick = !tick;
    else if (!tick && ch === '(') depth++;
    else if (!tick && ch === ')') depth--;
    else if (!tick && depth === 0 && ch === ':') {
      const head = text.slice(0, i).trim();
      const when = text.slice(i + 1).trim();
      const paren = head.match(/^(.*?)\s*\((.*)\)$/);
      return { name: (paren ? paren[1] : head).trim(), detail: paren ? paren[2].trim() : null, when };
    }
  }
  return { name: text.trim(), detail: null, when: '' };
}

/** Usage block from jsDocTags. */
function usageOf(tags, componentNames) {
  const alternatives = (tags.alternative ?? []).map((t) => {
    const a = parseAlternative(t);
    const classes = [...(a.detail ?? '').matchAll(/`(mg-[a-z0-9_-]+)`/g)].map((m) => m[1]);
    return {
      name: a.name,
      when: a.when,
      // the name itself, or the first component the phrase names ("AsciiTrace or AsciiField", "Button `shortcut`")
      component: componentNames.has(a.name) ? a.name : ((a.name.match(/[A-Za-z][A-Za-z0-9]*/g) ?? []).find((w) => componentNames.has(w)) ?? null),
      ...(a.detail ? { detail: a.detail } : {}),
      ...(classes.length ? { classes } : {}),
    };
  });
  const rules = [];
  for (const level of LEVEL_ORDER) {
    const tag = Object.keys(LEVEL_OF_TAG).find((k) => LEVEL_OF_TAG[k] === level);
    for (const text of tags[tag] ?? []) rules.push({ level, text });
  }
  return { useWhen: tags.useWhen ?? [], avoidWhen: tags.avoidWhen ?? [], alternatives, rules };
}

/** Docgen props -> records. */
function propsOf(props) {
  return Object.values(props).map((p) => ({
    name: p.name,
    type: p.type?.raw ?? p.type?.name ?? 'unknown',
    required: Boolean(p.required),
    default: p.defaultValue?.value ?? null,
    description: p.description ?? '',
  }));
}

/**
 * Build the manifest.
 * @param {{ storybook: string, out: string, root?: string, quiet?: boolean }} options
 */
export function buildManifest({ storybook, out, root = REPO, quiet = false }) {
  const log = quiet ? () => {} : (...a) => console.log(...a);
  const pkg = readJson(join(root, 'package.json'));
  const sb = openStorybook(storybook);
  const demo = readDemo(join(root, 'demo', 'index.html'));
  const css = readCss(join(root, 'css'), join(root, 'docs', 'components.md'), join(root, 'js', 'magik.js'));
  const tokens = readTokens(join(root, 'tokens', 'tokens.dtcg.json'));
  const enforced = guidelineChecks(root);
  // readGuidelines sets `check` (the first id, kept for readers of one check) and reports ids it does not know
  const guidelines = readGuidelines(
    join(root, 'docs', 'guidelines.md'),
    Object.fromEntries(Object.entries(enforced.checks).map(([g, list]) => [g, list[0]])),
  );
  for (const r of guidelines.rules) r.checks = enforced.checks[r.id] ?? [];
  const glossarySource = readJson(join(root, 'tools', 'build', 'glossary.json'));
  const sbVersion = existsSync(join(root, 'node_modules', 'storybook', 'package.json'))
    ? readJson(join(root, 'node_modules', 'storybook', 'package.json')).version
    : null;

  const raw = sb.components();
  // components, their subcomponents, and the functions documented with them (toast, useAsciiAnimation)
  const componentNames = new Set(raw.flatMap((c) => [c.name, ...(c.subcomponents ?? []).map((x) => x.name)]));
  const definedClasses = new Set(css.classes.map((c) => c.name));
  /** @type {string[]} */
  const warnings = [];

  const components = raw
    .map((c) => {
      if (c.error) return { name: c.name, id: c.id, error: c.error };
      const storiesFile = resolve(root, c.storiesPath);
      const source = readStoriesSource(storiesFile);
      const magik = source.magik ?? {};
      const componentFile = resolve(root, c.componentPath);
      const shapes = readComponentSource(componentFile);
      const shape = shapes.get(c.name) ?? { elements: [], rootClass: null };

      // demo: 'id' | ['id', { block: 'id', whole: true }] (as scripts/react-parity.mjs reads it);
      // the first block is the component's home (group, demoBlock)
      const demoRefs = (Array.isArray(magik.demo) ? magik.demo : [magik.demo ?? c.name.toLowerCase()]).map((d) =>
        typeof d === 'string' ? { block: d } : d,
      );
      const demoId = demoRefs[0].block;
      const block = demo.blocks.get(demoId) ?? null;
      for (const ref of demoRefs) {
        if (!demo.blocks.has(ref.block)) warnings.push(`${c.name}: demo block "#${ref.block}" is not in demo/index.html`);
      }
      const examples = demoRefs.length === 1 && Array.isArray(magik.examples) ? magik.examples : null;
      const stages = demoRefs.flatMap((ref) => {
        const b = demo.blocks.get(ref.block);
        if (!b) return [];
        // a whole block without stages contributes its classes as one pseudo-stage
        if (ref.whole && b.stages.length === 0) return [b.classes.map((cl) => ({ tag: '', classes: [cl], attrs: {} }))];
        return b.stages.filter((_, i) => !examples || examples.includes(i));
      });
      const demoOnly = new Set(Object.keys(magik.demoOnly ?? {}).filter((k) => k.startsWith('class:')).map((k) => k.slice(6)));
      const reactOnly = Object.keys(magik.reactOnly ?? {}).filter((k) => k.startsWith('class:')).map((k) => k.slice(6));
      const classes = [
        ...new Set([...stages.flat().flatMap((el) => el.classes).filter((x) => x.startsWith('mg-') && !demoOnly.has(x)), ...reactOnly]),
      ].sort();

      const subs = c.subcomponents.map((s) => {
        const sShape = shapes.get(s.name) ?? { elements: [], rootClass: null };
        return {
          name: s.name,
          summary: s.summary ?? null,
          description: s.description ?? '',
          import: s.import ?? s.jsDocTags.import?.[0] ?? null,
          usage: usageOf(s.jsDocTags, componentNames),
          see: s.jsDocTags.see ?? [],
          props: propsOf(s.props),
          renders: { elements: sShape.elements, rootClass: sShape.rootClass },
        };
      });

      // hand-written markup this component replaces: demo elements carrying its root class (or a
      // subcomponent's), for the linter's "prefer the component" rule
      const roots = [
        { component: c.name, rootClass: shape.rootClass },
        ...subs.map((s) => ({ component: s.name, rootClass: s.renders.rootClass })),
      ].filter((r) => r.rootClass);
      const seen = new Set();
      const replaces = [];
      for (const el of stages.flat()) {
        for (const r of roots) {
          if (!el.classes.includes(r.rootClass)) continue;
          const key = `${el.tag}.${r.rootClass}`;
          if (seen.has(key)) continue;
          seen.add(key);
          replaces.push({ selector: key, element: el.tag, className: r.rootClass, component: r.component });
        }
      }
      replaces.sort((a, b) => a.selector.localeCompare(b.selector));

      const manifestById = new Map(c.manifestStories.map((s) => [s.id, s]));
      const stories = c.indexStories.map((s) => {
        const m = manifestById.get(s.id);
        const src = source.stories.get(s.exportName) ?? {};
        const testOnly = s.tags.includes('!manifest') && s.tags.includes('!autodocs');
        return {
          id: s.id,
          name: s.name,
          exportName: s.exportName,
          summary: m?.summary ?? src.summary ?? null,
          description: m?.description ?? src.description ?? null,
          ...(m?.snippet ? { snippet: m.snippet } : {}),
          inManifest: Boolean(m),
          canonical: s.tags.includes('canonical'),
          ...(testOnly ? { testOnly: true } : {}),
          ...(m?.error ? { error: m.error } : {}),
        };
      });

      const tags = c.jsDocTags;
      return {
        name: c.name,
        id: c.id,
        group: block?.group ?? null,
        groupId: block?.groupId ?? null,
        summary: c.summary ?? tags.summary?.[0] ?? null,
        description: c.description ?? '',
        import: tags.import?.[0] ?? c.import ?? null,
        usage: usageOf(tags, componentNames),
        see: tags.see ?? [],
        props: propsOf(c.props),
        subcomponents: subs,
        stories,
        classes,
        renders: { elements: shape.elements, rootClass: shape.rootClass },
        replaces,
        demoBlock: block ? demoId : null,
        source: c.componentPath.replace(/^\.\//, ''),
        storiesFile: c.storiesPath.replace(/^\.\//, ''),
        docs: { storybookId: c.id, markdown: `manifest/components/${c.name}.md` },
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const c of components) {
    for (const cls of c.classes ?? []) {
      if (!definedClasses.has(cls)) warnings.push(`${c.name}: renders class ${cls}, which no css/*.css file defines`);
    }
  }

  // ---- classes.json -------------------------------------------------------------------------
  /** @type {Map<string, string>} BEM block -> owning component */
  const blockOwner = new Map();
  const contested = new Set();
  for (const c of components) {
    if (c.error) continue;
    const blocks = new Set([c.renders.rootClass, ...c.subcomponents.map((s) => s.renders.rootClass)].filter(Boolean).map(blockOf));
    for (const b of blocks) {
      if (blockOwner.has(b) && blockOwner.get(b) !== c.name) contested.add(b);
      else blockOwner.set(b, c.name);
    }
  }
  for (const b of contested) blockOwner.delete(b);
  // what the root classes cannot tell: tools/build/class-owners.json
  const declared = readJson(join(root, 'tools', 'build', 'class-owners.json'));
  const utilities = new Set(declared.utilities ?? []);
  const componentNamesNow = new Set(components.filter((c) => !c.error).map((c) => c.name));
  for (const [pattern, owner] of Object.entries(declared.owners ?? {})) {
    if (!componentNamesNow.has(owner)) {
      warnings.push(`class-owners.json: ${pattern} names ${owner}, which is not a component in this build`);
      continue;
    }
    const match = pattern.endsWith('*') ? (b) => b.startsWith(pattern.slice(0, -1)) : (b) => b === pattern;
    for (const cl of css.classes) {
      const b = blockOf(cl.name);
      if (match(b) && !blockOwner.has(b) && !utilities.has(b)) blockOwner.set(b, owner);
    }
  }
  for (const u of utilities) blockOwner.delete(u);
  const classRecords = css.classes.map((cl) => {
    const block = blockOf(cl.name);
    return {
      name: cl.name,
      kind: kindOf(cl.name),
      block,
      owner: blockOwner.get(block) ?? null,
      ...(utilities.has(block) ? { utility: true } : {}),
      usedBy: components.filter((c) => c.classes?.includes(cl.name)).map((c) => c.name),
      // the block that shows most of this BEM block first (mg-tag -> #tags, not #swatches)
      demoBlocks: [...demo.blocks.values()]
        .filter((b) => b.classes.includes(cl.name))
        .map((b, order) => ({ id: b.id, order, weight: b.classes.filter((x) => blockOf(x) === block).length }))
        .sort((a, b) => b.weight - a.weight || a.order - b.order)
        .map((b) => b.id),
      files: cl.files,
    };
  });
  const stateClasses = css.states.map((s) => {
    const exceptions = css.exceptions.filter((e) => e.stateClass === s.name).map((e) => ({ selector: e.selector, text: e.text }));
    return {
      name: s.name,
      demoOnly: !s.setByScript,
      ...(s.setByScript ? { setByScript: true } : {}),
      selectors: s.selectors,
      ...(exceptions.length ? { exceptions } : {}),
    };
  });

  // ---- glossary.json --------------------------------------------------------------------------
  const ownerOfClass = (cls) => classRecords.find((r) => r.name === cls)?.owner ?? null;
  const glossary = glossarySource.entries.map((e) => {
    const classes = e.classes ?? [];
    const missingClasses = classes.filter((cl) => !definedClasses.has(cl));
    for (const cl of missingClasses) warnings.push(`glossary "${e.terms[0]}": class ${cl} is not defined in css/`);
    // `components` names them directly, for a component with no class of its own (ThemeToggle)
    for (const n of e.components ?? []) if (!componentNamesNow.has(n)) warnings.push(`glossary "${e.terms[0]}": ${n} is not a component in this build`);
    const comps = [...new Set([...(e.components ?? []).filter((n) => componentNamesNow.has(n)), ...classes.map(ownerOfClass)].filter(Boolean))];
    const blocks = [...new Set(classes.flatMap((cl) => classRecords.find((r) => r.name === cl)?.demoBlocks ?? []))];
    const status = e.missing ? 'missing' : comps.length ? 'component' : classes.length ? 'classes' : 'missing';
    return {
      terms: e.terms,
      status,
      components: comps,
      classes,
      demoBlocks: blocks,
      ...(e.note ? { note: e.note } : {}),
      ...(e.compose ? { compose: e.compose } : {}),
    };
  });

  // ---- rules.json -----------------------------------------------------------------------------
  for (const id of guidelines.unknownChecks) {
    const by = Object.entries(enforced.sources)
      .filter(([c]) => (enforced.checks[id] ?? []).includes(c))
      .map(([c, s]) => `${c} (${s === 'lint' ? 'lint/rules.json' : s === 'audit' ? 'tools/core/audit/check.mjs' : 'tools/build/rule-checks.json'})`);
    warnings.push(`guideline rule "${id}" no longer exists, but ${by.join(', ')} enforce${by.length === 1 ? 's' : ''} it`);
  }
  for (const n of enforced.notes) warnings.push(n);

  // ---- write ----------------------------------------------------------------------------------
  const outDir = resolve(out);
  mkdirSync(outDir, { recursive: true });
  const head = { schemaVersion: SCHEMA_VERSION, package: { name: pkg.name, version: pkg.version } };

  const groupsUsed = demo.groups
    .map((g) => ({ id: g.id, name: g.name, components: components.filter((c) => c.groupId === g.id).map((c) => c.name) }))
    .filter((g) => g.components.length);
  const ungrouped = components.filter((c) => !c.groupId).map((c) => c.name);
  if (ungrouped.length) groupsUsed.push({ id: 'other', name: 'Other', components: ungrouped });

  writeJson(join(outDir, 'components.json'), {
    ...head,
    $description:
      'Magik React components: usage (useWhen, avoidWhen, alternatives, rules with levels), props, stories, the mg-* classes each renders. Generated by tools/build/manifest.mjs from the component sources via Storybook; do not edit.',
    groups: groupsUsed,
    components,
  });
  writeJson(join(outDir, 'tokens.json'), {
    ...head,
    $description: 'Magik design tokens (--mg-*), one record per token with its value in every theme. Generated from tokens/tokens.dtcg.json; do not edit.',
    themes: THEMES,
    groups: tokens.groups,
    tokens: tokens.tokens,
  });
  writeJson(join(outDir, 'classes.json'), {
    ...head,
    $description:
      'Every mg-* class in css/*.css: its BEM block, the React component that owns the block (null when none does yet), the components that render it and the demo blocks that show it. stateClasses are is-* classes: demo-only unless listed as an exception or set by js/magik.js. Generated; do not edit.',
    classes: classRecords,
    stateClasses,
  });
  writeJson(join(outDir, 'rules.json'), {
    ...head,
    $description:
      'docs/guidelines.md as records. text is the rule verbatim; level is derived from the tier (Fixed: must, or must-not when the rule opens with No/Never; Adjustable: should; Forbidden: must-not). checks lists every deterministic check that enforces it: lint rule ids and doctor/<check> as a `magik doctor --json` finding names them in rule, audit/<rule> for the rule of a `magik audit` finding (magik/* first, then other lint rules, audit, doctor; from lint/rules.json, tools/core/audit/check.mjs and tools/build/rule-checks.json); check is the first of them, or null when no check enforces it (review only). Generated; do not edit.',
    authority: guidelines.authority,
    tiers: guidelines.tierIntro,
    rules: guidelines.rules,
  });
  writeJson(join(outDir, 'glossary.json'), {
    ...head,
    $description:
      'Generic UI names -> Magik. status: component (a React component renders it), classes (only mg-* classes so far), missing (Magik has nothing; compose from what is named, and report the gap). From tools/build/glossary.json, resolved against this manifest; do not edit.',
    entries: glossary,
  });
  const docs = sb.docs().sort((a, b) => a.id.localeCompare(b.id));
  writeJson(join(outDir, 'docs.json'), {
    ...head,
    $description: 'Stand-alone Storybook docs pages (MDX): id for docs-show, title and summary. Generated; do not edit.',
    docs,
  });

  // Storybook's manifest files, same layout, for the static docs MCP tools
  const sbOut = join(outDir, 'storybook');
  rmSync(sbOut, { recursive: true, force: true });
  const sbFiles = sb.manifestFiles();
  for (const rel of sbFiles) {
    const dest = join(sbOut, ...rel.split('/'));
    mkdirSync(dirname(dest), { recursive: true });
    if (rel === 'manifests/components.json') {
      // meta.durationMs changes on every build; pin it so the copy is deterministic
      const json = JSON.parse(sb.readText(rel));
      if (json.meta && 'durationMs' in json.meta) json.meta.durationMs = 0;
      writeText(dest, `${JSON.stringify(json, null, 2)}\n`);
    } else copyFileSync(join(sb.root, ...rel.split('/')), dest);
  }

  const counts = {
    components: components.length,
    subcomponents: components.reduce((n, c) => n + (c.subcomponents?.length ?? 0), 0),
    stories: components.reduce((n, c) => n + (c.stories?.length ?? 0), 0),
    tokens: tokens.tokens.length,
    classes: classRecords.length,
    stateClasses: stateClasses.length,
    rules: guidelines.rules.length,
    glossary: glossary.length,
    docs: docs.length,
    storybookFiles: sbFiles.length,
  };
  writeJson(join(outDir, 'index.json'), {
    ...head,
    $description:
      'What is in manifest/. Generated by tools/build/manifest.mjs (data) and tools/build/docs.mjs (markdown); do not edit. Query it with `magik` (bin/magik.mjs) or serve it with `magik mcp`.',
    storybook: { version: sbVersion, files: 'storybook/', tools: ['docs-list', 'docs-show', 'docs-show-story'] },
    files: {
      components: 'components.json',
      tokens: 'tokens.json',
      classes: 'classes.json',
      rules: 'rules.json',
      glossary: 'glossary.json',
      docs: 'docs.json',
      componentDocs: 'components/<Name>.md',
      agentsIndex: 'agents-index.md',
      storybook: 'storybook/manifests/components.json',
    },
    counts,
    groups: groupsUsed,
  });

  log(`manifest: ${outDir}`);
  log(`  ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  for (const w of warnings) log(`  warning: ${w}`);
  return { outDir, counts, warnings };
}

if (isMain(import.meta.url)) {
  try {
    const { opts } = parseArgv(process.argv.slice(2), ['quiet']);
    const storybook = resolve(String(opts.storybook ?? process.env.MAGIK_STORYBOOK_STATIC ?? join(REPO, 'storybook-static')));
    const out = resolve(String(opts.out ?? join(REPO, 'manifest')));
    buildManifest({ storybook, out, quiet: Boolean(opts.quiet) });
  } catch (err) {
    console.error(`manifest: ${err.message}`);
    process.exitCode = 1;
  }
}
