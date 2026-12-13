# Porting a component to React

For whoever adds or changes a Magik component in `src/components/`, human or agent. Every block of
`demo/index.html` is ported (70 components); the first three ports, `Button`, `Spinner` and `Menu`,
are the shortest to read, and `Tabs`, `Dialog`, `CharacterBar` and `Field` show the harder cases. The CSS and `js/magik.js` stay as they
are; a component renders the canonical markup from `demo/index.html` and lets the script do the
rest. If a component cannot be expressed without a CSS change, stop and report it.

## The loop

```sh
npm run typecheck                      # TypeScript 7 over src/, .storybook/, stories/
npm test                               # every story is a Vitest test in Chromium; a11y violations fail
npm run build:storybook                # storybook-static/, with manifests/ for agents
npm run parity                         # canonical stories vs demo/index.html (needs the build above)
npm run build:react                    # dist/react/ (ESM + .d.ts); dist/ is committed
npx storybook tools docs show --id components-<name> --no-attach   # what an agent will read
```

One component: `npx vitest run src/components/<Name>`, `node scripts/react-parity.mjs <Name>`.
Done means all five commands pass and `docs show` reads right.

## Files

```
src/components/<Name>/<Name>.tsx          the component, its subcomponents and their prop types
src/components/<Name>/<Name>.stories.tsx  its stories
src/components/<Name>/index.ts            export * from './<Name>.js';
src/index.ts                              GENERATED from the folders: npm run barrel (never edit)
```

Helpers: `src/internal/cx.ts` (class names), `src/internal/magik.ts` (the script bridge); hooks
shared by several components live in `src/internal/` too. The barrel is `export *`, so every
exported name is prefixed with its component (`NavLink`, `TableCellVariant`), never a bare `Link`
or `Size`. Relative
imports end in `.js`, also for `.tsx` sources. `src/package.json` is not a package; leave it (see
Pitfalls).

## Component template

`Thing` and `mg-thing` are placeholders, not a real component.

```tsx
'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export type ThingSize = 'md' | 'sm' | 'xs';

export interface ThingProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * What the prop changes, with the facts from docs/components.md (heights, where it is used).
   * @default 'md'
   */
  size?: ThingSize;
  /** The label. */
  children?: ReactNode;
}

/**
 * What it is and how it behaves, in prose, from docs/components.md.
 *
 * @summary One line: what it is and when to use it.
 * @useWhen …
 * @avoidWhen …
 * @alternative OtherComponent: when that one fits better.
 * @must …
 * @mustNot …
 * @should …
 * @shouldNot …
 * @see docs/components.md#thing
 * @import import { Thing } from 'magik-design-system/react';
 */
export const Thing = forwardRef<HTMLSpanElement, ThingProps>(function Thing(props, ref) {
  const { size = 'md', className, children, ...rest } = props;
  return (
    <span {...rest} ref={ref} className={cx('mg-thing', size !== 'md' && `mg-thing--${size}`, className)}>
      {children}
    </span>
  );
});
```

- `forwardRef` with a named function, on every component and subcomponent. The peer range is
  React `>=18`, where a `ref` prop on a function component does not reach the DOM.
- `'use client'` first in every component file. Named exports only.
- Spread `...rest` first, then `ref`, then the attributes the component owns, so a caller cannot
  drop `role` or `aria-hidden` by accident. Merge `className` with `cx`.
- Buttons default to `type="button"`.
- Emit exactly the classes and attributes the canonical markup has, no more: `npm run parity`
  checks it.
- Wrapper rule: when the root is a wrapper around a native control (`Select`, `Search`,
  `Checkbox`, `Radio`, `Switch`, `Stepper`, `Swatch`, `Segment`), `className` and `style` go on
  the wrapper; `ref` and every other attribute go to the native control. Say so in the prop JSDoc.
- A native attribute that clashes with a prop is omitted from the base type:
  `Omit<ComponentPropsWithoutRef<'input'>, 'size' | 'color'>`.
- Boolean `data-mg-*` attributes are written `data-mg-close=""`, never bare: a bare JSX attribute
  renders `="true"`, and the script reads the value (a dialog would return `"true"`).
- A `header` inside a root that can repeat (a message, a card) needs an `article` or `section`
  root: inside a `div` it is the page's banner landmark, and two of them fail axe.

## Props

