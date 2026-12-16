// Fuzzy search over the manifest: components (names, summaries, @useWhen, glossary terms), tokens
// and rules, with a verdict that says plainly when Magik has no component for the query.
// Used by `magik search`, `magik plan` (MCP magik_plan) and the gap reporter.

const STOP = new Set(
  'a add after an and are as at be before by can do does for from has have how i in into is it its like make me my need needs of on or our should show some that the this to use using want we what when where which with without you your'.split(
    ' ',
  ),
);

/** Lower-case words of a text (letters and digits). */
export const words = (text) => (String(text ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
/** Light stemmer: plurals, -ing, -ed and a final e, so "deleting", "deleted" and "delete" meet. */
const stem = (word) => {
  let w = word.length > 4 && word.endsWith('ies') ? `${word.slice(0, -3)}y` : word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
};
/** Query terms: words minus stop words, stemmed, unique. */
export const terms = (query) => [...new Set(words(query).filter((w) => !STOP.has(w)).map(stem))];

function editDistanceAtMost(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return false;
    prev.splice(0, prev.length, ...cur);
  }
  return prev[b.length] <= max;
}

/** How well one query term matches one word: 0..1. */
export function termQuality(term, word) {
  const w = stem(word);
  if (w === term || word === term) return 1;
  if (term.length >= 3 && w.startsWith(term)) return 0.75;
  if (w.length >= 4 && term.startsWith(w)) return 0.6;
  if (term.length >= 5 && editDistanceAtMost(term, w, term.length >= 8 ? 2 : 1)) return 0.55;
  if (term.length >= 4 && w.includes(term)) return 0.5;
  return 0;
}

/**
 * Index of documents with weighted fields.
 * @param {{ key: string, fields: [number, string | string[]][], phrases?: string[] }[]} docs
 */
function indexDocs(docs) {
  return docs.map((d) => ({
    key: d.key,
    fields: d.fields.map(([weight, text]) => ({ weight, words: [...new Set(words(Array.isArray(text) ? text.join(' ') : text))] })),
    phrases: (d.phrases ?? []).map((p) => words(p).map(stem).join(' ')),
  }));
}

const MAX_WEIGHT = 10;

/** Score one indexed document against query terms: 0..1 (plus a phrase bonus). */
function scoreDoc(doc, qTerms, qPhrase) {
  if (!qTerms.length) return 0;
  let total = 0;
  for (const t of qTerms) {
    let best = 0;
    for (const f of doc.fields) {
      if (f.weight * 1 <= best) continue;
      for (const w of f.words) {
        const q = termQuality(t, w);
        if (q && f.weight * q > best) best = f.weight * q;
      }
    }
    total += best;
  }
  let score = total / (qTerms.length * MAX_WEIGHT);
  // a glossary phrase in the query ("kebab menu", "loading indicator") is a strong signal
  for (const p of doc.phrases) {
    if (p && (` ${qPhrase} `.includes(` ${p} `) || p === qPhrase)) score = Math.max(score, 0.9 + Math.min(p.split(' ').length, 3) * 0.03);
  }
  return Math.round(score * 1000) / 1000;
}

/** Thresholds: a strong hit, a candidate worth reading, the least shown; glossary hits must be near-exact. */
export const STRONG = 0.5;
export const CANDIDATE = 0.35;
export const WEAK = 0.25;
export const GLOSSARY_MIN = 0.7;

/**
 * Build the search indexes of a data set (cached per data object).
 * @param {import('./data.mjs').Data} data
 */
function indexesOf(data) {
  if (data.__search) return data.__search;
  const glossary = data.glossary();
  const components = data.components();
  const compDocs = indexDocs(
    components.map((c) => ({
      key: c.name,
      fields: [
        [10, [c.name, ...c.subcomponents.map((s) => s.name)]],
        [8, glossary.filter((g) => g.components.includes(c.name)).flatMap((g) => g.terms)],
        [6, c.summary ?? ''],
        [6, c.usage.useWhen],
        [4, c.classes],
        [3, c.stories.map((s) => `${s.name} ${s.summary ?? ''}`)],
        [3, c.subcomponents.map((s) => s.summary ?? '')],
        [2, c.props.map((p) => p.name)],
        [2, c.description],
        [1, c.usage.rules.map((r) => r.text)],
        [1, c.usage.alternatives.map((a) => a.when)],
      ],
      phrases: glossary.filter((g) => g.components.includes(c.name)).flatMap((g) => g.terms),
    })),
  );
  const tokens = data.tokens();
  const tokDocs = indexDocs(
    tokens.map((t) => ({
      key: t.name,
      fields: [
        [10, t.name],
        [8, t.path],
        [4, t.description ?? ''],
        [3, t.group],
        [2, t.type],
      ],
    })),
  );
  const rules = data.rules();
  const ruleDocs = indexDocs(
    rules.map((r) => ({
      key: r.id,
      fields: [
        [6, r.lead ?? ''],
        [5, r.text],
        [4, r.topic],
        [2, r.id],
      ],
    })),
  );
  const glosDocs = indexDocs(glossary.map((g, i) => ({ key: String(i), fields: [[10, g.terms], [3, g.classes], [2, g.note ?? '']], phrases: g.terms })));
  data.__search = { components, compDocs, tokens, tokDocs, rules, ruleDocs, glossary, glosDocs };
  return data.__search;
}

/**
 * @typedef {{ name: string, id: string, score: number, summary: string | null, import: string | null, group: string | null,
 *   docsId: string, markdown: string }} ComponentHit
 * @typedef {{ name: string, score: number, type: string, value: string, description: string }} TokenHit
 * @typedef {{ id: string, score: number, tier: string, level: string, text: string }} RuleHit
 * @typedef {{ terms: string[], status: string, components: string[], classes: string[], demoBlocks: string[], note?: string,
 *   compose?: string, score: number }} GlossaryHit
 * @typedef {{ kind: 'component'|'classes'|'missing'|'candidates'|'foundation'|'none', message: string }} Verdict
 */

/** Rank the documents of one index: [{ i, key, score }], best first, ties by key. */
function rankIn(docs, query, minScore) {
  const qTerms = terms(query);
  const qPhrase = words(query).map(stem).join(' ');
  return docs
    .map((d, i) => ({ i, key: d.key, score: scoreDoc(d, qTerms, qPhrase) }))
    .filter((r) => r.score >= minScore)
    .sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
}

/** Tokens ranked for a query; on a tie a type-scale step (--mg-type-*) comes before its parts. */
function rankTokens(ix, query) {
  const step = (r) => Number(ix.tokens[r.i].type === 'typography');
  return rankIn(ix.tokDocs, query, WEAK).sort((a, b) => b.score - a.score || step(b) - step(a));
}

/**
 * Tokens matching a query (name, path, description, group, type), best first.
 * @param {import('./data.mjs').Data} data
 * @param {string} query
 * @param {{ limit?: number, type?: string }} [options]
 * @returns {{ token: import('./data.mjs').Token, score: number }[]}
 */
export function searchTokens(data, query, { limit = 10, type } = {}) {
  const ix = indexesOf(data);
  return rankTokens(ix, query)
    .map((r) => ({ token: ix.tokens[r.i], score: r.score }))
    .filter((r) => !type || r.token.type === type)
    .slice(0, limit);
}

/**
 * Rules matching a query (lead, text, topic, id), best first.
 * @param {import('./data.mjs').Data} data
 * @param {string} query
 * @param {{ limit?: number }} [options]
 * @returns {{ rule: import('./data.mjs').Rule, score: number }[]}
 */
export function searchRules(data, query, { limit = 10 } = {}) {
  const ix = indexesOf(data);
  return rankIn(ix.ruleDocs, query, WEAK)
    .map((r) => ({ rule: ix.rules[r.i], score: r.score }))
    .slice(0, limit);
}

/**
 * Search components, tokens, rules and the glossary.
 * @param {import('./data.mjs').Data} data
 * @param {string} query
 * @param {{ limit?: number, theme?: string }} [options] limit per category (default 5)
 */
export function search(data, query, { limit = 5, theme = 'dark-cool' } = {}) {
  const ix = indexesOf(data);
  const qTerms = terms(query);
  const rank = (docs, minScore) => rankIn(docs, query, minScore);

  /** @type {GlossaryHit[]} */
  const glossary = rank(ix.glosDocs, GLOSSARY_MIN)
    .slice(0, 3)
    .map((r) => ({ ...ix.glossary[r.i], score: r.score }));

  /** @type {ComponentHit[]} */
  const components = rank(ix.compDocs, WEAK)
    .slice(0, limit)
    .map((r) => {
      const c = ix.components[r.i];
      return {
        name: c.name,
        id: c.id,
        score: r.score,
        summary: c.summary,
        import: c.import,
        group: c.group,
        docsId: c.id,
        markdown: c.docs.markdown,
      };
    });
  /** @type {TokenHit[]} */
  const tokens = rankTokens(ix, query)
    .slice(0, limit)
    .map((r) => {
      const t = ix.tokens[r.i];
      return { name: t.name, score: r.score, type: t.type, value: t.values[theme] ?? t.values['dark-cool'], description: t.description };
    });
  /** @type {RuleHit[]} */
  const rules = rank(ix.ruleDocs, WEAK)
    .slice(0, limit)
    .map((r) => {
      const rule = ix.rules[r.i];
      return { id: rule.id, score: r.score, tier: rule.tier, level: rule.level, text: rule.text };
    });

  // for the no-match message: the nearest components even below the threshold
  const closest = components.length ? components.slice(0, 3).map((c) => c.name) : rank(ix.compDocs, 0.05).slice(0, 3).map((r) => r.key);
  return { query, terms: qTerms, verdict: verdictOf({ components, glossary, tokens, rules, closest }), components, glossary, tokens, rules };
}

/**
 * What to tell the agent: use a component, use classes (no React component yet), compose (Magik
 * has nothing), read the candidates, look at tokens and rules, or nothing matched.
 * @param {{ components: ComponentHit[], glossary: GlossaryHit[], tokens: TokenHit[], rules: RuleHit[], closest?: string[] }} hits
 * @returns {Verdict}
 */
export function verdictOf({ components, glossary, tokens, rules, closest = components.slice(0, 3).map((c) => c.name) }) {
  const top = components[0];
  const g = glossary[0];
  const gapHint = 'If Magik lacks what you need, report it: magik gap "<what was missing>"';
  if (g && g.status === 'missing' && (!top || top.score < g.score)) {
    const how = g.compose ? `compose from ${g.compose}` : 'nothing in Magik covers it yet';
    return { kind: 'missing', message: `Magik has no ${g.terms[0]}: ${how}. Report it: magik gap "${g.terms[0]}".` };
  }
  // a glossary name that matches better than any component ("dialog" is a word in Button's docs,
  // but the thing is mg-dialog) decides
  const classesFirst = g && g.status === 'classes' && (!top || top.score < g.score);
  if (!classesFirst && top && top.score >= STRONG) return { kind: 'component', message: `Use ${top.name}: ${top.summary ?? ''}`.trim() };
  if (g && g.status === 'component') return { kind: 'component', message: `Use ${g.components.join(' or ')}.` };
  if (g && g.status === 'classes') {
    const block = g.demoBlocks[0];
    return {
      kind: 'classes',
      message: `No React component yet for "${g.terms[0]}": use the classes ${g.classes.join(', ')} with the markup of demo/index.html${block ? `#${block}` : ''} (never invent classes), and report the missing component: magik gap "${g.terms[0]} component".`,
    };
  }
  if (top && top.score >= CANDIDATE) {
    return { kind: 'candidates', message: `Possible: ${closest.join(', ')}. Read their entries (magik show <Name>) before choosing. ${gapHint}.` };
  }
  if ((tokens[0]?.score ?? 0) >= STRONG || (rules[0]?.score ?? 0) >= STRONG) {
    return { kind: 'foundation', message: 'No component matches; the tokens and rules below do.' };
  }
  return { kind: 'none', message: `No component for this — ${closest.length ? `closest: ${closest.join(', ')}` : 'nothing close'}. ${gapHint}.` };
}

/**
 * One batched call: several intents in, matching components, tokens and rules out, per intent
 * (the Atlassian `ads_plan` idea: one round trip instead of three searches per intent).
 * @param {import('./data.mjs').Data} data
 * @param {string[]} intents
 * @param {{ limit?: number }} [options] results per category per intent (default 3)
 */
export function plan(data, intents, { limit = 3 } = {}) {
  return intents.map((intent) => {
    const r = search(data, intent, { limit });
    return {
      intent,
      verdict: r.verdict,
      components: r.components.map(({ name, docsId, summary, import: imp, score }) => ({ name, docsId, summary, import: imp, score })),
      glossary: r.glossary.map(({ terms: t, status, components, classes, note, compose }) => ({ terms: t, status, components, classes, note, compose })),
      tokens: r.tokens.map(({ name, value, description, score }) => ({ name, value, description, score })),
      rules: r.rules.map(({ id, level, text, score }) => ({ id, level, text, score })),
    };
  });
}
