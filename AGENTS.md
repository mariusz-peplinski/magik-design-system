# Magik Design System: instructions for agents

You are styling a site or app with Magik. Read this file fully; open the linked docs when the task touches them.

## What it is

Monochrome, dark-first UI with one accent (`#ff0066`), IBM Plex Sans + Source Code Pro, 3–4px corners, depth by surface tone, and ASCII as ornament. Plain CSS (`magik.css`), one optional script (`js/magik.js`), and typed React components over them (`magik-design-system/react`). Everything is prefixed `mg-` / `--mg-`.

You have no training data about Magik. Look things up instead of guessing: `npx magik search "<intent>"` finds the component for a job (or says there is none), `npx magik show <Name>` prints its props, rules and examples, `npx magik token nearest <value>` names the token for a raw value. The same is available over MCP (`npx magik mcp`). In a project, `npx magik init` writes a short version of this file with a component index into the project's own `AGENTS.md`.

- Install and theme switching: [docs/install.md](docs/install.md)
- React components, generated from their source: [docs/react.md](docs/react.md); the rules and an index in 11 KB: [llms.txt](llms.txt)
- What the package ships for agents and what each check catches: [docs/agents.md](docs/agents.md)
- Every component with markup: [docs/components.md](docs/components.md) (live: `demo/index.html`)
- Full screens to copy structure from: `demo/app.html` (app), `demo/site.html` (site)
- Rules and how far you may bend them: [docs/guidelines.md](docs/guidelines.md)
- Building ASCII figures and animation: [docs/ascii.md](docs/ascii.md)
- Why: [docs/philosophy.md](docs/philosophy.md)

## How to work

1. **Look first.** Open `demo/app.html` or `demo/site.html` in a browser (or read the source) before writing anything. Match that, not your idea of a dark UI. In a project that installed the package they are at `node_modules/magik-design-system/demo/` (`index.html` is the component catalogue) and open straight from disk. Install from a pinned release tag, as in [docs/install.md](docs/install.md).
2. **Install, do not copy values.** Import `dist/magik.css` in a bundler (link `magik.css` on a static site); put `class="mg"` on `<html>`, plus `mg-reading` on a site or document. Never paste hex values or re-declare colour tokens. Density and spacing tokens may be re-declared on the product's root, within the ranges in the guidelines.
3. **Replace, do not layer.** Remove the product's old colours, radii, shadows, fonts and component styles as you go. A restyle that leaves the old theme underneath is not done.
4. **In React, render components, never classes.** `import { Button } from 'magik-design-system/react'`, with only the props `npx magik show` documents. A hand-written `mg-*` class in JSX is a lint error; so is a raw `<button>` or `<input>` where a component exists. The rest of this step is for markup written by hand (a static site, a framework without the components).
5. **Use the components.** Buttons, fields, tabs, tables, status labels, dialogs, drawers, menus, toasts, cards, chips, steppers, sliders (`mg-range`), swatches, figures, glyph grids (`mg-glyphs`), disclosures, article callouts (`mg-callout`), and chat messages and a composer already exist; rendered Markdown goes in `mg-prose` (`mg-prose--dense` for chat answers). Compose them. Write new CSS only for layout and for things the library does not have, and build those from tokens.
6. **Keep behaviour.** A restyle changes markup classes and CSS. It does not change features, data flow, shortcuts or copy, unless asked.
7. **Run `npx magik doctor`** and fix every finding. Never disable a rule, and never edit a lint config, a workflow or the installed package to make a finding go away.
8. **Check it in a browser**, dark and light, at a narrow width, with the keyboard. Take a screenshot and compare it with the demo (`scripts/shot.mjs` takes a true 390px phone shot; `scripts/shot.ps1` uses it below 500px).

## The rules that matter most

- Primary button is inverse ink (`mg-btn--primary`), one per view. **Never fill a button with the accent.**
- Accent means "current / look here": focus ring, current nav item, selected tab, the `^` mark. Aim for about one accent moment per view. **Accent is never a status.**
- Status is glyph + word in a palette colour (`mg-status--run|done|error|warn|review|wait`). Danger is outlined red with `×`. A Delete that appears where a pointer rests (revealed message actions) takes `data-mg-confirm`: it acts on the second click; do not hand-write an armed state.
- Depth is `mg-layer-0` → `mg-layer-1` → `mg-layer-2` and 1px lines. **No shadows, gradients, blur, glow.**
- Corners: 3px controls, 4px panels. **No pills, no circles.**
- Sans for words; Mono only for IDs, numbers, times, shortcuts, code and ASCII. A site or document may set one heading per page in the pixel blackletter ornament face (`mg-text-ornament`, fixed 40/60/80px, ASCII and Polish only); never in an app, never for anything but that heading.
- Colour always through `--mg-*` tokens; spacing, sizes and motion through tokens wherever a step exists.
- Motion 140–240 ms on named properties; off under `prefers-reduced-motion`.
- Glyphs must exist in Source Code Pro (braille and the bar squares `▪▫` come from the bundled Magik Glyphs): box drawing, blocks `▁▂▃▄▅▆▇█`, squares `▪▫`, braille, arrows, `✓ × » · … ^ +`. No emoji, no icon fonts, no shades `░▒▓`. Segments are told apart by colour, not by glyph.

## What you may change

Freely: layout, composition, which components appear, density within the stated range, how much ASCII, warm or cool greys, dark or light default, which few palette colours a product uses.

With care (see the Adjustable table in the guidelines): type sizes for a site hero, the ornament face, section spacing, accent shades from the ramp.

Never: anything in the Fixed or Forbidden lists of [docs/guidelines.md](docs/guidelines.md).

If the product needs something the system cannot express, do not improvise a one-off: use the closest component, record it with `npx magik gap "<what was missing>"` (it writes `MAGIK-GAPS.md`), and say so in your report, so the system can grow.

## ASCII

Apps get marks and micro-texture (`mg-caret`, `mg-rule`, `mg-bar`, `mg-spark`, `mg-spinner`, dotted leaders) and at most one plate, usually the empty state. Sites may add one field or large plate, usually in the hero. When you build a new piece, follow [docs/ascii.md](docs/ascii.md): about the product's own subject, sparse, slow, three grey tones (only bar segments and their legend take palette colours), at most one accent glyph, static first frame, ≤ 12 fps, paused off-screen. Run it with `Magik.ascii.animate` instead of a runtime of your own.

## Report back

When you finish, list: what you could not do with the system as it is, where the docs were unclear or wrong, and any CSS you had to write that felt like it belongs in the library.

## Working on Magik itself

Everything below applies only inside the design system's own repository, not in a product that installed it.

- The React components and their stories follow [docs/dev/conventions.md](docs/dev/conventions.md). Usage rules live in JSDoc tags on the component (`@useWhen`, `@avoidWhen`, `@alternative`, `@must`…); never write them a second time in another file.
- Tokens are edited in `tokens/src/` (DTCG) and nowhere else. `css/tokens.css`, `tokens/*.json`, `manifest/`, `llms*.txt`, `docs/react.md`, `docs/components.md`, `dist/` and `src/index.ts` are generated.
- After a change: `npm run make` (CSS, React build, Storybook, manifest, computed reference, integrity record), then `npm test`, `npm run parity` and `npm run verify`. Built files are committed: the package is installed from a git tag.
- Do not add a script named `build`, `prepare`, `prepack` or `install` to `package.json`: npm would then install the dev dependencies inside every project that installs this package from git.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
