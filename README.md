# ^ magik design system

Monochrome, dark first, one accent, ASCII for ornament. Plain CSS, one small script, and typed React components over them. Prepared for AI coding agents: they can look it up, and what they write gets checked.

What makes a coding agent follow a design system, tested on Magik: [the article](https://cyrkumfleks.pl/en/articles/coding-agents-design-system/) ([po polsku](https://cyrkumfleks.pl/artykuly/agenci-ai-design-system/)), [the full report](https://cyrkumfleks.pl/en/reports/coding-agent-design-system/), [the session records](https://github.com/mariusz-peplinski/magik-agent-evals).

![App example, dark](docs/screenshots/app-dark.png)

![Site example, dark](docs/screenshots/site-dark.png)

| Light | Narrow |
|---|---|
| ![App example, light](docs/screenshots/app-light.png) | ![App example at 390px](docs/screenshots/app-mobile.png) |

## Use

```sh
npm i git+https://github.com/mariusz-peplinski/magik-design-system.git#v0.6.1
```

```tsx
import 'magik-design-system/dist/magik.css'; // one flat file, for any bundler
import 'magik-design-system'; // optional behaviours
import { Button, Dialog, Status } from 'magik-design-system/react'; // 70 components
```

```html
<html class="mg">                      <!-- dark, cool greys -->
<html class="mg" data-theme="light">
<html class="mg" data-mg-temp="warm">
```

React is optional (a peer dependency, 18 or later). Without it the classes below are the interface; the plain CSS line without the React and agent tooling is [magik-css](https://github.com/mariusz-peplinski/magik-css).

Static site: copy `magik.css`, `css/`, `fonts/`, `js/` and `LICENSE`, and link `magik.css`, or copy `dist/` too and link `dist/magik.min.css`, one minified file. More in [docs/install.md](docs/install.md).

## For agents

No model has Magik in its training data, so an agent left alone invents props, classes and tokens. The package ships the lookups and the checks against that. Installing it is not enough: an agent treats the rules of a package as information and the rules in the project's own `AGENTS.md` as rules, so run `npx magik init`.

```sh
npx magik init --all                    # AGENTS.md block, CLAUDE.md, MCP config, lint, hooks, skill, CI
npx magik search "confirm deleting a run"  # which component for an intent, or that there is none
npx magik show Dialog                   # props, rules, examples
npx magik doctor                        # every deterministic check, with rules the project cannot weaken
npx magik audit dist                    # what the built app renders outside Magik, in four themes (or a URL)
```

`npx magik mcp` serves the same over MCP. What each part does, what it catches and what it cannot see: [docs/agents.md](docs/agents.md).

### Starter

[magik-starter](https://github.com/mariusz-peplinski/magik-starter) is an empty React and Vite project with all of this already set up: the `AGENTS.md` block, the MCP config, both lint presets, the hooks, the skill, the reviewer subagent and the CI workflow. It adds Playwright tests that run the audit and axe on the built app, and a harness that measures whether the setup changes what an agent produces. Start from it instead of wiring a project by hand:

```sh
git clone --depth 1 https://github.com/mariusz-peplinski/magik-starter.git my-app
cd my-app && npm install && npm run check
```

## Look

```sh
npm run demo   # http://127.0.0.1:4319/demo/
```

Live: [components](https://mariusz-peplinski.github.io/magik-design-system/demo/) · [Storybook](https://mariusz-peplinski.github.io/magik-design-system/storybook/) · [app screen](https://mariusz-peplinski.github.io/magik-design-system/demo/app.html) · [site page](https://mariusz-peplinski.github.io/magik-design-system/demo/site.html) · [specimen archive](https://mariusz-peplinski.github.io/magik-design-system/archive/specimens/)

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
| [docs/agents.md](docs/agents.md) | what the package ships for agents, and what each layer catches |
| [docs/react.md](docs/react.md) | every React component: props, rules, examples (generated) |
| [llms.txt](llms.txt) | the rules and the index in 11 KB; [llms-full.txt](llms-full.txt) holds everything |
| [docs/guidelines.md](docs/guidelines.md) | fixed, adjustable, forbidden |
| [docs/components.md](docs/components.md) | every component with markup |
| [docs/ascii.md](docs/ascii.md) | building ASCII figures and animation |
| [docs/install.md](docs/install.md) | install, themes, script API |
| [docs/philosophy.md](docs/philosophy.md) | why it looks like this |
| [tokens/tokens.json](tokens/tokens.json) | tokens for tooling; [tokens/tokens.dtcg.json](tokens/tokens.dtcg.json) is the same in DTCG 2025.10 |
| [docs/dev/conventions.md](docs/dev/conventions.md) | working on the React components |
| [docs/dev/gaps.md](docs/dev/gaps.md) | what the React line does not have yet |
| [archive/specimens](archive/specimens) | seven specimen variants of the look |

MIT, including the Magik Glyphs face. IBM Plex Sans is bundled under the SIL Open Font License ([fonts/OFL.txt](fonts/OFL.txt)), Source Code Pro too ([fonts/OFL-SourceCodePro.txt](fonts/OFL-SourceCodePro.txt), unmodified, Reserved Font Name "Source"), and so is the ornament face, [Old English Gothic Pixel PL](https://github.com/mariusz-peplinski/old-english-gothic-pixel-pl) ([fonts/OFL-OldEnglishGothicPixelPL.txt](fonts/OFL-OldEnglishGothicPixelPL.txt)).
