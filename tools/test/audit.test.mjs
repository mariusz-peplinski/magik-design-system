// `magik audit`: the pure parts (colours, reference, baseline, CLI arguments) always; the browser
// proofs when Playwright and its Chromium are installed (skipped otherwise, with the reason):
// the design system's own pages are clean in every theme, the bad fixture reports each seeded
// violation in the themes it occurs in, the good fixture (with its invisible decoys) is clean,
// the page-level checks fire alone, and a baseline round trip lets only new findings fail.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { openData } from '../core/data.mjs';
import { applyBaseline, baselineKey, entriesOf } from '../core/audit/baseline.mjs';
import { EnvironmentError, launchChromium, loadPlaywright } from '../core/audit/browser.mjs';
import { BY_ROLE, groupFindings } from '../core/audit/check.mjs';
import { canonicalColor, canonicalizeColorsIn } from '../core/audit/color.mjs';
import { applyThemeInPage, auditPage, readReference, THEMES } from '../core/audit/index.mjs';
import { layers, normalize } from '../core/audit/reference.mjs';
import { parseViewport, screenshotName, withRoute } from '../core/audit/run.mjs';
import { serveStatic } from '../core/audit/serve.mjs';
import { REPO, runCli, tempDir } from './helpers.mjs';

const ALL = ['dark-cool', 'light-cool', 'dark-warm', 'light-warm'];
const data = openData(REPO);
const reference = readReference(data);

