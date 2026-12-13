// What a rendered page uses, read in the page itself: computed styles of every rendered element
// (open shadow roots included) and of its ::before/::after/::placeholder/::selection, the mg-*
// classes in the DOM, raw host elements, loaded fonts and the page-level facts (root class,
// stylesheet, script, theme attributes). `collectInPage` runs inside the browser through
// `page.evaluate(collectInPage, options)`, so it must stay self-contained: no imports, no closures.
// The reference build (tools/build/computed.mjs) and the audit call the same function, so the
// design system's own pages and a consumer's page are measured the same way.

/**
 * @typedef {{ selector: string, classes: string[], inline: boolean }} Example
 * @typedef {{ prop: string, raw: string, count: number, examples: Example[] }} ValueGroup
 * @typedef {{ tag: string, context: string[], count: number, examples: Example[] }} RawGroup
 * @typedef {{ url: string, path: string, page: { rootClass: boolean, accent: string, bg: string, magik: boolean,
 *   dataTheme: string | null, dataTemp: string | null }, elements: number, values: ValueGroup[],
 *   classes: { name: string, count: number, examples: Example[] }[], raw: RawGroup[],
 *   fonts: { family: string, status: string, weight: string, style: string }[] }} Collection
 */

/**
 * Runs in the page.
 * @param {{ maxExamples?: number, ignore?: string }} [options]
 * @returns {Collection}
 */
