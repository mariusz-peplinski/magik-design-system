// `magik audit` as a library: audit a page that a Playwright test already opened.
//
//   import { auditPage } from 'magik-design-system/audit';
//   test('settings page follows Magik', async ({ page }) => {
//     await page.goto('/settings');
//     for (const theme of ['dark-cool', 'light-cool', 'dark-warm', 'light-warm']) {
//       const { findings } = await auditPage(page, { theme });
//       expect(findings.filter((f) => f.severity === 'error')).toEqual([]);
//     }
//   });
//
// No Playwright import here: the caller's `page` is used as it is, so this works with
// `playwright` and with `@playwright/test`, in Chromium (the reference was measured there).
import { openData, PKG_ROOT } from '../data.mjs';
import { UsageError } from '../tokens.mjs';
import { checkCollection, groupFindings, referenceIndex, RULES } from './check.mjs';
import { applyThemeInPage, collectInPage, settleInPage, THEMES } from './collect.mjs';
import { readReference } from './reference.mjs';

export { applyThemeInPage, checkCollection, collectInPage, groupFindings, readReference, referenceIndex, RULES, settleInPage, THEMES };

/** The --mg-bg value a theme must produce: how a run tells that the theme really applied. */
export function expectedBg(data, theme) {
  return data.tokens().find((t) => t.name === '--mg-bg')?.values[theme] ?? null;
}

/** Wait for `wait`: a number of milliseconds, or a selector that must appear. */
export async function waitFor(page, wait, timeout = 30_000) {
  if (wait === undefined || wait === null || wait === '') return;
  if (/^\d+$/.test(String(wait))) await page.waitForTimeout(Number(wait));
  else await page.waitForSelector(String(wait), { timeout });
}

/** Network idle when the app gets there (long polling never does: then go on after `timeout`). */
export async function settleNetwork(page, timeout = 10_000) {
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {});
}

/**
 * Audit the page in one theme: set the theme (attributes on <html> and the localStorage keys
 * magik.theme / magik.temp), reload so the app starts in it, wait for network idle, fonts and
 * finite animations, then compare every rendered value with what Magik itself renders.
 * @param {import('playwright').Page} page an open page (any URL of the app)
 * @param {{ theme?: string, reload?: boolean, wait?: string | number, root?: string,
 *   data?: import('../data.mjs').Data, reference?: object, maxExamples?: number, settleMs?: number }} [options]
 *   theme     dark-cool (default), light-cool, dark-warm or light-warm
 *   reload    reload after setting the theme (default true; false when an init script set it before load)
 *   wait      a selector or milliseconds to wait for after the load
 *   root      the design-system package root (default: the package this file is in)
 * @returns {Promise<{ url: string, path: string, theme: string, viewport: string, elements: number,
 *   occurrences: object[], findings: object[] }>} findings: grouped, worst first (see `magik audit --json`)
 */
export async function auditPage(page, { theme = 'dark-cool', reload = true, wait, root = PKG_ROOT, data, reference, maxExamples = 3, settleMs = 1500 } = {}) {
  const d = data ?? openData(root);
  const ref = reference ?? readReference(d);
  if (!ref) throw new Error(`manifest/computed.json is missing from ${d.dir}: rebuild it with \`node tools/build/computed.mjs\` in the design-system repository.`);
  const spec = THEMES[theme];
  if (!spec) throw new UsageError(`Unknown theme "${theme}". Themes: ${Object.keys(THEMES).join(', ')}.`);
  if (reload) {
    await page.evaluate(applyThemeInPage, spec);
    await page.reload({ waitUntil: 'load' });
  }
  await settleNetwork(page);
  // again after the app's own scripts ran: an app that sets its theme on load must not win
  await page.evaluate(applyThemeInPage, spec);
  await waitFor(page, wait);
  await page.evaluate(settleInPage, settleMs);
  const col = await page.evaluate(collectInPage, { maxExamples });
  const size = page.viewportSize();
  const viewport = size ? `${size.width}x${size.height}` : 'unknown';
  const occurrences = checkCollection(col, referenceIndex(ref, theme), { data: d, expectedBg: expectedBg(d, theme) });
  return {
    url: col.url,
    path: col.path,
    theme,
    viewport,
    elements: col.elements,
    occurrences,
    findings: groupFindings([{ url: col.url, path: col.path, theme, viewport, findings: occurrences }], { maxExamples }),
  };
}
