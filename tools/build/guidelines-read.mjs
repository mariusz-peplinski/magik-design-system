// docs/guidelines.md -> rule records. The text of every rule is the markdown of its bullet or table
// row, verbatim; only the tier, topic, level and id are derived:
//   Fixed       one record per bullet under each `### Topic`; level must-not when the bullet opens
//               with No / Never / Nothing / Do not, otherwise must
//   Adjustable  one record per table row; level should (defaults inside a stated range)
//   Forbidden   one record per bullet; level must-not
// Ids are tier.topic.slug-of-the-lead (not ordinals, which shift when a rule is inserted).
import { readFileSync } from 'node:fs';

/** @param {string} s */
export const slug = (s, words = 5) =>
  s
    .toLowerCase()
    .replace(/[`"'“”‘’*]/g, '')
    .replace(/#[0-9a-f]{3,8}/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, words)
    .join('-');

const plain = (md) => md.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

/**
 * @typedef {{ id: string, tier: 'fixed'|'adjustable'|'forbidden', level: 'must'|'must-not'|'should'|'should-not',
 *   topic: string, text: string, lead?: string, default?: string, range?: string, notes?: string, check: string | null }} Rule
 */

/**
 * @param {string} file docs/guidelines.md
 * @param {Record<string, string>} checks rule id -> lint rule or doctor check that enforces it
 */
export function readGuidelines(file, checks = {}) {
  const md = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const lines = md.split('\n');
  /** @type {Rule[]} */
  const rules = [];
  const ids = new Set();
  const uniqueId = (base) => {
    let id = base;
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
    ids.add(id);
    return id;
  };
  /** @type {Record<string, string>} */
  const tierIntro = {};
  let tier = null;
  let topic = null;
  let authority = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const h2 = line.match(/^## (.+)$/);
    if (h2) {
      const name = h2[1].trim().toLowerCase();
      tier = ['fixed', 'adjustable', 'forbidden'].includes(name) ? name : null;
      topic = tier === 'forbidden' ? 'Forbidden' : null;
      continue;
    }
    const h3 = line.match(/^### (.+)$/);
    if (h3) {
      topic = h3[1].trim();
      continue;
    }
    if (!tier) {
      // intro: "**Fixed** rules are the brand: …" and the order of authority
      for (const m of line.matchAll(/\*\*(Fixed|Adjustable|Forbidden)\*\* ([^*]+?)(?= \*\*|$)/g)) {
        tierIntro[m[1].toLowerCase()] = plain(`${m[1]} ${m[2]}`);
      }
      if (/order of authority/i.test(line)) authority = plain(line);
      continue;
    }
    if (tier === 'adjustable') {
      const row = line.match(/^\|(.+)\|$/);
      if (!row || /^\|[-\s|]+\|$/.test(line)) continue;
      const cells = row[1].split('|').map((c) => c.trim());
      if (cells[0] === 'What') continue; // header
      const [what, def, range, notes] = cells;
      const text = `${what}: default ${def}; range ${range}.${notes ? ` ${notes}` : ''}`;
      rules.push({
        id: uniqueId(`adjustable.${slug(what, 3)}`),
        tier: 'adjustable',
        level: 'should',
        topic: what,
        text,
        default: def,
        range,
        notes: notes || undefined,
        check: null,
      });
      continue;
    }
    const bullet = line.match(/^- (.+)$/);
    if (!bullet) continue;
    // a bullet may continue on indented lines
    let body = bullet[1];
    while (i + 1 < lines.length && /^ {2,}\S/.test(lines[i + 1])) body += ` ${lines[++i].trim()}`;
    const leadMatch = body.match(/^\*\*(.+?)\*\*/) ?? body.match(/\*\*(.+?)\*\*/);
    const lead = leadMatch ? leadMatch[1].replace(/[.:]$/, '') : undefined;
    const first = plain(body);
    const level = tier === 'forbidden' ? 'must-not' : /^(no|never|nothing|do not|don't)\b/i.test(first) ? 'must-not' : 'must';
    const topicSlug = slug(topic ?? tier, 2);
    const leadSlug = lead && body.startsWith('**') ? slug(lead, 5) : '';
    const idBase = tier === 'forbidden' ? `forbidden.${slug(first, 4)}` : `${tier}.${topicSlug}.${leadSlug || slug(first, 5)}`;
    rules.push({ id: uniqueId(idBase), tier, level, topic: topic ?? tier, text: body.trim(), lead, check: null });
  }

  for (const r of rules) r.check = checks[r.id] ?? null;
  const unknownChecks = Object.keys(checks).filter((id) => !id.startsWith('$') && !ids.has(id));
  return { rules, tierIntro, authority, unknownChecks };
}