export function collectInPage(options) {
  const MAX = (options && options.maxExamples) || 3;
  const IGNORE = (options && options.ignore) || '[data-magik-audit-ignore]';
  // never rendered, or not content
  const SKIP = new Set(['script', 'style', 'head', 'meta', 'link', 'title', 'noscript', 'template', 'base']);
  // controls that show text without a text node of their own
  const TEXT_CONTROLS = new Set(['input', 'textarea', 'select', 'button']);
  const NO_TEXT_INPUTS = new Set(['checkbox', 'radio', 'range', 'color', 'file', 'hidden', 'image']);
  const EDITABLE_INPUTS = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number', '']);
  const SVG_PAINT = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'text', 'tspan', 'use']);
  const REPLACED = new Set(['img', 'video', 'canvas', 'iframe', 'picture', 'svg', 'object', 'embed']);
  // host elements Magik styles only through a component or an mg-* class
  const RAW_HOST = new Set(['button', 'input', 'select', 'textarea', 'dialog', 'table']);

  const values = new Map();
  const classes = new Map();
  const raw = new Map();
  let elements = 0;

  const transparent = (v) => !v || v === 'transparent' || /^rgba\(.*,\s*0\)$/.test(v) || /\/\s*0\)$/.test(v);
  const plain = (s) => /^[A-Za-z_][\w-]*$/.test(s);

  function hostOf(el) {
    const root = el.getRootNode && el.getRootNode();
    return root && root !== document && root.host ? root.host : null;
  }

  // a short selector: up to four steps up, stopping at an id or at a classed ancestor
  function selectorOf(el) {
    const steps = [];
    let e = el;
    for (let depth = 0; e && e.nodeType === 1 && depth < 4; depth++) {
      let s = e.localName;
      if (e.id && plain(e.id)) {
        steps.unshift(`${s}#${e.id}`);
        break;
      }
      const cls = [...e.classList].filter(plain).slice(0, 2);
      if (cls.length) s += `.${cls.join('.')}`;
      const parent = e.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.localName === e.localName);
        if (same.length > 1) s += `:nth-of-type(${same.indexOf(e) + 1})`;
      }
      steps.unshift(s);
      if ((cls.length && depth >= 1) || !parent || parent === document.body || parent === document.documentElement) break;
      e = parent;
    }
    const host = hostOf(el);
    return (host ? `${selectorOf(host)} >>> ` : '') + steps.join(' > ');
  }

  function inlineStyled(el) {
    for (let e = el; e; e = e.parentElement || hostOf(e)) if (e.nodeType === 1 && e.hasAttribute('style')) return true;
    return false;
  }

  function example(el, suffix) {
    return { selector: selectorOf(el) + (suffix || ''), classes: [...el.classList].slice(0, 6), inline: inlineStyled(el) };
  }

  function add(map, key, make, el, suffix) {
    let g = map.get(key);
    if (!g) map.set(key, (g = { ...make(), count: 0, examples: [] }));
    g.count++;
    if (g.examples.length < MAX) {
      const ex = example(el, suffix);
      if (!g.examples.some((x) => x.selector === ex.selector)) g.examples.push(ex);
    }
  }

  const value = (el, suffix, prop, rawValue) => add(values, `${prop}\u0000${rawValue}`, () => ({ prop, raw: rawValue }), el, suffix);

  // em ratios keep fluid and scaled sizes comparable: 20px on 14px and 40px on 28px are both 1.429
  const ratio = (x) => String(Math.round(x * 1000) / 1000);
  function textValues(el, suffix, cs) {
    const size = parseFloat(cs.fontSize);
    value(el, suffix, 'color', cs.color);
    value(el, suffix, 'font-family', cs.fontFamily);
    value(el, suffix, 'font-size', cs.fontSize);
    value(el, suffix, 'font-weight', cs.fontWeight);
    value(el, suffix, 'line-height', cs.lineHeight === 'normal' || !size ? 'normal' : ratio(parseFloat(cs.lineHeight) / size));
    const ls = parseFloat(cs.letterSpacing);
    value(el, suffix, 'letter-spacing', cs.letterSpacing === 'normal' || !ls || !size ? 'normal' : `${ratio(ls / size)}em`);
    if (cs.textDecorationLine && cs.textDecorationLine !== 'none') value(el, suffix, 'text-decoration-color', cs.textDecorationColor);
    if (cs.textShadow && cs.textShadow !== 'none') value(el, suffix, 'text-shadow', cs.textShadow);
  }

  // what the box paints: background, the borders and outline that are drawn, the radius of a box
  // that shows (a radius on an invisible box changes nothing), shadow, images, filters
  function boxValues(el, suffix, cs, replaced) {
    const bg = cs.backgroundColor;
    if (!transparent(bg)) value(el, suffix, 'background-color', bg);
    let border = false;
    const borderColors = new Set();
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const style = cs.getPropertyValue(`border-${side}-style`);
      if (style !== 'none' && style !== 'hidden' && parseFloat(cs.getPropertyValue(`border-${side}-width`)) > 0) {
        border = true;
        const c = cs.getPropertyValue(`border-${side}-color`);
        if (!transparent(c)) borderColors.add(c);
      }
    }
    for (const c of borderColors) value(el, suffix, 'border-color', c);
    if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && !transparent(cs.outlineColor)) value(el, suffix, 'outline-color', cs.outlineColor);
    const shadow = cs.boxShadow && cs.boxShadow !== 'none';
    const image = cs.backgroundImage && cs.backgroundImage !== 'none';
    if (shadow) value(el, suffix, 'box-shadow', cs.boxShadow);
    if (image) value(el, suffix, 'background-image', cs.backgroundImage);
    if (cs.backdropFilter && cs.backdropFilter !== 'none') value(el, suffix, 'backdrop-filter', cs.backdropFilter);
    if (cs.filter && cs.filter !== 'none') value(el, suffix, 'filter', cs.filter);
    if (!transparent(bg) || border || shadow || image || replaced) {
      const radii = new Set();
      for (const corner of ['top-left', 'top-right', 'bottom-right', 'bottom-left']) {
        const r = cs.getPropertyValue(`border-${corner}-radius`);
        if (r && r !== '0px') radii.add(r);
      }
      for (const r of radii) value(el, suffix, 'border-radius', r);
    }
  }

  function hasOwnText(el) {
    for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) return true;
    const tag = el.localName;
    if (!TEXT_CONTROLS.has(tag)) return false;
    return !(tag === 'input' && NO_TEXT_INPUTS.has((el.getAttribute('type') || '').toLowerCase()));
  }

  function pseudo(el, which) {
    const ps = getComputedStyle(el, which);
    if (!ps || ps.display === 'none' || ps.content === 'none' || ps.content === 'normal') return;
    if (ps.visibility !== 'visible' || ps.opacity === '0') return;
    boxValues(el, which, ps, false);
    // content with visible characters is text; content: "" is only a box
    if (/^["'].*\S.*["']$/s.test(ps.content) || /^(counter|attr)\(/.test(ps.content)) textValues(el, which, ps);
  }

  // a selector this browser may not know (:popover-open before Chromium 114) is no match, not a crash
  function matchesSafe(el, selector) {
    try {
      return el.matches(selector);
    } catch {
      return false;
    }
  }

  function visit(el) {
    const tag = el.localName;
    if (SKIP.has(tag)) return;
    if (el.matches && el.matches(IGNORE)) return;
    // Magik classes are recorded for every element, rendered or not: an invented class is wrong anyway
    for (const c of el.classList) if (c.startsWith('mg-')) add(classes, c, () => ({ name: c }), el);

    const cs = getComputedStyle(el);
    const rects = el.getClientRects();
    // no box at all: display:none here or above, or display:contents (then only the children render)
    const rendered = rects.length > 0;
    // opacity 0 hides the whole subtree; visibility can be overridden by a child, so only this element
    if (rendered && cs.opacity === '0') return;
    // visually hidden, the screen-reader-only pattern (.mg-sr): clipped to nothing, or a box of at
    // most 1px that hides its overflow. It paints nothing, so its browser-default look is not the
    // page's look (and must not enter the reference set either)
    if (rendered && (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)' || (cs.overflow === 'hidden' && [...rects].every((r) => r.width <= 1 && r.height <= 1)))) return;
    const sized = rendered && [...rects].some((r) => r.width > 0 && r.height > 0);
    if (sized && cs.visibility === 'visible') {
      elements++;
      const svg = el instanceof SVGElement;
      if (!svg || tag === 'svg') boxValues(el, '', cs, REPLACED.has(tag));
      if (svg) {
        if (SVG_PAINT.has(tag)) {
          if (cs.fill && cs.fill !== 'none' && !cs.fill.startsWith('url(') && !transparent(cs.fill)) value(el, '', 'fill', cs.fill);
          if (cs.stroke && cs.stroke !== 'none' && !cs.stroke.startsWith('url(') && !transparent(cs.stroke)) value(el, '', 'stroke', cs.stroke);
        }
        if ((tag === 'text' || tag === 'tspan') && hasOwnText(el)) textValues(el, '', cs);
      } else if (hasOwnText(el)) {
        textValues(el, '', cs);
        if (tag === 'textarea' || (tag === 'input' && EDITABLE_INPUTS.has((el.getAttribute('type') || '').toLowerCase())) || el.isContentEditable) {
          if (cs.caretColor && cs.caretColor !== 'auto') value(el, '', 'caret-color', cs.caretColor);
        }
        // a selection colour only when a rule sets one (without one the background stays transparent)
        const sel = getComputedStyle(el, '::selection');
        if (sel && !transparent(sel.backgroundColor)) {
          value(el, '::selection', 'background-color', sel.backgroundColor);
          value(el, '::selection', 'color', sel.color);
        }
      }
      if (!svg) {
        pseudo(el, '::before');
        pseudo(el, '::after');
        // the scrim of a modal dialog or an open popover: a favourite place for a blur
        if ((tag === 'dialog' && el.matches(':modal')) || matchesSafe(el, ':popover-open')) {
          const bd = getComputedStyle(el, '::backdrop');
          if (bd) boxValues(el, '::backdrop', bd, false);
        }
        if ((tag === 'input' || tag === 'textarea') && el.getAttribute('placeholder') && !el.value) {
          const ph = getComputedStyle(el, '::placeholder');
          if (ph) value(el, '::placeholder', 'color', ph.color);
        }
      }
      if (RAW_HOST.has(tag) && ![...el.classList].some((c) => c === 'mg' || c.startsWith('mg-'))) {
        const type = tag === 'input' ? (el.getAttribute('type') || 'text').toLowerCase() : '';
        // the mg-* classes of up to three ancestors below <body>: Magik styles some raw elements
        // through their parent (a segmented control's <button>s, a check's <input>)
        const context = [];
        for (let p = el.parentElement, i = 0; p && p !== document.body && p !== document.documentElement && i < 3; p = p.parentElement, i++) {
          for (const c of p.classList) if (c.startsWith('mg-') && !context.includes(c)) context.push(c);
        }
        const key = `${tag}${type ? `[type=${type}]` : ''}`;
        add(raw, `${key}\u0000${context.join(' ')}`, () => ({ tag: key, context }), el);
      }
    }
    if (el.shadowRoot) for (const child of el.shadowRoot.children) visit(child);
    for (const child of el.children) visit(child);
  }

  // options.within: walk only this subtree (an opened dialog), the page facts still come from <html>
  visit((options && options.within && document.querySelector(options.within)) || document.documentElement);

  const html = document.documentElement;
  const root = getComputedStyle(html);
  const fonts = [];
  if (document.fonts) {
    for (const f of document.fonts) fonts.push({ family: f.family.replace(/^["']|["']$/g, ''), status: f.status, weight: String(f.weight), style: f.style });
  }
  return {
    url: location.href,
    path: location.pathname,
    page: {
      rootClass: html.classList.contains('mg'),
      accent: root.getPropertyValue('--mg-accent').trim(),
      bg: root.getPropertyValue('--mg-bg').trim(),
      magik: typeof window.Magik !== 'undefined',
      dataTheme: html.getAttribute('data-theme'),
      dataTemp: html.getAttribute('data-mg-temp'),
    },
    elements,
    values: [...values.values()],
    classes: [...classes.values()],
    raw: [...raw.values()],
    fonts,
  };
}

/** The theme of a manifest theme name: attributes on <html> and the localStorage of magik.js. */
export const THEMES = {
  'dark-cool': { theme: 'dark', temp: 'cool' },
  'light-cool': { theme: 'light', temp: 'cool' },
  'dark-warm': { theme: 'dark', temp: 'warm' },
  'light-warm': { theme: 'light', temp: 'warm' },
};

/**
 * Runs in the page (as an init script before load, and again after load): set the theme the way an
 * app would, on <html> (dark and cool are the absence of the attributes) and in the localStorage
 * keys magik.js restores from (data-mg-remember), so neither the markup nor a remembered choice wins.
 * @param {{ theme: 'dark'|'light', temp: 'cool'|'warm' }} spec
 */
export function applyThemeInPage(spec) {
  try {
    window.localStorage.setItem('magik.theme', spec.theme);
    window.localStorage.setItem('magik.temp', spec.temp);
  } catch {
    /* storage may be off (opaque origin); the attributes still apply */
  }
  const apply = () => {
    const h = document.documentElement;
    if (!h) return false;
    if (spec.theme === 'light') h.setAttribute('data-theme', 'light');
    else h.removeAttribute('data-theme');
    if (spec.temp === 'warm') h.setAttribute('data-mg-temp', 'warm');
    else h.removeAttribute('data-mg-temp');
    return true;
  };
  if (!apply()) {
    new MutationObserver((_, observer) => {
      if (apply()) observer.disconnect();
    }).observe(document, { childList: true });
  }
}

/** Runs in the page: wait for fonts and for finite animations (capped), so no value is mid-change. */
export async function settleInPage(capMs) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const finite = (document.getAnimations ? document.getAnimations() : []).filter((a) => {
    const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : null;
    return t && t.iterations !== Infinity;
  });
  await Promise.race([Promise.all(finite.map((a) => a.finished.catch(() => null))), new Promise((r) => setTimeout(r, capMs))]);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}
