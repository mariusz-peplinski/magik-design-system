// Check `shadows`: one-off components that imitate the design system.
//   - a project source file or exported component named like a Magik component (Button.tsx), or
//     like a glossary synonym that maps to one or to Magik classes (Modal -> mg-dialog, Badge ->
//     mg-tag), unless the file only wraps or re-exports that component from magik-design-system/react
//   - project CSS that defines selectors in the mg- namespace (a vendored or forked copy)
// Severity warn (error under --ci). The message names what to use instead, or `magik gap`.
// Generic words that are also glossary terms (Layout, History, Message…) are not reported: a
// project has those for good reasons. Judgement, not evidence: see GENERIC below.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openData } from '../../data.mjs';
import { CSS_EXT, JS_EXT } from '../project.mjs';

/** Glossary terms too generic to call a same-named project component a copy. */
export const GENERIC = new Set(
  [
    'layout', 'dashboard layout', 'app shell', 'history', 'message', 'media', 'grid', 'figure', 'log', 'hint', 'details', 'window',
    'chart', 'graph', 'headline', 'hero', 'landing hero', 'display heading', 'notification', 'tile', 'aside', 'notice', 'note box',
    'initials', 'launcher', 'quick open', 'composer', 'picker', 'list view', 'zero state', 'no results', 'crumbs', 'expander',
    'section header', 'horizontal rule', 'hr', 'image frame', 'screenshot frame', 'swatch', 'colour choice', 'panel card', 'state label',
    'percent complete', 'page numbers', 'option list', 'properties list', 'activity feed', 'console output', 'trend line', 'mini chart',
    'label chip', 'category label', 'site header', 'header nav', 'left nav', 'app navigation', 'error message', 'inline message',
    'flash message', 'loading bar', 'prompt input', 'message box', 'hotkey hint', 'key cap', 'run log', 'collapsible', 'disclosure',
    'counter', 'cta', 'call to action', 'action button', 'submit button', 'icon button', 'anchor', 'text link', 'hyperlink',
  ].map((t) => t.replace(/[^a-z0-9]/g, '')),
);

const key = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Distinct .mg-* classes in one stylesheet's selectors from which it counts as a copy of Magik's CSS. */
export const FORK_MIN = 5;

/**
 * The names a project component must not take: normalised key -> what to use instead.
 * @param {string} pkgRoot
 * @param {string | undefined} lintData
 */
async function shadowTable(pkgRoot, lintData) {
  /** @type {Map<string, { component: string | null, classes: string[], demo: string | null, term: string }>} */
  const table = new Map();
  let lint = null;
  try {
    const mod = await import(pathToFileURL(join(pkgRoot, 'lint', 'data.mjs')).href);
    lint = mod.getData(lintData ? { dataDir: lintData } : { dataDir: '' });
  } catch {
    lint = null;
  }
  const data = openData(pkgRoot);
  const names = new Set();
  try {
    for (const c of data.components()) {
      names.add(c.name);
      for (const s of c.subcomponents ?? []) names.add(s.name);
    }
  } catch {
    /* no manifest: the lint data below still knows the components */
  }
  for (const n of lint?.componentNames ?? []) names.add(n);
  for (const n of names) table.set(key(n), { component: n, classes: [], demo: null, term: n });
  let glossary = [];
  try {
    glossary = data.glossary();
  } catch {
    glossary = [];
  }
  for (const g of glossary) {
    if (g.status === 'missing') continue;
    // a component that renders the entry's classes wins over "classes only" (the manifest may lag)
    const owner = g.components[0] ?? g.classes.map((cl) => lint?.ownerOf?.(cl)).find((o) => o?.how === 'listed' && o.owners.length)?.owners[0] ?? null;
    for (const t of g.terms) {
      const k = key(t);
      if (!k || GENERIC.has(k) || table.has(k)) continue;
      table.set(k, { component: owner, classes: g.classes, demo: g.demoBlocks?.[0] ?? null, term: t });
    }
  }
  return table;
}

