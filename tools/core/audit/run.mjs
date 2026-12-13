// `magik audit <url…>`: open each route in Chromium in every theme (and viewport), audit it with
// auditPage, optionally screenshot it and run axe. Playwright comes from the consumer project.
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PKG_ROOT } from '../data.mjs';
import { projectRoot } from '../gap.mjs';
import { UsageError } from '../tokens.mjs';
import { EnvironmentError, launchChromium, loadPlaywright, resolveFrom } from './browser.mjs';
import { applyThemeInPage } from './collect.mjs';
import { auditPage, THEMES } from './index.mjs';
import { readReference } from './reference.mjs';
import { serveStatic } from './serve.mjs';

/** "1280x800" -> { width, height }. */
export function parseViewport(text) {
  const m = /^(\d{2,5})x(\d{2,5})$/.exec(String(text).trim());
  if (!m) throw new UsageError(`--viewport takes WIDTHxHEIGHT, like 1280x800 (not "${text}").`);
  return { width: Number(m[1]), height: Number(m[2]) };
}

/**
 * Append a route to a base URL's path: base http://h/app + /settings -> http://h/app/settings.
 * The route's own ?query and #hash replace the base's (hash routers: /#/settings).
 */
export function withRoute(base, route) {
  const u = new URL(base);
  const m = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(route.startsWith('/') ? route : `/${route}`);
  u.pathname = u.pathname.replace(/\/$/, '') + m[1];
  if (m[2] !== undefined) u.search = m[2];
  if (m[3] !== undefined) u.hash = m[3];
  return u.href;
}

/** A deterministic screenshot name: route path, theme, viewport (and the target's index when several). */
export function screenshotName(path, theme, viewport, prefix = '') {
  const slug = path.replace(/^\/+|\/+$/g, '').replace(/[^\w.-]+/g, '-') || 'root';
  return `${prefix}${slug}__${theme}__${viewport}.png`;
}

/** axe, from @axe-core/playwright or else plain axe-core, resolved from the project; null when neither. */
async function loadAxe(project) {
  const dirs = [project, PKG_ROOT];
  const pw = resolveFrom(dirs, '@axe-core/playwright');
  if (pw) {
    const mod = await import(pathToFileURL(pw).href);
    const AxeBuilder = mod.AxeBuilder ?? mod.default?.default ?? mod.default;
    return { from: '@axe-core/playwright', run: async (page) => (await new AxeBuilder({ page }).exclude('[data-magik-audit-ignore]').analyze()).violations };
  }
  const core = resolveFrom(dirs, 'axe-core');
  if (core) {
    const min = join(dirname(core), 'axe.min.js');
    const source = readFileSync(existsSync(min) ? min : core, 'utf8');
    return {
      from: 'axe-core',
      run: async (page) => {
        await page.evaluate(source);
        return page.evaluate(() => window.axe.run({ exclude: [['[data-magik-audit-ignore]']] }, { resultTypes: ['violations'] }).then((r) => r.violations));
      },
    };
  }
  return null;
}

/** axe violations as audit occurrences (critical and serious are errors). */
function axeFindings(violations) {
  return violations.map((v) => ({
    rule: `axe/${v.id}`,
    severity: v.impact === 'critical' || v.impact === 'serious' ? 'error' : 'warning',
    property: 'axe',
    value: v.id,
    count: v.nodes.length,
    impact: v.impact,
    help: v.help,
    examples: v.nodes.slice(0, 3).map((n) => ({ selector: [].concat(n.target).join(' '), classes: [], inline: false })),
    fix: `${v.help} (${v.helpUrl})`,
    ruleIds: v.id === 'color-contrast' ? ['fixed.accessibility.text-contrast-4-5-1'] : [],
  }));
}

/**
 * Resolve the targets: URLs as they are; an existing folder or file is served on a random port.
 * @returns {Promise<{ bases: string[], servers: { close(): Promise<void> }[] }>}
 */
