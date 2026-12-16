// tokens/tokens.dtcg.json (resolved DTCG, one group per theme) -> one record per token with its
// value in every theme. The CSS name comes from $extensions["magik-design-system"].cssProperty.
import { readFileSync } from 'node:fs';

const NS = 'magik-design-system';
export const THEMES = ['dark-cool', 'light-cool', 'dark-warm', 'light-warm'];

const two = (n) => Math.round(Math.max(0, Math.min(1, n)) * 255).toString(16).padStart(2, '0');

/**
 * A token value as one CSS-like string: colours as hex (#rrggbbaa when translucent), dimensions
 * and durations with their unit, the rest as the CSS the token builder wrote. A typography token
 * is resolved afterwards, from the values of the tokens its CSS names (see readTokens).
 * @param {string} type @param {any} value @param {string} css
 */
function valueString(type, value, css) {
  if (type === 'color') {
    if (!value?.hex) return css;
    const alpha = value.alpha ?? 1;
    return alpha < 1 ? `${value.hex}${two(alpha)}` : value.hex;
  }
  if ((type === 'dimension' || type === 'duration') && value && typeof value === 'object') return `${value.value}${value.unit}`;
  return css;
}

/**
 * @param {string} file tokens/tokens.dtcg.json
 */
export function readTokens(file) {
  const dtcg = JSON.parse(readFileSync(file, 'utf8'));
  for (const t of THEMES) if (!dtcg[t]) throw new Error(`${file}: theme group "${t}" is missing`);

  /** @type {Map<string, any>} path -> record */
  const tokens = new Map();
  /** @type {Map<string, {id: string, description: string | null, count: number}>} */
  const groups = new Map();

  for (const theme of THEMES) {
    /** @param {any} node @param {string[]} path */
    const walk = (node, path) => {
      for (const [key, child] of Object.entries(node)) {
        if (key.startsWith('$') || !child || typeof child !== 'object') continue;
        const p = [...path, key];
        if (!('$value' in child)) {
          if (theme === THEMES[0]) {
            const gid = p.join('.');
            if (!groups.has(gid)) groups.set(gid, { id: gid, description: child.$description ?? null, count: 0 });
          }
          walk(child, p);
          continue;
        }
        const id = p.join('.');
        const ext = child.$extensions?.[NS] ?? {};
        if (!ext.cssProperty) throw new Error(`${file}: ${theme}.${id} has no $extensions["${NS}"].cssProperty`);
        let rec = tokens.get(id);
        if (!rec) {
          // the group a token is listed under: its parent path ("typography.text", "color.c"), or the
          // top level for a token that sits directly in it ("color" for color.accent)
          const group = p.length > 2 ? p.slice(0, -1).join('.') : p[0];
          rec = {
            name: ext.cssProperty,
            path: id,
            type: child.$type,
            description: child.$description ?? null,
            group,
            values: {},
            css: {},
            ...(ext.letterSpacing !== undefined ? { letterSpacing: ext.letterSpacing } : {}),
          };
          tokens.set(id, rec);
        }
        rec.values[theme] = valueString(child.$type, child.$value, ext.css);
        rec.css[theme] = ext.css;
      }
    };
    walk(dtcg[theme], []);
  }

  // a typography token reads as its font shorthand with every var() replaced by that token's value:
  // "400 36px / 40px "IBM Plex Sans", …" (its css keeps the var() form)
  const byName = new Map([...tokens.values()].map((t) => [t.name, t]));
  for (const t of tokens.values()) {
    if (t.type !== 'typography') continue;
    for (const theme of THEMES) {
      t.values[theme] = t.css[theme].replace(/var\((--mg-[a-z0-9-]+)\)/g, (m, name) => {
        const part = byName.get(name);
        if (!part || part.type === 'typography') throw new Error(`${file}: ${theme}.${t.path}: ${m} is not a token`);
        return part.values[theme];
      });
    }
  }

  const list = [...tokens.values()].map((t) => {
    const vals = THEMES.map((th) => t.values[th]);
    const themed = new Set(vals).size > 1;
    const cssDiffers = THEMES.some((th) => t.css[th] !== t.values[th]);
    const translucent = t.type === 'color' && THEMES.some((th) => /^#[0-9a-f]{8}$/i.test(t.values[th] ?? ''));
    return {
      name: t.name,
      path: t.path,
      type: t.type,
      group: t.group,
      description: t.description,
      themed,
      ...(translucent ? { translucent: true } : {}),
      values: t.values,
      ...(cssDiffers ? { css: t.css } : {}),
      ...(t.letterSpacing !== undefined ? { letterSpacing: t.letterSpacing } : {}),
    };
  });
  for (const t of list) {
    const g = groups.get(t.group) ?? groups.set(t.group, { id: t.group, description: null, count: 0 }).get(t.group);
    g.count++;
  }
  return { tokens: list, groups: [...groups.values()].filter((g) => g.count > 0), description: dtcg.$description ?? null };
}
