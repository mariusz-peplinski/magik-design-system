// Parity between the React components and the canonical markup in demo/index.html.
//
// For every component, the stories tagged 'canonical' are rendered from the built Storybook and the
// component's demo block is loaded with JavaScript off. Both sides are reduced to the same set of
// tokens: mg-* classes, data-mg-* and aria-* attribute names, and role values. Any token on one
// side only is a difference, unless the stories meta allows it with a reason (see below).
// Exit code 1 on a difference.
//
//   npm run build:storybook && npm run parity
//   node scripts/react-parity.mjs Button Menu        only these components
//
// Configure it on the stories meta, in parameters.magik:
//   demo: '<block id>'            the demo block (default: the component name in lower case); or a list:
//                                 ['prose', { block: 'dense', whole: true }] (whole: the block has no stage)
//   examples: [0]                 which [data-demo-example] stages of the block count (default: all)
//   demoOnly: { token: reason }   tokens the demo block may have that the stories do not
//   reactOnly: { token: reason }  tokens the stories may have that the demo block does not
// Tokens read 'class:mg-x', 'attr:data-mg-x', 'attr:aria-x', 'role:x'. Mark a story 'canonical'
// only when its markup is in the demo block.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '..');
// MAGIK_STORYBOOK_STATIC: another build folder (agents working in parallel each build into their own).
const STATIC = process.env.MAGIK_STORYBOOK_STATIC ? resolve(process.env.MAGIK_STORYBOOK_STATIC) : join(ROOT, 'storybook-static');
const DEMO = join(ROOT, 'demo', 'index.html');


// Written by js/magik.js at run time, not part of the markup a component renders.
const RUNTIME_ATTRIBUTES = new Set(['data-mg-armed', 'data-mg-opened', 'data-mg-confirm-live']);

// Runs in the page: the token set of every element under the given roots.
function collectTokens({ selector, examples, runtime }) {
  let roots = [...document.querySelectorAll(selector)];
  if (examples) roots = roots.filter((_, i) => examples.includes(i));
  const tokens = new Set();
  for (const root of roots) {
    for (const el of root.querySelectorAll('*')) {
      for (const c of el.classList) if (c.startsWith('mg-')) tokens.add(`class:${c}`);
      for (const { name } of el.attributes) {
        if ((name.startsWith('data-mg-') || name.startsWith('aria-')) && !runtime.includes(name)) tokens.add(`attr:${name}`);
      }
      const role = el.getAttribute('role');
      if (role) tokens.add(`role:${role}`);
    }
  }
  return { count: roots.length, tokens: [...tokens].sort() };
}

function newestSourceChange(dir) {
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (entry.isFile()) newest = Math.max(newest, statSync(join(entry.parentPath, entry.name)).mtimeMs);
  }
  return newest;
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };
function serve(dir) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    const file = resolve(dir, `.${path.endsWith('/') ? `${path}index.html` : path}`);
    if (!file.startsWith(dir + sep)) return res.writeHead(403).end();
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

if (!existsSync(join(STATIC, 'index.json'))) {
  console.error('No built Storybook: run `npm run build:storybook` first.');
  process.exit(2);
}
if (newestSourceChange(join(ROOT, 'src')) > statSync(join(STATIC, 'index.json')).mtimeMs) {
  console.warn('! src/ changed after the last Storybook build; the result may be stale (npm run build:storybook).\n');
}

const only = process.argv.slice(2).map((name) => name.toLowerCase());
const index = JSON.parse(await readFile(join(STATIC, 'index.json'), 'utf8'));
const canonical = Object.values(index.entries).filter(
  (entry) => entry.type === 'story' && entry.tags?.includes('canonical'),
);

const server = await serve(STATIC);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
let failed = false;
try {
  // React side: render each canonical story and collect its tokens, grouped by demo block
  const page = await browser.newPage();
  const components = new Map(); // component name -> { block, stories, tokens }
  for (const entry of canonical) {
    const name = entry.title.split('/').at(-1);
    if (only.length && !only.includes(name.toLowerCase())) continue;
    await page.goto(`${base}/iframe.html?id=${entry.id}&viewMode=story`);
    await page.waitForFunction(() => document.querySelector('#storybook-root')?.firstElementChild);
    await page.waitForTimeout(150); // effects and the script's init
    const magik = await page.evaluate(
      () => window.__STORYBOOK_PREVIEW__?.currentRender?.story?.parameters?.magik ?? {},
    );
    const { tokens } = await page.evaluate(collectTokens, { selector: '#storybook-root', runtime: [...RUNTIME_ATTRIBUTES] });
    const item = components.get(name) ?? { block: magik.demo ?? name.toLowerCase(), config: magik, stories: [], tokens: new Set() };
    item.stories.push(entry.name);
    for (const t of tokens) item.tokens.add(t);
    components.set(name, item);
  }
  await page.close();

  // Demo side: the same tokens from demo/index.html, with JavaScript off
  const demo = await browser.newContext({ javaScriptEnabled: false });
  const demoPage = await demo.newPage();
  await demoPage.goto(pathToFileURL(DEMO).href);

  if (components.size === 0) {
    console.error(`No canonical stories${only.length ? ` for ${only.join(', ')}` : ''} in the built Storybook.`);
    failed = true;
  }
  for (const [name, { block, config, stories, tokens }] of components) {
    // demo: 'id' | ['id', { block: 'id', whole: true }]: several blocks, or a whole block that has
    // no [data-demo-example] stage of its own
    const blocks = (Array.isArray(block) ? block : [block]).map((b) => (typeof b === 'string' ? { block: b } : b));
    const selector = blocks.map((b) => (b.whole ? `#${b.block}` : `#${b.block} [data-demo-example]`)).join(', ');
    const label = blocks.map((b) => b.block).join(' + #');
    const demoSide = await demoPage.evaluate(collectTokens, {
      selector,
      examples: blocks.length === 1 ? config.examples : undefined,
      runtime: [],
    });
    console.log(`${name}  <->  demo #${label} (${demoSide.count} example${demoSide.count === 1 ? '' : 's'}; ${stories.length} canonical stories: ${stories.join(', ')})`);
    if (demoSide.count === 0) {
      console.log(`  x nothing matches ${selector} in demo/index.html`);
      failed = true;
      continue;
    }
    const demoTokens = new Set(demoSide.tokens);
    const reactOnly = [...tokens].filter((t) => !demoTokens.has(t)).sort();
    const demoOnly = [...demoTokens].filter((t) => !tokens.has(t)).sort();
    let differences = 0;
    for (const [side, list, allowed] of [
      ['React only', reactOnly, config.reactOnly ?? {}],
      ['demo only ', demoOnly, config.demoOnly ?? {}],
    ]) {
      for (const token of list) {
        if (allowed[token]) console.log(`  ~ ${side}  ${token}  (allowed: ${allowed[token]})`);
        else {
          console.log(`  x ${side}  ${token}`);
          differences++;
        }
      }
    }
    console.log(differences ? `  ${differences} difference(s)\n` : `  ok: ${tokens.size} tokens match\n`);
    if (differences) failed = true;
  }
  await demo.close();
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