async function resolveTargets(targets, cwd) {
  const bases = [];
  const servers = [];
  for (const t of targets) {
    if (/^https?:\/\//i.test(t)) {
      bases.push(t);
      continue;
    }
    const p = resolve(cwd, t);
    if (!existsSync(p)) throw new UsageError(`"${t}" is neither an http(s) URL nor a file or folder.`);
    // a folder is the web root (a built site); a file is served from its project root, so the
    // relative links of a page (../magik.css) keep working
    const isDir = statSync(p).isDirectory();
    const dir = isDir ? p : projectRoot(dirname(p));
    let server = servers.find((x) => x.dir === dir);
    if (!server) {
      server = { dir, ...(await serveStatic(dir, { spa: isDir })) };
      servers.push(server);
    }
    bases.push(isDir ? server.url : server.url + relative(dir, p).split(sep).map(encodeURIComponent).join('/'));
  }
  return { bases, servers };
}

/**
 * @param {{ targets: string[], cwd: string, project: string, data: import('../data.mjs').Data, themes: string[],
 *   routes?: string[], viewports: { width: number, height: number }[], wait?: string, screenshots?: string,
 *   axe?: boolean, maxExamples?: number, log?: (s: string) => void }} options
 */
export async function runAudit({ targets, cwd, project, data, themes, routes, viewports, wait, screenshots, axe = false, maxExamples = 3, log = () => {} }) {
  const reference = readReference(data);
  if (!reference) throw new EnvironmentError(`manifest/computed.json is missing from ${data.dir}: in the design-system repository run \`node tools/build/computed.mjs\`.`);
  const notes = [];
  if (reference.package?.version !== data.pkg().version) notes.push(`manifest/computed.json was built for ${reference.package?.version}, the package is ${data.pkg().version}: rebuild it.`);
  const { chromium, from } = await loadPlaywright(project);
  const axeRunner = axe ? await loadAxe(project) : null;
  if (axe && !axeRunner) notes.push('--axe: neither @axe-core/playwright nor axe-core is installed in the project; accessibility checks skipped (npm i -D @axe-core/playwright).');
  if (axeRunner) notes.push(`--axe: ${axeRunner.from}`);
  const { bases, servers } = await resolveTargets(targets, cwd);
  const urls = bases.flatMap((b, i) => (routes?.length ? routes.map((r) => ({ url: withRoute(b, r), target: i })) : [{ url: b, target: i }]));
  if (screenshots) mkdirSync(resolve(cwd, screenshots), { recursive: true });
  const browser = await launchChromium(chromium);
  const runs = [];
  try {
    for (const theme of themes) {
      for (const vp of viewports) {
        const context = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' });
        await context.addInitScript(applyThemeInPage, THEMES[theme]);
        const page = await context.newPage();
        for (const { url, target } of urls) {
          const t0 = Date.now();
          let response;
          try {
            response = await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
          } catch (e) {
            throw new EnvironmentError(`Cannot open ${url}: ${(e instanceof Error ? e.message : String(e)).split('\n')[0]}`);
          }
          // an error page is not the app: auditing it would report (and let a baseline accept) its look
          if (response && response.status() >= 400) throw new EnvironmentError(`${url} answered HTTP ${response.status()}: check the URL and --routes.`);
          const r = await auditPage(page, { theme, reload: false, wait, data, reference, maxExamples });
          const findings = [...r.occurrences];
          if (axeRunner) findings.push(...axeFindings(await axeRunner.run(page)));
          let shot = null;
          if (screenshots) {
            shot = join(resolve(cwd, screenshots), screenshotName(r.path, theme, r.viewport, bases.length > 1 ? `${target + 1}-` : ''));
            await page.screenshot({ path: shot, fullPage: true });
          }
          const ms = Date.now() - t0;
          runs.push({ url, path: r.path, theme, viewport: r.viewport, elements: r.elements, ms, screenshot: shot, findings });
          log(`${theme} ${r.viewport} ${url}: ${r.elements} elements, ${findings.length} finding groups, ${ms} ms`);
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    for (const s of servers) await s.close();
  }
  return { runs, notes, playwright: from };
}
