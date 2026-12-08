#!/usr/bin/env node
// Screenshot at any viewport size, phone widths included, through the DevTools protocol.
// Edge and Chrome will not make a window narrower than about 500px, so --window-size cannot give
// a true 390px page; this script sets the viewport itself (Emulation.setDeviceMetricsOverride).
// Needs Node 22+ (global WebSocket) and Edge or Chrome. No dependencies.
//
//   node scripts/shot.mjs --url http://127.0.0.1:4319/demo/app.html --out docs/screenshots/app-mobile.png
//        [--width 390] [--height 844] [--wait 1500] [--scale 1] [--mobile] [--full]
//        [--theme light|dark] [--reduced-motion] [--browser path/to/msedge-or-chrome]
//
// --mobile     a phone: touch, (hover: none), (pointer: coarse), the mobile viewport rules
// --full       the whole page, not only the first screen
// --scale      device pixel ratio (2 for a sharp phone shot)
// --theme      sets data-theme on <html> before the shot (for pages without a theme switch)
// --wait       milliseconds after load and fonts before the shot
// The browser runs headless with its own temporary profile and is closed (only that process) at the end.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && i + 1 < args.length && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};
const flag = (name) => args.includes('--' + name);
const url = opt('url'), out = opt('out');
if (!url || !out) {
  console.error('usage: node scripts/shot.mjs --url <url> --out <file.png> [--width 390] [--height 844] [--wait 1500] [--scale 1] [--mobile] [--full] [--theme light|dark] [--reduced-motion] [--browser <path>]');
  process.exit(2);
}
if (typeof WebSocket !== 'function') {
  console.error('Node 22 or newer is needed (global WebSocket).');
  process.exit(2);
}
const width = +opt('width', 390), height = +opt('height', 844), wait = +opt('wait', 1500), scale = +opt('scale', 1);
const mobile = flag('mobile'), full = flag('full'), theme = opt('theme'), reducedMotion = flag('reduced-motion');

function findBrowser() {
  const given = opt('browser') || process.env.MAGIK_BROWSER;
  if (given) return given;
  const pf86 = process.env['ProgramFiles(x86)'], pf = process.env.ProgramFiles, local = process.env.LOCALAPPDATA;
  const candidates = [
    pf86 && join(pf86, 'Microsoft/Edge/Application/msedge.exe'),
    pf && join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    pf && join(pf, 'Google/Chrome/Application/chrome.exe'),
    pf86 && join(pf86, 'Google/Chrome/Application/chrome.exe'),
    local && join(local, 'Google/Chrome/Application/chrome.exe'),
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error('Edge or Chrome not found; pass --browser <path> or set MAGIK_BROWSER');
  return found;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'magik-shot-'));
const browser = spawn(findBrowser(), [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-breakpad',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'
], { stdio: 'ignore' });

let ws = null;
async function main() {
  // the browser writes its port to DevToolsActivePort in the profile once it listens
  let port = 0, path = '';
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100);
    try { [port, path] = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').trim().split('\n'); port = +port; } catch { /* not yet */ }
  }
  if (!port) throw new Error('the browser did not open a DevTools port');
  ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('DevTools socket failed')); });
  let seq = 0;
  const pending = new Map(), waiters = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
    } else if (msg.method) {
      waiters.slice().forEach((w) => { if (w.method === msg.method && w.session === msg.sessionId) { waiters.splice(waiters.indexOf(w), 1); w.resolve(msg.params); } });
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const once = (method, session) => new Promise((resolve) => waiters.push({ method, session, resolve }));

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, s);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile }, s);
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, s);
  if (reducedMotion) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s);
  const loaded = once('Page.loadEventFired', s);
  await send('Page.navigate', { url }, s);
  let timer = 0;
  await Promise.race([loaded, new Promise((r) => { timer = setTimeout(r, 20000); })]);
  clearTimeout(timer);
  const evaluate = (expression) => send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s);
  if (theme) await evaluate(`document.documentElement.setAttribute('data-theme', ${JSON.stringify(theme)})`);
  await evaluate('document.fonts ? document.fonts.ready.then(() => 1) : 1');
  await sleep(wait);
  const shot = { format: 'png' };
  if (full) {
    const { result } = await evaluate('JSON.stringify([document.documentElement.scrollWidth, document.documentElement.scrollHeight])');
    const [w, h] = JSON.parse(result.value);
    Object.assign(shot, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.max(w, width), height: h, scale: 1 } });
  }
  const { data } = await send('Page.captureScreenshot', shot, s);
  const file = resolve(out);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(data, 'base64'));
  console.log(`saved ${out} (${width}x${height}${full ? ', full page' : ''}${mobile ? ', mobile' : ''}${scale !== 1 ? ', @' + scale + 'x' : ''})`);
  await send('Browser.close').catch(() => {});
}

main().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(async () => {
  try { ws && ws.close(); } catch { /* closed */ }
  for (let i = 0; i < 30 && browser.exitCode === null; i++) await sleep(100);
  if (browser.exitCode === null) browser.kill();
  // the browser's crash handler can outlive it; it carries our unique profile path, so stop only that
  try {
    if (process.platform === 'win32') {
      const ps = `Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*${profile.replace(/'/g, "''")}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
      execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps], { stdio: 'ignore' });
    } else {
      execFileSync('pkill', ['-f', profile], { stdio: 'ignore' });
    }
  } catch { /* none left */ }
  for (let i = 0; i < 20; i++) {
    try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(150); }
  }
});
