// Every class the style layer defines: `mg-*` classes (and `.mg` itself) in css/*.css, and the
// `is-*` state classes, which exist to draw states in the documentation. The documented
// exceptions (an `is-*` class that is real state) are read from docs/components.md.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/**
 * @param {string} cssDir css/
 * @param {string} componentsDoc docs/components.md
 * @param {string} script js/magik.js (state classes it sets at run time)
 */
export function readCss(cssDir, componentsDoc, script) {
  const js = readFileSync(script, 'utf8');
  /** @type {Map<string, Set<string>>} class -> files */
  const classes = new Map();
  /** @type {Map<string, Set<string>>} state class -> selectors it appears in */
  const states = new Map();
  const files = readdirSync(cssDir).filter((f) => f.endsWith('.css')).sort();
  for (const file of files) {
    const css = stripComments(readFileSync(join(cssDir, file), 'utf8'));
    // selectors only: the text before each `{` back to the previous `}`, `{` or `;`
    for (const m of css.matchAll(/([^{};]+)\{/g)) {
      const selector = m[1].trim();
      if (selector.startsWith('@')) continue;
      for (const c of selector.matchAll(/\.(mg(?:-[A-Za-z0-9_-]+)?)(?![\w-])/g)) {
        if (!classes.has(c[1])) classes.set(c[1], new Set());
        classes.get(c[1]).add(file);
      }
      for (const part of selector.split(',')) {
        for (const c of part.matchAll(/\.(is-[a-z0-9-]+)(?![\w-])/g)) {
          if (!states.has(c[1])) states.set(c[1], new Set());
          // the compound the state class is attached to, e.g. ".mg-btn--primary.is-hover"
          const compound = part.trim().split(/\s+|>|\+|~/).find((p) => p.includes(`.${c[1]}`)) ?? part.trim();
          states.get(c[1]).add(compound.slice(compound.lastIndexOf('(') + 1).replace(/\)/g, '').replace(/:.*$/, ''));
        }
      }
    }
  }

  // "The one exception is `.mg-menu__item.is-active`: in a listbox …" (docs/components.md)
  const doc = readFileSync(componentsDoc, 'utf8');
  /** @type {{selector: string, stateClass: string, text: string}[]} */
  const exceptions = [];
  for (const line of doc.split('\n')) {
    if (!/exception/i.test(line)) continue;
    for (const m of line.matchAll(/`(\.[a-z0-9_-]+\.(is-[a-z0-9-]+))`/g)) {
      const sentence = line.slice(line.indexOf(m[0])).replace(/^[^:]*:\s*/, '').trim();
      exceptions.push({ selector: m[1], stateClass: m[2], text: sentence });
    }
  }

  return {
    files,
    classes: [...classes.entries()]
      .map(([name, f]) => ({ name, files: [...f].sort() }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    states: [...states.entries()]
      .map(([name, selectors]) => ({
        name,
        selectors: [...selectors].sort(),
        setByScript: js.includes(`'${name}'`) || js.includes(`"${name}"`),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    exceptions,
  };
}

/** BEM block of a class: mg-btn--sm -> mg-btn, mg-menu__item--danger -> mg-menu. */
export const blockOf = (cls) => cls.replace(/__.*$/, '').replace(/--.*$/, '');
/** @returns {'root'|'block'|'element'|'modifier'} */
export const kindOf = (cls) => (cls === 'mg' ? 'root' : cls.includes('--') ? 'modifier' : cls.includes('__') ? 'element' : 'block');
