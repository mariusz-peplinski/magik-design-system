# ^ magik design system

Monochrome, dark first, one accent, ASCII for ornament. Plain CSS and one small script. No build step.

![App example, dark](docs/screenshots/app-dark.png)

![Site example, dark](docs/screenshots/site-dark.png)

| Light | Narrow |
|---|---|
| ![App example, light](docs/screenshots/app-light.png) | ![App example at 390px](docs/screenshots/app-mobile.png) |

## Use

```sh
npm i git+https://github.com/mariusz-peplinski/magik-design-system.git#v0.4.0
```

```ts
import 'magik-design-system/dist/magik.css'; // one flat file, for any bundler
import 'magik-design-system'; // optional behaviours
```

```html
<html class="mg">                      <!-- dark, cool greys -->
<html class="mg" data-theme="light">
<html class="mg" data-mg-temp="warm">
```

Static site: copy `magik.css`, `css/`, `fonts/`, `js/` and `LICENSE`, and link `magik.css`, or copy `dist/` too and link `dist/magik.min.css`, one minified file. More in [docs/install.md](docs/install.md).

## Look

```sh
npm run demo   # http://127.0.0.1:4319/demo/
```

Live: [components](https://mariusz-peplinski.github.io/magik-design-system/demo/) · [app screen](https://mariusz-peplinski.github.io/magik-design-system/demo/app.html) · [site page](https://mariusz-peplinski.github.io/magik-design-system/demo/site.html) · [specimen archive](https://mariusz-peplinski.github.io/magik-design-system/archive/specimens/)

![Colour tokens](docs/screenshots/c-colour.png)

```html
<button class="mg-btn mg-btn--primary">New task</button>
<button class="mg-btn mg-btn--secondary">Pause</button>
<button class="mg-btn mg-btn--danger"><span class="mg-btn__glyph">×</span>Abort run</button>
```

![Buttons](docs/screenshots/c-buttons.png)

```html
<span class="mg-status mg-status--run"><span class="mg-status__glyph mg-spinner">⣶</span>Running</span>
<span class="mg-bar" data-mg-bar="64" data-mg-cells="24"></span>
<header class="mg-rule"><h2 class="mg-rule__label">Changelog</h2><span class="mg-rule__line"></span></header>
```

![Character bars](docs/screenshots/c-bars.png)

```html
<div class="mg-ascii mg-ascii--field" data-mg-ascii="field" aria-hidden="true"></div>
```

![ASCII field](docs/screenshots/c-field.png)

## Rules, short

- Primary action is inverse ink. The accent `#ff0066` only says "look here".
- Status is a glyph and a word in a palette colour. Never the accent.
- Depth is surface tone and a 1px line. No shadows, gradients or blur.
- Corners 3px and 4px. No pills.
- Sans speaks, Mono measures.
- ASCII is the ornament.

## Docs

| | |
|---|---|
| [AGENTS.md](AGENTS.md) | entry point for coding agents |
| [docs/guidelines.md](docs/guidelines.md) | fixed, adjustable, forbidden |
| [docs/components.md](docs/components.md) | every component with markup |
| [docs/ascii.md](docs/ascii.md) | building ASCII figures and animation |
| [docs/install.md](docs/install.md) | install, themes, script API |
| [docs/philosophy.md](docs/philosophy.md) | why it looks like this |
| [tokens/tokens.json](tokens/tokens.json) | tokens for tooling |
| [archive/specimens](archive/specimens) | the seven variants this was chosen from |

MIT, including the Magik Glyphs face. IBM Plex Sans is bundled under the SIL Open Font License ([fonts/OFL.txt](fonts/OFL.txt)), Source Code Pro too ([fonts/OFL-SourceCodePro.txt](fonts/OFL-SourceCodePro.txt), unmodified, Reserved Font Name "Source"), and so is the ornament face, [Old English Gothic Pixel PL](https://github.com/mariusz-peplinski/old-english-gothic-pixel-pl) ([fonts/OFL-OldEnglishGothicPixelPL.txt](fonts/OFL-OldEnglishGothicPixelPL.txt)).
