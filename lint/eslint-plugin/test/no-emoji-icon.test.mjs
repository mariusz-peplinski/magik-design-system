import fs from 'node:fs';
import path from 'node:path';
import { errs, ruleTester, tsx } from './helpers.mjs';
import { PACKAGE_ROOT } from '../../data.mjs';
import rule from '../rules/no-emoji-icon.mjs';

// every glyph docs/ascii.md lists as covered must pass: read the list from the doc itself
const ascii = fs.readFileSync(path.join(PACKAGE_ROOT, 'docs', 'ascii.md'), 'utf8').split('\n');
const coveredLines = ascii.filter((l) => /^\s*[-|*]/.test(l) && !/do not use|Not in the font/i.test(l)).slice(0, 80).join(' ');
const covered = [...new Set(coveredLines.match(/`([^`]+)`/g)?.join('').replace(/`/g, '') ?? '')].join('');

ruleTester.run('magik/no-emoji-icon', rule, {
  valid: [
    tsx('const a = <p>Saved ✓ · 3 files → next…</p>;'),
    tsx('const a = <span aria-hidden>▪▪▪▫▫</span>;'),
    tsx('const frames = ["⣶", "⣾", "|", "←", "d", "▄▁▁", "···"];'),
    tsx('const a = <Kbd>⌘ K</Kbd>;'),
    tsx('const a = <small>© 2026 Acme™</small>;'),
    tsx('const a = <p>Zażółć gęślą jaźń – “quotes” — 日本語</p>;'),
    tsx(`const covered = ${JSON.stringify(covered)};`),
    tsx('const a = <pre>{"┌─┐\\n│ │\\n└─┘ ▖▗▘▝ ▁▂▃▄▅▆▇█ ⠁⠂⠄⡀"}</pre>;'),
    // logs and errors are not UI
    tsx('console.log("🚀 started");'),
    tsx('throw new Error("❌ bad input");'),
    // a class that only looks like an icon font
    tsx('const a = <div className="fab-menu-x fast" />;'),
  ],
  invalid: [
    tsx('const a = <h1>🚀 Launch</h1>;', { errors: [{ messageId: 'emoji', data: { value: '🚀', fix: 'no emoji has a Magik equivalent' } }] }),
    tsx('const a = <p>✅ Done</p>;', { errors: [{ messageId: 'emoji', data: { value: '✅', fix: 'write ✓ instead' } }] }),
    tsx('const a = <span>⚠️ Careful</span>;', { errors: errs('emoji') }),
    tsx('const a = <button aria-label="Close ✕">✕</button>;', { errors: errs('glyph', 2) }),
    tsx('const a = <span>More ⋯</span>;', { errors: [{ messageId: 'glyph', data: { value: '⋯', fix: 'write … instead' } }] }),
    tsx('const a = <div>░▒▓</div>;', { errors: errs('glyph', 3) }),
    tsx('const a = <Button glyph="✨">New</Button>;', { errors: errs('emoji') }),
    tsx('const STATUS_ICON = { ok: "✅", failed: "❌" };', { errors: errs('emoji', 2) }),
    tsx('const t = (n: number) => `${n} 🔥`;', { errors: errs('emoji') }),
    tsx('const a = <p>👨‍👩‍👧 family 🇵🇱 1️⃣</p>;', { errors: errs('emoji', 3) }),
    // icon fonts
    tsx('const a = <i className="fa fa-check" />;', { errors: errs('iconFont', 2) }),
    tsx('const a = <i className="bi bi-trash" />;', { errors: errs('iconFont', 2) }),
    tsx('const a = <span className="material-symbols-outlined">home</span>;', { errors: errs('iconFont') }),
    tsx('const on = true; const a = <i className={on ? "fa-solid fa-star" : "x"} />;', { errors: errs('iconFont', 2) }),
  ],
});
