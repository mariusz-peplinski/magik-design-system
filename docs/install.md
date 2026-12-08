# Install

Plain CSS and one optional script. No build step, no dependencies, fonts included.

## Static site

Copy `magik.css`, `css/`, `fonts/` and (optionally) `js/` next to your pages, keeping the folder layout.

```html
<html lang="en" class="mg">
<head>
  <link rel="stylesheet" href="/magik/magik.css">
  <script src="/magik/js/magik.js"></script>
</head>
```

## Vite / React / Electron

Install from GitHub over HTTPS, pinned to a release tag:

```sh
npm i git+https://github.com/mariusz-peplinski/magik-design-system.git#v0.2.0
```

Do not use the `github:` shorthand (`npm i github:mariusz-peplinski/magik-design-system`): npm writes a `git+ssh://` URL into `package-lock.json`, and `npm ci` then fails on any machine or CI runner without SSH keys for GitHub.

```ts
// main.tsx
import 'magik-design-system/magik.css';
import 'magik-design-system';            // optional behaviours (window.Magik)
```

```html
<html lang="en" class="mg">
```

Fonts are bundled woff2 files referenced relatively from `fonts/fonts.css`, so nothing is fetched from a CDN (works offline and under a strict CSP).

Behaviours are delegated from `document`, so React-rendered markup works as soon as it is in the DOM. After rendering something that needs measuring or drawing (sliding indicators, ASCII, bars, spinners), call `Magik.init(element)`; it is idempotent.

TypeScript: the package ships `types/magik.d.ts`. It types `window.Magik` (optional, since the script may not have run) and the `magik:*` events, so `el.addEventListener('magik:select', (e) => e.detail.row)` is typed.

The demos ship with the package: open `node_modules/magik-design-system/demo/index.html` (components), `app.html` and `site.html` straight from disk.

### React and the sliding indicators

Tabs (`mg-tabs`), segmented controls (`mg-seg`) and the sidebar get one sliding indicator each. It re-measures on its own on the next animation frame after a click, key, `change` or `input` inside the group, after any change to `aria-selected`, `aria-current`, `checked`, `class` or `hidden` (or added and removed children), and when the group resizes or the fonts load. That covers a controlled component updated by the user.

When state changes without any of those, for example a controlled radio whose `checked` property is set from a store, or a group that was unmounted and mounted again, call `Magik.refresh()` after the render:

```tsx
useEffect(() => { window.Magik?.refresh(groupRef.current); }, [value]);
```

`Magik.refresh(root)` runs `init(root)` first, so it also sets up groups that are new. Without the script the groups still show the selection, drawn by CSS, just without the slide.

### Dialogs controlled by a framework

Render the `<dialog class="mg-dialog">` only while it should be open, open it on mount, and let it close itself:

```tsx
function Confirm({ onClose }: { onClose: (value: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) window.Magik ? window.Magik.dialog.open(d) : d.showModal();   // StrictMode runs this twice
    const done = () => onClose(d.returnValue);     // native close event: Escape, backdrop, form, Magik
    d.addEventListener('close', done);
    return () => d.removeEventListener('close', done);
  }, []);
  return (
    <dialog ref={ref} className="mg-dialog">
      <form method="dialog">
        <div className="mg-dialog__body">…</div>
        <div className="mg-dialog__footer">
          <button className="mg-btn mg-btn--secondary" value="cancel">Cancel</button>
          <button className="mg-btn mg-btn--primary" value="confirm">Confirm</button>
        </div>
      </form>
    </dialog>
  );
}
```

- To close it from code, call `Magik.dialog.close(dialog, value)` rather than `dialog.close()` or unmounting: it plays the fade, then fires the native `close` event, and your handler unmounts it.
- Do not drive it with `<dialog open>`: that opens it non-modally, without the backdrop, focus trap or fade.
- The dialog does not clip its content; the body scrolls when the content is tall, and a footer outside the body (as above) stays in view and may hold menus. Sizes: `mg-dialog--md` (560px), `mg-dialog--lg` (720px).

### Menus owned by a framework

`mg-menu__list` and `mg-menu__item` can be used on their own. If your framework already manages open state, focus and positioning (Radix, Headless UI, your own popover), put `class="mg-menu__list"` on its popup and `mg-menu__item` on its items and skip the `mg-menu` wrapper. Without `mg-menu` around it the script leaves the menu alone. Keep `role="menu"` / `role="menuitem"` from the library, and override `position` / `top` / `left` if the library positions the popup itself.

