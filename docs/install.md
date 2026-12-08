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

```sh
npm i github:mariusz-peplinski/magik-design-system
```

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
| `data-mg-indicator="off"` | disable the sliding indicator on a tab list / segmented control / sidebar |
| `data-mg-ascii="field\|plate\|trace"` | ASCII renderers (`data-mg-cells`, `data-mg-fps`, `data-mg-speed`, `data-mg-seed`, `data-mg-rows`, `data-mg-live`) |
| `data-mg-bar="64"`, `data-mg-spark="1,4,2"`, `data-mg-blockchart="…"` | character bar, sparkline, block chart |
| `data-mg-frames`, `data-mg-interval`, `data-mg-paused` | spinner |
| `data-mg-reg` | add registration `+` marks to a framed element |

Events (bubbling): `magik:theme`, `magik:tabchange`, `magik:select`, `magik:command`, `magik:toggle`, `magik:open`.

Without the script everything still renders and works, except opening dialogs, filtering the palette and drawing the animated ASCII pieces.

## Tokens outside CSS

`tokens/tokens.json` is generated from `css/tokens.css` (`npm run tokens`) and holds every token per theme, for Electron main-process colours, canvas drawing, or other tooling.