const EXPORTS = /export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Z][A-Za-z0-9]*)/g;
const MAGIK_IMPORT = /(?:import|export)\s*(?:type\s+)?\{([^}]*)\}\s*from\s*['"]magik-design-system\/react['"]/g;

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function shadowsCheck(ctx) {
  const table = await shadowTable(ctx.pkg.pkgRoot, ctx.opts.lintData);
  const findings = [];
  const advice = (hit, name, where) =>
    hit.component
      ? `${name} in ${where} imitates Magik's <${hit.component}>: use import { ${hit.component} } from 'magik-design-system/react' (magik show ${hit.component}). If it lacks something you need, record it: magik gap "${hit.component}: <what>".`
      : `${name} in ${where} imitates Magik's ${hit.classes.join(' ')} (no React component yet): use that markup (demo/index.html${hit.demo ? `#${hit.demo}` : ''}) instead of a look-alike, and record the missing component: magik gap "${hit.term} component".`;

  for (const file of ctx.files.filter((f) => JS_EXT.test(f) && /\.[jt]sx$|\.[cm]?[jt]s$/.test(f) && !/\.(?:test|spec|stories|d)\.[^.]+$|\.d\.[cm]?ts$/.test(f))) {
    let text;
    try {
      text = readFileSync(join(ctx.root, file), 'utf8');
    } catch {
      continue;
    }
    const imported = new Set();
    for (const m of text.matchAll(MAGIK_IMPORT)) for (const n of m[1].split(',')) imported.add(n.trim().split(/\s+as\s+/)[0].trim());
    const base = file.slice(file.lastIndexOf('/') + 1).replace(/\..*$/, '');
    const dir = file.includes('/') ? file.slice(0, file.lastIndexOf('/')) : '';
    const fileName = base === 'index' && dir ? dir.slice(dir.lastIndexOf('/') + 1) : base;
    const seen = new Set();
    const report = (name, line) => {
      const hit = table.get(key(name));
      if (!hit || seen.has(key(name))) return;
      // a wrapper or re-export of the real component is fine
      if (hit.component && imported.has(hit.component)) return;
      // a lower-case file (utils/button.ts) with no component in it is not a component
      if (/^[a-z]/.test(name) && !/^[A-Z]/.test(fileName)) return;
      seen.add(key(name));
      findings.push({ rule: 'doctor/shadows', severity: 'warn', file, line, column: null, message: advice(hit, name, file) });
    };
    for (const m of text.matchAll(EXPORTS)) report(m[1], text.slice(0, m.index).split('\n').length);
    if (/^[A-Z]/.test(fileName) && /\.[jt]sx$/.test(file)) report(fileName, 1);
  }

  // CSS in the mg- namespace: a vendored or forked copy of Magik's stylesheet
  for (const file of ctx.files.filter((f) => CSS_EXT.test(f))) {
    let text;
    try {
      text = readFileSync(join(ctx.root, file), 'utf8');
    } catch {
      continue;
    }
    if (!text.includes('.mg-')) continue;
    const clean = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    const classes = new Map();
    for (const m of clean.matchAll(/([^{};]+)\{/g)) {
      for (const c of m[1].matchAll(/\.(mg-[a-z0-9_-]+)/g)) if (!classes.has(c[1])) classes.set(c[1], clean.slice(0, m.index + m[0].indexOf(c[0])).split('\n').length);
    }
    // one or two overrides are lint-css's (magik/no-ds-override); five classes or more is a copy
    if (classes.size < FORK_MIN) continue;
    const first = [...classes.entries()].sort((a, b) => a[1] - b[1])[0];
    findings.push({
      rule: 'doctor/shadows',
      severity: 'warn',
      file,
      line: first[1],
      column: null,
      message: `${file} defines ${classes.size} .mg-* selector(s) (${[...classes.keys()].slice(0, 4).join(', ')}${classes.size > 4 ? ', …' : ''}): a copy or fork of Magik's CSS. Import 'magik-design-system/dist/magik.css' and use the components' props; for what Magik lacks, record a gap (magik gap) instead of restyling its classes.`,
    });
  }
  return { findings, notes: [`${table.size} Magik names and synonyms checked`], detail: '' };
}