## Themes

| Attribute on `<html>` (or any subtree) | Result |
|---|---|
| none | dark, cool greys |
| `data-theme="light"` | light |
| `data-mg-temp="warm"` | warm greys |
| `data-mg-remember` | `magik.js` stores and restores the user's choice (`localStorage`: `magik.theme`, `magik.temp`) |

Load `magik.js` in `<head>` without `defer` when you use `data-mg-remember`, to avoid a flash. `prefers-color-scheme` is never read by the CSS; if you want to follow the OS, set `data-theme` yourself.

## Scope

- `class="mg"` on the root turns on the base layer (body font and colour, headings, links, selection, scrollbars). Without it you still get tokens and every `.mg-*` component, which is the way to adopt Magik gradually inside an existing app.
- Everything is prefixed: classes `mg-`, custom properties `--mg-`, events `magik:`. Nothing else leaks.

### With Tailwind / daisyUI

Magik's CSS is unlayered, so it wins over Tailwind v4's layered utilities on the same element. Prefer one of:

- use Magik components for the component and Tailwind utilities only for layout (`flex`, `grid`, `gap`, spacing), or
- import Magik into a layer below utilities: `@import "magik-design-system/magik.css" layer(components);`

Map the framework's theme to tokens instead of the other way round (for example daisyUI `--color-base-100: var(--mg-bg)`), and remove the framework's component classes (`btn`, `input`, `card`, `badge`) as you replace them.

## Script API

```js
Magik.init(root)                       // (re)initialise inside root
Magik.refresh(root)                    // init, then re-measure sliding indicators (framework state)
Magik.toast('Saved', 'ok')             // tones: ok, warn, error, info
Magik.theme.get()                      // { theme, temp }
Magik.theme.set({ theme: 'light', temp: 'cool' })
Magik.theme.toggle()
Magik.dialog.open('#id'); Magik.dialog.close('#id')
```

| Attribute | Does |
|---|---|
| `data-mg-set-theme="light\|dark\|toggle"`, `data-mg-set-temp="cool\|warm\|toggle"` | theme buttons (get `aria-pressed`) |
| `data-mg-open="#id"`, `data-mg-close`, `data-mg-backdrop="static"` | open/close a `<dialog class="mg-dialog">` or `mg-palette` |
| `data-mg-hotkey="mod+k"` | click the element on that shortcut |
| `data-mg-command`, `data-mg-label` | command palette options (filter ignores diacritics) |
| `data-mg-select` | table row selection with click and arrow keys |
| `data-mg-toast="text"`, `data-mg-toast-tone` | show a toast on click |
| `data-mg-copy="#id\|text"` | copy to clipboard |
| `data-mg-step="-1\|1"` | on a button in `.mg-stepper`: step its number input (respects `min`, `max`, `step`), then fire `input` and `change` |
| `data-mg-indicator="off"` | disable the sliding indicator on a tab list / segmented control / sidebar |
| `data-mg-ascii="field\|plate\|trace"` | ASCII renderers (`data-mg-cells`, `data-mg-fps`, `data-mg-speed`, `data-mg-seed`, `data-mg-rows`, `data-mg-live`) |
| `data-mg-bar="64"`, `data-mg-spark="1,4,2"`, `data-mg-blockchart="…"` | character bar, sparkline, block chart |
| `data-mg-frames`, `data-mg-interval`, `data-mg-paused` | spinner |
| `data-mg-reg` | add registration `+` marks to a framed element |

Events (bubbling): `magik:theme`, `magik:tabchange`, `magik:select`, `magik:command`, `magik:toggle`, `magik:open`.

Without the script everything still renders and works, except opening dialogs, filtering the palette and drawing the animated ASCII pieces.

## Tokens outside CSS

`tokens/tokens.json` is generated from `css/tokens.css` (`npm run tokens`) and holds every token per theme, for Electron main-process colours, canvas drawing, or other tooling. Constants are under `constant`, colours under `theme["dark-cool" | "light-cool" | "dark-warm" | "light-warm"]`, keys without the leading `--`.

```js
// Electron main process (CommonJS)
const tokens = require('magik-design-system/tokens/tokens.json');
const t = tokens.theme['dark-cool'];
new BrowserWindow({ backgroundColor: t['mg-bg'] });   // no white flash before the CSS loads
```

In ES modules use `import tokens from 'magik-design-system/tokens/tokens.json' with { type: 'json' };` (Node) or a plain import (Vite). The older path `magik-design-system/tokens.json` still works.
