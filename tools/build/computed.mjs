// Build manifest/computed.json: the reference set of `magik audit`, measured from the design
// system's own pages. Each page (demo/index.html, demo/app.html, demo/site.html) is served from a
// local static server on a random free port (Chromium does not load fonts from file://), opened in
// every theme at two viewports with JavaScript on and reduced motion, and every rendered value is
// collected with the same in-page function the audit uses. Token values are added on top.
// At the first viewport each page is also measured in its interactive states, so an app with a
// focused field or an open dialog is not reported for what Magik itself draws there: :hover, then
// :focus + :focus-visible + :focus-within, then :active forced on every element (Chrome DevTools
// Protocol), every <dialog> opened in turn (through its data-mg-open button, so magik.js runs),
// then every <details> and aria-haspopup menu opened.
//
//   node tools/build/computed.mjs [--out manifest/computed.json] [--pages demo/index.html,...]
//
// Needs Playwright with Chromium (a devDependency of this repository). Run it after the manifest
// (it reads manifest/tokens.json and manifest/classes.json) and after any CSS or demo change.
import { statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openData } from '../core/data.mjs';
import { launchChromium, loadPlaywright } from '../core/audit/browser.mjs';
import { applyThemeInPage, collectInPage, settleInPage, THEMES } from '../core/audit/collect.mjs';
import { accumulate, createAccumulator, finishReference } from '../core/audit/reference.mjs';
import { serveStatic } from '../core/audit/serve.mjs';
import { REPO, isMain, parseArgv, writeJson } from './util.mjs';

export const PAGES = ['demo/index.html', 'demo/app.html', 'demo/site.html'];
/** Pseudo-classes forced together, one pass each. */
export const FORCED = [['hover'], ['focus', 'focus-visible', 'focus-within'], ['active']];

/** Collections of a page in its interactive states (the page is left changed: navigate after). */
async function statePasses(context, page) {
  const out = [];
  const cdp = await context.newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'body *' });
  const force = (states) => Promise.all(nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: states }).catch(() => {})));
  for (const states of FORCED) {
    await force(states);
    out.push(await page.evaluate(collectInPage, { maxExamples: 1 }));
  }
  await force([]);
  await cdp.detach();
  const dialogs = await page.evaluate(() => [...document.querySelectorAll('dialog[id]')].map((d) => d.id));
  for (const id of dialogs) {
    await page.evaluate((id) => {
      const opener = document.querySelector(`[data-mg-open="#${id}"]`);
      if (opener) opener.click();
      else document.getElementById(id).showModal();
    }, id);
    await page.evaluate(settleInPage, 500);
    out.push(await page.evaluate(collectInPage, { maxExamples: 1, within: `[id="${id}"]` }));
    await page.evaluate((id) => document.getElementById(id).close(), id);
  }
  await page.evaluate(() => {
    for (const d of document.querySelectorAll('details')) d.open = true;
    for (const b of document.querySelectorAll('[aria-haspopup]:not([aria-haspopup="dialog"])[aria-expanded="false"]')) b.click();
  });
  await page.evaluate(settleInPage, 500);
  out.push(await page.evaluate(collectInPage, { maxExamples: 1 }));
  return out;
}

export const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
];

/**
 * Measure the pages and return the reference object (not written).
 * @param {{ root?: string, pages?: string[], viewports?: { width: number, height: number }[], states?: boolean, log?: (s: string) => void }} [options]
 *   states: also measure the interactive states (default true)
 */
export async function buildComputed({ root = REPO, pages = PAGES, viewports = VIEWPORTS, states: measureStates = true, log = () => {} } = {}) {
  const data = openData(root);
  const known = new Set(data.classes().map((c) => c.name));
  const acc = createAccumulator();
  const { chromium } = await loadPlaywright(root);
  const server = await serveStatic(root);
  const browser = await launchChromium(chromium);
  try {
    for (const theme of data.themes()) {
      const spec = THEMES[theme];
      for (const vp of viewports) {
        const context = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' });
        await context.addInitScript(applyThemeInPage, spec);
        const page = await context.newPage();
        for (const p of pages) {
          const t0 = Date.now();
          await page.goto(server.url + p, { waitUntil: 'load' });
          await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
          await page.evaluate(applyThemeInPage, spec);
          await page.evaluate(settleInPage, 1500);
          const col = await page.evaluate(collectInPage, { maxExamples: 1 });
          const bg = data.tokens().find((t) => t.name === '--mg-bg')?.values[theme];
          if (bg && col.page.bg.toLowerCase() !== bg.toLowerCase()) throw new Error(`${p} did not take the ${theme} theme (--mg-bg ${col.page.bg}, expected ${bg})`);
          accumulate(acc, theme, col, known);
          const states = measureStates && vp === viewports[0] ? await statePasses(context, page) : [];
          for (const c of states) accumulate(acc, theme, c, known);
          log(`${theme} ${vp.width}x${vp.height} ${p}: ${col.elements} elements, ${col.values.length} distinct values${states.length ? `, ${states.length} state passes` : ''}, ${Date.now() - t0} ms`);
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }
  return finishReference(acc, data, { pages, viewports: viewports.map((v) => `${v.width}x${v.height}`), states: measureStates ? FORCED.map((s) => s.join('+')).concat(['dialogs', 'menus']) : [] });
}

if (isMain(import.meta.url)) {
  const { opts } = parseArgv(process.argv.slice(2));
  const out = resolve(String(opts.out ?? join(REPO, 'manifest', 'computed.json')));
  const pages = opts.pages ? String(opts.pages).split(',') : PAGES;
  const t0 = Date.now();
  try {
    const ref = await buildComputed({ pages, log: (s) => console.log(s) });
    writeJson(out, ref);
    const sets = Object.values(ref.themes).map((t) => t.color.length);
    console.log(`\nwrote ${out}: ${statSync(out).size} bytes, ${sets.join('/')} colours per theme, ${ref.classes.length} runtime classes, ${ref.fonts.length} fonts, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } catch (e) {
    console.error(`computed.json build failed: ${e instanceof Error ? e.message : e}`);
    process.exitCode = 1;
  }
}