| Markup | Prop |
|---|---|
| one of a set of modifiers `mg-x--primary`, `--ghost` | one union prop: `variant`, `size` (`'md' \| 'sm' \| 'xs'`), `tone`… |
| a single modifier `mg-x--icon`, `mg-menu--static` | a boolean: `iconOnly`, `static` |
| `data-mg-foo="…"` | `foo` in camelCase; booleans render `''` when true, `undefined` when false |
| a glyph the docs prescribe (`×` on danger) | added by the component, not a prop |
| an accessible name the markup always has | a required prop (`Menu`'s `label`) |
| native attributes (`disabled`, `aria-*`, `onClick`, `href`) | pass through `...rest`; do not redeclare |
| `is-hover`, `is-active`, `is-focus` | none: demo-only state classes |

Use the docs' words for names (`variant`, `size`, `glyph`, `align`, `side`, `label`). Every prop
has JSDoc; a default sits both in the destructuring and in `@default`, and they match.

## Behaviours: React and js/magik.js

The script is loaded once by the app (`import 'magik-design-system'`) and must stay optional:
call it as `window.Magik?.…`, never during render (SSR). Read the header of `js/magik.js` to see
which kind a component is. Only confirm-once, the menu and the spinner have been tried in React;
every kind below has since been verified with contract stories and, where event order matters,
with real Playwright events.

| Kind | Examples | What the component does |
|---|---|---|
| Delegated from `document` | confirm-once, menus, dialog openers (`data-mg-open`), copy, steppers, selectable rows | Render the canonical markup. Nothing else. To hear about it, listen for the script's event in an effect (`magik:select`, `magik:command`, `magik:toggle`). |
| Needs `Magik.init` on mount | spinner, nav toggle, theme toggle, every drawn piece | `ref={useMergedRefs(ref, useMagikInit())}` on the element (or root) the script must set up. |
| React owns the state, the script shows it | tabs, segmented control, sidebar current item | Props are the truth (`value`/`onValueChange`, controlled or uncontrolled). Segmented control: call `Magik.refresh(root)` in an effect when the value changes (React sets the `checked` property, which the script's observer cannot see). Tabs: the script's click handler still writes `aria-selected`; `TabList` listens for `magik:tabchange` and writes back what React rendered, so that event is not a usable signal: use `onValueChange`. |
| The script owns a native `<dialog>` | dialog, drawer, command palette | `useModal(ref, open, onOpenChange)` in `src/internal/`: the `open` prop drives `Magik.dialog.open/close` in an effect (falls back to `showModal()`/`close()`), and the native `close` event reports back. A person's close is reported, never undone; `busy` is how a dialog stays open. |
| Read once at init | spinner (verified) | `ref={useMergedRefs(ref, useMagikInit())}`; put every prop the script reads into the root element's `key`, so a change mounts a fresh element that the script inits. |
| State the script owns | menu `hidden` and `aria-expanded`, `data-mg-armed`, `data-mg-opened` (verified) | Render the first value as a constant, never from state or props. To report it, watch the attribute with a `MutationObserver` in an effect and call `on<Thing>Change`. |
| Children the script draws | bars, sparklines, block charts, traces, fields, the copy button's label | See "Script-drawn pieces" below. |

Also:
- Text the script changes before hydration gets `suppressHydrationWarning` (the spinner frame).
- Every story renders in `<StrictMode>` (`.storybook/main.ts`): refs and effects run twice in
  development. `Magik.init` is idempotent per element.
- React 18 (the lowest peer): `forwardRef` everywhere, no ref cleanups (`mergeRefs` returns one
  only on React 19, as React 18 warns about it), and `useId()` returns `:r0:`. The script finds ids
  with `getElementById` or `CSS.escape`; never build a selector from an id without `CSS.escape`.
- Confirm-once: put the action in `onClick`; keep no armed state (AGENTS.md). React's
  `autoFocus` writes no attribute: use `data-mg-autofocus` (docs/install.md).
- References to another element (`data-mg-open`, `data-mg-target`) take a bare id, never `#id`:
  the script escapes bare ids itself, and `'#' + useId()` is an invalid selector. Where the script
  needs a selector (`data-mg-copy`), escape the id without the DOM so server and client agree
  (`CodeBlock` does it).
- The documented model for state the script owns is a `default*` prop read once at mount
  (`TableRow defaultCurrent`) plus an `on*Change` report; do not also render the attribute from
  props.

## Script-drawn pieces

Who writes the children depends on how the script writes them:

1. The script writes `innerHTML` and the frame can be computed (`CharacterBar`): render the frame
   with `dangerouslySetInnerHTML` from a pure port of the script's drawing, memoised on the markup
   string, and prove the port with a `MatchesScript` story. JSX children here end in a
   `NotFoundError` when the script replaces them.
2. The script writes `innerHTML` from a measured width (`BlockChart`, the `EmptyState` plate,
   `AsciiTrace`): render the element empty, or with a constant first frame through a memoised
   `dangerouslySetInnerHTML`. React never touches it again.
3. The script writes `textContent` (`Sparkline`, field layers, `Magik.ascii.animate` layers, the
   copy button's label): a single string child is safe, because React also writes text whole.

Keys and props:
- Attributes the script's observer watches stay live props: `data-mg-bar`, `data-mg-plan`,
  `data-mg-colors`, `data-mg-spark`, `data-mg-blockchart`, `data-mg-max` on charts.
- Everything else the script reads once goes into the element's `key` (bar `cells`, spark
  `min`/`max`, chart `rows`, every field, trace and plate setting), so a change mounts a fresh
  element.
- Own animation: `useAsciiAnimation(frame, { fps })` keeps the latest `frame` in a ref, starts
  `Magik.ascii.animate` in an effect on the node and `fps`, and stops the handle on cleanup.
  Pausing off screen, reduced motion and the 12 fps clamp stay the script's job.
- `suppressHydrationWarning` on every script-drawn element.
- Decorative ASCII is `aria-hidden`. A piece that carries data has a required text alternative
  (`CharacterBarRow label`, `BlockChart summary`, `AsciiFigure description`).

Every script-drawn or script-driven piece has a `SurvivesRerender` contract story, and each of its
claims was proven once with a negative control (break the component, see the story fail).

## Usage metadata (JSDoc tags)

The tags on a component are its usage guidance. Storybook carries them into the manifest
(`jsDocTags`), `docs-show` prints them as `> **Must:** …` lines, and our own tools read them from
source. One sentence per tag, starting with a verb; repeat a tag for more entries.

| Tag | Content |
|---|---|
| `@summary` | One line: what it is and when to use it. On every component and every story. |
| `@useWhen` / `@avoidWhen` | The situation, not the props. |
| `@alternative` | `Name: when to use it instead`. Name not-yet-ported ones by class. |
| `@must` / `@mustNot` | The docs state it as a rule: must, never, always, do not, one per view. |
| `@should` / `@shouldNot` | The docs recommend it or describe the usual case. |
| `@see` | The doc sections the rules come from: `docs/components.md#menu`. |
| `@import` | `import { X } from 'magik-design-system/react';` on every component and subcomponent (see Pitfalls). |

- Rules come only from `docs/components.md`, `docs/guidelines.md`, `docs/ascii.md`,
  `docs/install.md` and `AGENTS.md`. If you cannot point at the sentence, it is not a rule:
  leave it out, or state the fact in prose.
- No "When to use" or "Rules" sections in the description: the tags carry them.
- To read the tags with the TypeScript API, take `node.jsDoc` of the exported `VariableStatement`;
  `ts.getJSDocTags(declaration)` returns nothing for `export const X = forwardRef(…)`.

## Stories

```tsx
import preview from '../../../.storybook/preview';
import { Thing } from './Thing.js';

const meta = preview.meta({
  component: Thing,
  // subcomponents: { ThingItem },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'thing' } }, // the block id in demo/index.html (see Parity)
});

/**
 * When to reach for this case, in one to three sentences.
 * @summary One line.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { children: 'Label' },
});
```

- No `title`: the path gives `Components/<Name>`. Never name a story after a global (`Error`).
- One concept per story, each with JSDoc and `@summary`. The three an agent needs most come
  first (the default use, the main alternative, the destructive or most misused case):
  `docs-show` prints three snippets in full and lists the rest by summary.
- `canonical`: the story's markup is in the demo block. Tag every such story and no other;
  parity compares them.
- `!manifest`: size and state variations, presets, contract tests. Keep about seven stories in
  the manifest.
- `!manifest` and `!autodocs`: test-only stories.
- Manifest stories: args, or a small `render` with your component and its subcomponents, composed
  from real components: a snippet is what agents copy, so hand-written `mg-*` markup in one teaches
  exactly what the lint rules reject.
- No `fn()` in a stories file whose snippets matter, except at module level and passed inside
  `render`: in `args` of an args-rendered story it adds a `storybook/test` import to every snippet
  of the file.
- A `render` that needs state is a named function using hooks (`render: function Controlled() {…}`):
  the snippet then shows real usage (a helper component would show only `<Helper />`). The snippet
  does not print the `useState` import.
- Function exports (`toast`) are not on the snippet's import line and `@import` does not add them:
  name the import in the description.
- Never name a story after a global: `Error`, `Keyboard` (Chromium), `Range`.
- Interactive components get a keyboard story with a `play`, and a component whose state the
  script owns or reads at init gets a `SurvivesRerender` contract story. See `Menu.stories.tsx`
  and `Spinner.stories.tsx`:
  `play: async ({ canvas, userEvent, args, step }) => …`, with `expect`, `fn` and `waitFor` from
  `storybook/test`, and no `within()`.
- Test harness controls are plain elements with `mg-btn` classes: unstyled buttons fail the
  contrast check, and a `<Button>` would join the component's import line.
- A11y violations fail the tests. Fix the markup; if a rule seems wrong, raise it rather than
  turning it off. One project-wide exception lives in `.storybook/preview.tsx`: the far tone of
  decorative, `aria-hidden` ASCII (`.mg-ascii__far`) is exempt from the contrast check as pure
  decoration (WCAG 1.4.3).
- `storybook/test`'s `userEvent` sends untrusted events: they do not arm confirm-once, never fire a
  dialog's `cancel`, cannot drive native select, range or number keys (use `selectOptions` or
  `fireEvent.input`), and reach listeners in a different order from real clicks. Check anything
  that depends on those with Playwright's real events.
- Parts that fade in (menus, tab panels, dialogs) need `waitFor(() => expect(x).toBeVisible())`;
  a dialog's `close` event arrives a task after `open` is removed.
- `globals: { viewport: { value: 'mobile2', isRotated: false } }` on a story sets the test
  viewport (the default is 1200×900, where the nav never collapses).
- Spy on `Magik.*` in a story `beforeEach` that returns the restore function.

## Parity

`scripts/react-parity.mjs` renders every `canonical` story from `storybook-static/` and loads the
demo block (`#<parameters.magik.demo> [data-demo-example]`) with JavaScript off. It compares the
sets of `mg-*` classes, `data-mg-*` and `aria-*` attribute names and `role` values, and exits 1 on
a difference. Configure it on the stories meta, not in the script:

```tsx
parameters: {
  magik: {
    demo: 'menu',        // block id in demo/index.html (default: the component name in lower case);
                         // or several: ['prose', 'dense'], or { block: 'x', whole: true } for a block without stages
    examples: [0],       // which [data-demo-example] stages count (default: all)
    demoOnly: { 'class:mg-status': 'Status label, its own component (not ported yet)' },
    reactOnly: {},       // tokens only the stories may have, each with its reason
  },
},
```

Tokens read `class:mg-x`, `attr:data-mg-x`, `attr:aria-x` and `role:x`. Attributes the script
writes at run time (`data-mg-armed`, `data-mg-opened`, `data-mg-confirm-live`) are ignored. A
story that is not `canonical` (`ConfirmOnce`, whose `data-mg-confirm` is not in the demo block) is
not compared at all. Parity compares sets of tokens, not nesting; tokens the script inserts at run
time in the stories (`.mg-indicator`, `aria-expanded` on a toggle) are listed in `reactOnly` with
the reason.

## Pitfalls

- The import line in the manifest lists every component rendered anywhere in a stories file,
  named after the nearest `package.json`. `src/package.json` (name `magik-design-system/react`)
  is what makes that line right, for composed stories too; without it a `Button` inside a Dialog
  story reads `from 'magik-design-system'`, which has no Button. `@import` overrides the line only
  for the meta component and its declared subcomponents. Write it anyway: it is the documented
  Storybook mechanism and keeps those right if `src/package.json` goes, and it states the entry
  point in the component's own source.
- Themes: the toolbar sets `data-theme` and `data-mg-temp` on `<html>`, but tests and a11y checks
  run in the default dark-cool theme only.
- `storybook/test`'s `userEvent` sends untrusted events. Confirm-once lets them through without
  arming, so a play function cannot test it; check confirm with Playwright's real clicks.
- The menu list fades in: wait for it with `waitFor(() => expect(menu).toBeVisible())`.
- A prop the script reads once, changed without a new `key`, keeps the old setting.
- `tsc` is TypeScript 7 (no compiler API); the `typescript` package is TypeScript 6, kept for
  Storybook's docgen and our scripts. Do not "fix" the aliases in `package.json`.
- The manifest JSON is not served by `storybook dev`: read `/manifests/components.html` there, or
  build. `--no-open` is gone in Storybook 11.
- The dev server listens on `127.0.0.1`; on Windows `localhost` may try `::1` first.
- Vite warns `MODULE_LEVEL_DIRECTIVE` for `'use client'`: harmless.
