// Rule and class queries shared by the CLI and the MCP server. Node built-ins only.
import { searchRules, termQuality, terms, words } from './search.mjs';
import { UsageError } from './tokens.mjs';

const TIERS = ['fixed', 'adjustable', 'forbidden'];
const LEVELS = ['must', 'must-not', 'should', 'should-not'];

/**
 * Rules of docs/guidelines.md, filtered by tier, level, topic and a fuzzy query.
 * @param {import('./data.mjs').Data} data
 * @param {{ query?: string, tier?: string, level?: string, topic?: string, limit?: number }} [options]
 */
export function listRules(data, { query, tier, level, topic, limit } = {}) {
  if (tier && !TIERS.includes(tier)) throw new UsageError(`Unknown tier "${tier}". Tiers: ${TIERS.join(', ')}.`);
  if (level && !LEVELS.includes(level)) throw new UsageError(`Unknown level "${level}". Levels: ${LEVELS.join(', ')}.`);
  const keep = (r) =>
    (!tier || r.tier === tier) && (!level || r.level === level) && (!topic || r.topic.toLowerCase().includes(topic.toLowerCase()));
  const hits = query
    ? searchRules(data, query, { limit: Infinity }).filter((h) => keep(h.rule))
    : data.rules().filter(keep).map((rule) => ({ rule, score: undefined }));
  const list = limit ? hits.slice(0, limit) : hits;
  return {
    query: query ?? null,
    count: hits.length,
    rules: list.map(({ rule: r, score }) => ({
      id: r.id,
      tier: r.tier,
      level: r.level,
      topic: r.topic,
      text: r.text,
      ...(r.default !== undefined ? { default: r.default, range: r.range } : {}),
      check: r.check,
      checks: r.checks ?? [],
      ...(score !== undefined ? { score } : {}),
    })),
    ...rulesMetaOf(data),
  };
}

const rulesMetaOf = (data) => {
  const m = data.rulesMeta();
  return { authority: m.authority };
};

/**
 * mg-* classes and is-* state classes matching a query (substring or fuzzy on the name), with
 * their owner, the components that render them and the demo blocks that show them.
 * @param {import('./data.mjs').Data} data
 * @param {{ query?: string, owner?: string, limit?: number }} [options]
 */
export function listClasses(data, { query, owner, limit } = {}) {
  const q = (query ?? '').trim().toLowerCase().replace(/^\./, '');
  const qTerms = terms(q.replace(/^mg-/, ''));
  const score = (name) => {
    if (!q) return 1;
    if (name === q || name === `mg-${q}`) return 1;
    if (name.includes(q)) return 0.9;
    const parts = words(name.replace(/^mg-/, ''));
    const per = qTerms.map((t) => Math.max(0, ...parts.map((w) => termQuality(t, w))));
    return per.length ? per.reduce((a, b) => a + b, 0) / per.length : 0;
  };
  const classes = data
    .classes()
    .filter((c) => !owner || (c.owner ?? '').toLowerCase() === owner.toLowerCase())
    .map((c) => ({ c, s: score(c.name) }))
    .filter((x) => x.s >= 0.5)
    .sort((a, b) => b.s - a.s || a.c.name.localeCompare(b.c.name));
  const states = owner
    ? []
    : data
        .stateClasses()
        .map((c) => ({ c, s: score(c.name) }))
        .filter((x) => x.s >= 0.5)
        .sort((a, b) => b.s - a.s || a.c.name.localeCompare(b.c.name));
  const cut = (list) => (limit ? list.slice(0, limit) : list);
  return {
    query: query ?? null,
    count: classes.length,
    classes: cut(classes).map(({ c }) => ({
      name: c.name,
      kind: c.kind,
      block: c.block,
      owner: c.owner,
      usedBy: c.usedBy,
      demoBlocks: c.demoBlocks,
      files: c.files,
    })),
    stateClasses: cut(states).map(({ c }) => ({
      name: c.name,
      demoOnly: c.demoOnly,
      ...(c.setByScript ? { setByScript: true } : {}),
      selectors: c.selectors,
      ...(c.exceptions ? { exceptions: c.exceptions } : {}),
    })),
  };
}