describe('audit: pure parts', () => {
  test('computed colours become sRGB hex, alpha kept, transparent recognised', () => {
    assert.equal(canonicalColor('rgb(255, 0, 102)'), '#ff0066');
    assert.equal(canonicalColor('rgba(118, 118, 118, 0.3)'), '#7676764d');
    assert.equal(canonicalColor('oklab(0.948439 -0.000880957 -0.00445288 / 0.09)'), '#eceef117');
    assert.equal(canonicalColor('oklab(0.638764 0.251115 0.0465924 / 0.16)'), '#ff006629');
    assert.equal(canonicalColor('color(srgb 1 0 0.4)'), '#ff0066');
    assert.equal(canonicalColor('rgba(0, 0, 0, 0)'), 'transparent');
    assert.equal(canonicalizeColorsIn('rgba(0, 0, 0, 0.4) 0px 4px 12px 0px'), '#00000066 0px 4px 12px 0px');
    assert.deepEqual(layers('linear-gradient(90deg, red, blue), url("a,b.png")'), ['linear-gradient(90deg, red, blue)', 'url("a,b.png")']);
    assert.equal(normalize('border-color', 'rgb(236, 238, 241)'), '#eceef1');
  });

  test('manifest/computed.json: every theme, every group, sorted, built for this version', () => {
    assert.ok(reference, 'manifest/computed.json exists (node tools/build/computed.mjs)');
    assert.equal(reference.package.version, data.pkg().version);
    assert.deepEqual(Object.keys(reference.themes), data.themes());
    for (const t of Object.values(reference.themes)) {
      assert.ok(t.color.length > 40 && t.fontSize.length > 10 && t.radius.length >= 3);
      assert.deepEqual(t.color, [...t.color].sort());
      assert.deepEqual(t.boxShadow, [], 'Magik draws no shadows');
      for (const c of t.color) assert.match(c, /^#[0-9a-f]{6}([0-9a-f]{2})?$/);
    }
    assert.ok(reference.fonts.includes('IBM Plex Sans') && reference.fonts.includes('Source Code Pro'));
    assert.ok(reference.fluidFontSizes.some((f) => f.token === '--mg-text-display'));
  });

  test('baseline: keys ignore selectors and counts; entries no longer seen are reported as fixed', () => {
    const runs = [
      { theme: 'dark-cool', path: '/a', findings: [{ rule: 'color', property: 'color', value: '#123456', count: 3, examples: [{ selector: 'p.x' }] }] },
      { theme: 'light-cool', path: '/a', findings: [{ rule: 'radius', property: 'border-radius', value: '12px', count: 1 }] },
    ];
    const entries = entriesOf(runs);
    assert.deepEqual(entries.map((e) => Object.keys(e).sort()), [['path', 'property', 'rule', 'theme', 'value'], ['path', 'property', 'rule', 'theme', 'value']]);
    const stale = { rule: 'shadow', property: 'box-shadow', value: 'x', theme: 'dark-cool', path: '/a' };
    const applied = applyBaseline(runs, [entries[0], stale]);
    assert.equal(applied.known, 1);
    assert.equal(applied.runs[0].findings.length, 0);
    assert.equal(applied.runs[1].findings.length, 1);
    assert.deepEqual(applied.fixed.map(baselineKey), [baselineKey(stale)]);
  });

  test('grouped colour advice: one close token in every theme, else choose by role', () => {
    const occ = (name, deltaE) => ({ rule: 'color', severity: 'error', property: 'color', value: '#3a3a3a', count: 1, examples: [], token: { name, deltaE }, fix: 'x' });
    const run = (theme, f) => ({ url: 'u', path: '/', theme, viewport: '1x1', findings: [f] });
    assert.equal(groupFindings([run('dark-cool', occ('--mg-a', 2)), run('dark-warm', occ('--mg-a', 3.5))])[0].fix, 'use var(--mg-a) (ΔE 3.5)');
    assert.equal(groupFindings([run('dark-cool', occ('--mg-a', 2)), run('light-cool', occ('--mg-b', 2))])[0].fix, BY_ROLE, 'themes disagree');
    assert.equal(groupFindings([run('dark-cool', occ('--mg-a', 14))])[0].fix, BY_ROLE, 'too far');
  });

  test('arguments: viewport, routes, screenshot names', () => {
    assert.deepEqual(parseViewport('390x844'), { width: 390, height: 844 });
    assert.throws(() => parseViewport('big'), /WIDTHxHEIGHT/);
    assert.equal(withRoute('http://h:1/app/', '/settings'), 'http://h:1/app/settings');
    assert.equal(withRoute('http://h:1', 'x'), 'http://h:1/x');
    assert.equal(withRoute('http://h/', '/#/settings'), 'http://h/#/settings');
    assert.equal(withRoute('http://h/sb/', '/iframe.html?id=button--primary&viewMode=story'), 'http://h/sb/iframe.html?id=button--primary&viewMode=story');
    assert.equal(screenshotName('/', 'dark-cool', '1280x800'), 'root__dark-cool__1280x800.png');
    assert.equal(screenshotName('/a/b.html', 'light-warm', '390x844', '2-'), '2-a-b.html__light-warm__390x844.png');
  });

  test('no Playwright in the project (and no fallback): an environment error with the install command', async (t) => {
    const dir = tempDir(t, 'magik-audit-');
    await assert.rejects(loadPlaywright(dir, { fallback: [] }), (e) => e instanceof EnvironmentError && /npm i -D playwright/.test(e.message));
  });

  test('usage errors exit 2 before a browser starts', async () => {
    assert.equal((await runCli(['audit'], { root: REPO })).code, 2);
    assert.equal((await runCli(['audit', 'demo/index.html', '--themes', 'dark-cold'], { root: REPO })).code, 2);
    assert.equal((await runCli(['audit', 'no/such/folder'], { root: REPO })).code, 2);
    assert.equal((await runCli(['audit', 'demo/index.html', '--update-baseline'], { root: REPO })).code, 2);
  });
});

// ---- in Chromium -------------------------------------------------------------------------------

let chromium = null;
// MAGIK_TEST_SKIP_BROWSER=1 skips the ~25 s of browser proofs (a quick local run)
let skip = process.env.MAGIK_TEST_SKIP_BROWSER ? 'MAGIK_TEST_SKIP_BROWSER is set' : false;
if (!skip) try {
  ({ chromium } = await loadPlaywright(REPO));
  const probe = await launchChromium(chromium);
  await probe.close();
} catch (e) {
  skip = `Playwright with Chromium is not available: ${e instanceof Error ? e.message.split('\n')[0] : e}`;
}

describe('audit in Chromium', { skip }, () => {
  let browser;
  let server;
  before(async () => {
    browser = await launchChromium(chromium);
    server = await serveStatic(REPO);
  });
  after(async () => {
    await browser?.close();
    await server?.close();
  });

  /** auditPage of one page in each theme (one context per theme, the theme set before load). */
  async function auditAll(path, themes = ALL) {
    const out = {};
    for (const theme of themes) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
      await context.addInitScript(applyThemeInPage, THEMES[theme]);
      const page = await context.newPage();
      await page.goto(server.url + path);
      out[theme] = await auditPage(page, { theme, reload: false, data, reference });
      await context.close();
    }
    return out;
  }
  const summary = (r) => r.occurrences.map((f) => `${f.rule} ${f.property} ${f.value}`);

  test('proof 1: the design system pages render nothing outside the reference, in every theme', async () => {
    for (const page of ['demo/index.html', 'demo/app.html', 'demo/site.html']) {
      const runs = await auditAll(page);
      for (const theme of ALL) assert.deepEqual(summary(runs[theme]), [], `${page} ${theme}`);
    }
  });

  test('proof 2: every seeded violation of the bad fixture, in the themes it occurs in', async () => {
    const runs = await auditAll('tools/test/fixtures/audit/bad.html');
    const has = (theme, rule, property, value) => runs[theme].occurrences.find((f) => f.rule === rule && f.property === property && (value === undefined || f.value === value));
    for (const theme of ALL) {
      const r = runs[theme];
      const inline = has(theme, 'color', 'color', '#e01e5a');
      assert.ok(inline?.examples.some((e) => e.inline && e.selector === 'p#inline-hex'), `1 inline hex (${theme})`);
      assert.ok(has(theme, 'color', 'background-color', '#2b6cb0')?.examples.some((e) => e.classes.includes('note-warn')), `2 dynamic class colour (${theme})`);
      assert.equal(has(theme, 'unknown-class', 'class', 'mg-fancy-card')?.nearest, 'mg-card', `3 invented class (${theme})`);
      assert.ok(has(theme, 'gradient', 'background-image', 'linear-gradient(90deg, #ff0066, #6633ff)'), `4 gradient (${theme})`);
      const radius = has(theme, 'radius', 'border-radius', '12px');
      assert.ok(radius?.ruleIds.includes('forbidden.pills-fully-round-avatars'), `5 radius (${theme})`);
      assert.ok(has(theme, 'shadow', 'box-shadow', '#00000066 0px 4px 12px 0px'), `6 shadow (${theme})`);
      assert.ok(has(theme, 'font-family', 'font-family', '"Fancy Display", Georgia, serif') && has(theme, 'font-loaded', 'font', 'Fancy Display'), `7 font (${theme})`);
      const raw = has(theme, 'raw-element', 'button');
      assert.equal(raw?.severity, 'warning', `8 raw button (${theme})`);
      assert.equal(raw.component, 'Button');
      assert.ok(has(theme, 'color', 'color', '#3a3a3a'), `9 low-contrast grey (${theme})`);
      assert.equal(Boolean(has(theme, 'color', 'color', '#ff8800')), theme.startsWith('light'), `10 light-only colour (${theme})`);
      // extras: an alpha colour is its own value; a shadow root is walked; the ignored subtree is not
      assert.ok(has(theme, 'color', 'background-color', '#ff880080'), `alpha (${theme})`);
      assert.ok(has(theme, 'color', 'color', '#123456')?.examples.some((e) => e.selector === 'fancy-note#shadow-host >>> p.inner'), `shadow root (${theme})`);
      assert.ok(!has(theme, 'color', 'color', '#00ff00'), `ignored subtree (${theme})`);
      assert.ok(has(theme, 'filter', 'backdrop-filter', 'blur(8px)'), `glass (${theme})`);
      assert.ok(has(theme, 'filter', 'backdrop-filter', 'blur(4px)')?.examples.some((e) => e.selector === 'dialog#blur-dialog::backdrop'), `blurred ::backdrop (${theme})`);
      assert.ok(has(theme, 'shadow', 'text-shadow', '#ff0066 0px 0px 6px'), `glow (${theme})`);
      assert.equal(has(theme, 'color', 'color', '#e01e5a').fix, 'use var(--mg-accent-600)', `a close token is the fix (${theme})`);
      for (const f of r.occurrences.filter((o) => o.rule === 'color')) assert.ok(f.ruleIds.includes('fixed.colour.all-colour-comes-from-tokens'));
    }
  });

  test('proof 3: the good fixture is clean, its hidden, invisible and ignored decoys included', async () => {
    const runs = await auditAll('tools/test/fixtures/audit/good.html');
    for (const theme of ALL) assert.deepEqual(summary(runs[theme]), [], theme);
  });

  test('page-level checks: no root class, no stylesheet, no script', async () => {
    const [noRoot, noCss, noScript] = [
      await auditAll('tools/test/fixtures/audit/no-root.html', ['dark-cool']),
      await auditAll('tools/test/fixtures/audit/no-css.html', ['dark-cool']),
      await auditAll('tools/test/fixtures/audit/no-script.html', ['light-warm']),
    ];
    assert.equal(noRoot['dark-cool'].findings[0].rule, 'root-class', 'the cause sorts before its consequences');
    assert.deepEqual(summary(noCss['dark-cool']), ['stylesheet --mg-accent unset']);
    assert.deepEqual(noCss['dark-cool'].occurrences[0].ruleIds, ['fixed.colour.all-colour-comes-from-tokens']);
    assert.deepEqual(summary(noScript['light-warm']), ['script window.Magik undefined']);
    assert.equal(noScript['light-warm'].occurrences[0].severity, 'warning');
  });

  test('auditPage sets the theme itself (reload), light then dark again', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    await page.goto(server.url + 'tools/test/fixtures/audit/good.html');
    for (const theme of ['light-warm', 'dark-cool', 'light-cool', 'dark-warm']) {
      const r = await auditPage(page, { theme, data, reference });
      assert.deepEqual(summary(r), [], theme);
    }
    await page.close();
  });

  test('proof 4: baseline round trip through the CLI; an HTTP error page is exit 2', async (t) => {
    const file = join(tempDir(t, 'magik-audit-'), 'baseline.json');
    const bad = 'tools/test/fixtures/audit/bad.html';
    const write = await runCli(['audit', bad, '--themes', 'dark-cool', '--baseline', file, '--update-baseline', '--json'], { root: REPO });
    assert.equal(write.code, 0, write.stderr);
    const entries = JSON.parse(readFileSync(file, 'utf8')).entries;
    assert.ok(entries.length >= 12 && entries.every((e) => e.theme === 'dark-cool'));
    const same = await runCli(['audit', bad, '--themes', 'dark-cool', '--baseline', file, '--json'], { root: REPO });
    assert.equal(same.code, 0, same.stdout);
    assert.equal(same.json().summary.baselined, entries.length);
    const wider = await runCli(['audit', bad, '--themes', 'dark-cool,light-cool', '--baseline', file, '--json'], { root: REPO });
    assert.equal(wider.code, 1);
    const j = wider.json();
    assert.ok(j.findings.length > 0 && j.findings.every((f) => f.themes.join() === 'light-cool'), 'only the new theme fails');
    assert.deepEqual(Object.keys(j).sort(), ['baseline', 'findings', 'notes', 'ok', 'package', 'runs', 'summary', 'truncated', 'version']);
    const missing = await runCli(['audit', 'tools/test/fixtures/audit/not-there.html'], { root: REPO });
    assert.equal(missing.code, 2);
    assert.ok(existsSync(file));
  });
});
