// Reads demo/index.html, the component catalogue: which group (Actions, Forms…) each demo block
// sits in, and the elements of its `[data-demo-example]` stages. A small tag scanner, no
// dependencies; the file is hand-written, well-formed HTML.
//
//   <section class="demo-group" id="actions"> <h2 class="mg-rule__label">Actions</h2>
//     <div class="demo-comp" id="buttons"> <h3>Buttons</h3>
//       <div class="demo-stage" data-demo-example> …canonical markup… </div>
import { readFileSync } from 'node:fs';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);

/**
 * @typedef {{ tag: string, attrs: Record<string, string>, children: El[], text: string, parent: El | null }} El
 */

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e.toLowerCase()] ?? m;
  });

/** @param {string} src */
function parseAttrs(src) {
  /** @type {Record<string, string>} */
  const attrs = {};
  for (const m of src.matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

/**
 * Parse HTML into a light element tree.
 * @param {string} html
 * @returns {El}
 */
export function parseHtml(html) {
  /** @type {El} */
  const root = { tag: '#root', attrs: {}, children: [], text: '', parent: null };
  /** @type {El[]} */
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<!\w[^>]*>|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) {
      const text = decode(m[4]);
      for (const el of stack) el.text += text;
      continue;
    }
    if (!m[2]) continue; // comment or doctype
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (closing) {
      const i = stack.findLastIndex((el) => el.tag === tag);
      if (i > 0) stack.length = i;
      continue;
    }
    const top = stack.at(-1);
    if ((tag === 'p' || tag === 'li') && top.tag === tag) stack.pop();
    const parent = stack.at(-1);
    /** @type {El} */
    const el = { tag, attrs: parseAttrs(m[3]), children: [], text: '', parent };
    parent.children.push(el);
    const selfClosing = /\/\s*$/.test(m[3]);
    if (RAW.has(tag)) {
      const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
      const body = html.slice(re.lastIndex, end === -1 ? html.length : end);
      el.text = decode(body);
      for (const anc of stack) anc.text += el.text;
      re.lastIndex = end === -1 ? html.length : html.indexOf('>', end) + 1;
      continue;
    }
    if (!VOID.has(tag) && !selfClosing) stack.push(el);
  }
  return root;
}

/** @param {El} el @returns {El[]} */
export const descendants = (el) => el.children.flatMap((c) => [c, ...descendants(c)]);
/** @param {El} el */
export const classesOf = (el) => (el.attrs.class ?? '').split(/\s+/).filter(Boolean);
const clean = (s) => s.replace(/\s+/g, ' ').trim();

/**
 * The demo catalogue: groups and blocks.
 * @param {string} file path of demo/index.html
 */
export function readDemo(file) {
  const tree = parseHtml(readFileSync(file, 'utf8'));
  const all = descendants(tree);
  /** @type {{id: string, name: string, order: number}[]} */
  const groups = [];
  /** @type {Map<string, {id: string, title: string, groupId: string | null, group: string | null, stages: {tag: string, classes: string[], attrs: Record<string,string>}[][], classes: string[]}>} */
  const blocks = new Map();

  for (const section of all.filter((el) => el.tag === 'section' && classesOf(el).includes('demo-group'))) {
    const h2 = descendants(section).find((el) => el.tag === 'h2');
    groups.push({ id: section.attrs.id, name: h2 ? clean(h2.text) : section.attrs.id, order: groups.length });
  }
  const groupOf = (el) => {
    for (let p = el.parent; p; p = p.parent) {
      if (p.tag === 'section' && classesOf(p).includes('demo-group')) return groups.find((g) => g.id === p.attrs.id) ?? null;
    }
    return null;
  };

  for (const block of all.filter((el) => classesOf(el).includes('demo-comp') && el.attrs.id)) {
    const inside = descendants(block);
    const h3 = inside.find((el) => el.tag === 'h3');
    const stages = inside
      .filter((el) => 'data-demo-example' in el.attrs)
      .map((stage) => descendants(stage).map((el) => ({ tag: el.tag, classes: classesOf(el), attrs: el.attrs })));
    // every class shown on any stage of the block (also the static state grids), not the heading
    const shown = inside.filter((el) => classesOf(el).includes('demo-stage') || 'data-demo-example' in el.attrs);
    const classes = [
      ...new Set(shown.flatMap((s) => descendants(s)).flatMap((el) => classesOf(el)).filter((c) => c.startsWith('mg-') || c === 'mg')),
    ].sort();
    const group = groupOf(block);
    blocks.set(block.attrs.id, {
      id: block.attrs.id,
      title: h3 ? clean(h3.text) : block.attrs.id,
      groupId: group?.id ?? null,
      group: group?.name ?? null,
      stages,
      classes,
    });
  }
  return { groups, blocks };
}
