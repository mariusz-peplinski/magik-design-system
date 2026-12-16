// The manifest data, read from the package (never from the cwd), lazily and once.
// Runtime code: Node built-ins only, so the `magik` query commands need nothing installed.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Root of the installed package: tools/core/../.. (works from node_modules too). */
export const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Thrown when manifest/ has not been built. */
export class ManifestMissingError extends Error {
  /** @param {string} file */
  constructor(file) {
    super(
      `Magik manifest not found: ${file}. In the design-system repository run \`npm run manifest\`; ` +
        'in a project, reinstall magik-design-system (the manifest ships with the package).',
    );
    this.name = 'ManifestMissingError';
  }
}

/**
 * @typedef {{ name: string, type: string, required: boolean, default: string | null, description: string }} Prop
 * @typedef {{ level: 'must'|'must-not'|'should'|'should-not', text: string }} UsageRule
 * @typedef {{ name: string, when: string, component: string | null, detail?: string, classes?: string[] }} Alternative
 * @typedef {{ useWhen: string[], avoidWhen: string[], alternatives: Alternative[], rules: UsageRule[] }} Usage
 * @typedef {{ id: string, name: string, exportName: string, summary: string | null, description: string | null,
 *   snippet?: string, inManifest: boolean, canonical: boolean, testOnly?: boolean }} Story
 * @typedef {{ name: string, summary: string | null, description: string, import: string | null, usage: Usage,
 *   see: string[], props: Prop[], renders: { elements: string[], rootClass: string | null } }} Subcomponent
 * @typedef {{ name: string, id: string, group: string | null, groupId: string | null, summary: string | null,
 *   description: string, import: string | null, usage: Usage, see: string[], props: Prop[], subcomponents: Subcomponent[],
 *   stories: Story[], classes: string[], renders: { elements: string[], rootClass: string | null },
 *   replaces: { selector: string, element: string, className: string, component: string }[], demoBlock: string | null,
 *   source: string, storiesFile: string, docs: { storybookId: string, markdown: string } }} Component
 * @typedef {{ name: string, path: string, type: string, group: string, description: string, themed: boolean,
 *   translucent?: boolean, values: Record<string, string>, css?: Record<string, string>,
 *   letterSpacing?: string }} Token
 * @typedef {{ id: string, tier: 'fixed'|'adjustable'|'forbidden', level: 'must'|'must-not'|'should'|'should-not',
 *   topic: string, text: string, lead?: string, default?: string, range?: string, notes?: string, check: string | null, checks?: string[] }} Rule
 * @typedef {{ terms: string[], status: 'component'|'classes'|'missing', components: string[], classes: string[],
 *   demoBlocks: string[], note?: string, compose?: string }} GlossaryEntry
 */

/**
 * Lazy access to manifest/*.json of a package root.
 * @param {string} [root] package root (default: the package this file is in)
 */
export function openData(root = PKG_ROOT) {
  const dir = join(root, 'manifest');
  /** @type {Map<string, any>} */
  const cache = new Map();
  const load = (name) => {
    if (!cache.has(name)) {
      const file = join(dir, name);
      if (!existsSync(file)) throw new ManifestMissingError(file);
      cache.set(name, JSON.parse(readFileSync(file, 'utf8')));
    }
    return cache.get(name);
  };
  const pkg = () => {
    if (!cache.has('package.json')) cache.set('package.json', JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')));
    return cache.get('package.json');
  };
  return {
    root,
    dir,
    pkg,
    index: () => load('index.json'),
    /** @returns {Component[]} */
    components: () => load('components.json').components,
    componentGroups: () => load('components.json').groups,
    /** @returns {Token[]} */
    tokens: () => load('tokens.json').tokens,
    tokenGroups: () => load('tokens.json').groups,
    themes: () => load('tokens.json').themes,
    classes: () => load('classes.json').classes,
    stateClasses: () => load('classes.json').stateClasses,
    /** @returns {Rule[]} */
    rules: () => load('rules.json').rules,
    rulesMeta: () => {
      const r = load('rules.json');
      return { authority: r.authority, tiers: r.tiers };
    },
    /** @returns {GlossaryEntry[]} */
    glossary: () => load('glossary.json').entries,
    docs: () => load('docs.json').docs,
  };
}

/** @typedef {ReturnType<typeof openData>} Data */

/**
 * Find a component (or the component that holds a subcomponent) by name or Storybook id,
 * case-insensitively.
 * @param {Data} data
 * @param {string} name
 */
export function findComponent(data, name) {
  const key = name.trim().toLowerCase();
  const list = data.components();
  const direct = list.find((c) => c.name.toLowerCase() === key || c.id === key);
  if (direct) return { component: direct, subcomponent: null };
  for (const c of list) {
    const sub = c.subcomponents.find((s) => s.name.toLowerCase() === key);
    if (sub) return { component: c, subcomponent: sub };
  }
  return null;
}
