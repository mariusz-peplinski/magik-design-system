<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Button/Button.tsx or its stories. -->
# Button

Action button: primary (inverse ink, one per view), secondary, ghost or danger (red outline with ×).

`import { Button } from 'magik-design-system/react';` · group: Actions · Storybook id: `components-button`

A button for an action, in four weights and three heights.

## Use when

- A person triggers an action: create, save, run, pause, abort, open a dialog.
- Navigation that should look like an action: give it `href` and it renders a link.

## Alternatives

- **Menu**: several actions behind one trigger; the trigger is this button with a chevron.
- **Link**: a plain link, ink with an accent underline, for navigation rather than an action.

## Rules

- MUST: Use `variant="primary"` for at most one action per view.
- MUST: Give a destructive action `variant="danger"` and a verb that names what is destroyed ("Abort run"); the component adds the `×`.
- MUST: Put `confirm` on a Delete that appears where a pointer rests (revealed message actions).
- MUST NOT: Fill a button with the accent colour: primary is inverse ink, danger is outlined in red.
- MUST NOT: Keep an armed state of your own for `confirm`; js/magik.js arms it and lets the second click through to `onClick`.
- MUST NOT: Use an emoji or an icon font as `glyph`: glyphs come from the bundled Mono font.
- MUST NOT: Set the label in Mono: buttons are Sans.
- SHOULD: Keep `size="xs"` (24px) for chips and tight toolbars.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| variant | `'primary'\|'secondary'\|'ghost'\|'danger'` | `'secondary'` | Visual weight. |
| size | `'md'\|'sm'\|'xs'` | `'md'` | Height: `md` 34px, `sm` 28px, `xs` 24px. |
| glyph | `string` |  | One glyph before the label, from the Mono font's set (`+`, `#`, `…`, `→`), never an emoji or an icon font. |
| iconOnly | `boolean` | `false` | Show only the glyph, as a square button. |
| chevron | `boolean` | `false` | Add the trailing chevron of a button that opens a menu or a list. |
| shortcut | `readonly string[]` |  | Keyboard shortcut shown as key caps after the label, one entry per key: `['Ctrl', 'S']`. |
| confirm | `string` |  | Ask once before acting: the first click arms the button and announces this text to screen readers, the second separate click runs `onClick`. |
| pressed | `boolean` |  | Toggle state of a toggle button (`aria-pressed`). |
| children | `ReactNode` |  | The label: a verb, in Sans. |
| href | `string` |  | Render a link that looks like a button. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Primary

The one main action of a view; inverse ink, at most one per view.

```tsx
const Primary = () => <Button variant="primary" glyph="+">New task</Button>;
```

### Secondary

Default weight for every action that is not the one primary action.

```tsx
const Secondary = () => <Button variant="secondary">Pause</Button>;
```

### Danger

Destructive action (abort, delete): red outline, `×` and a verb.

```tsx
const Danger = () => <Button variant="danger">Abort run</Button>;
```

## More stories

- Ghost: Quiet action (Cancel, toolbar actions) that should not compete with content.
- Icon Only: Glyph-only square button for toolbars; needs `aria-label`.
- Confirm Once: Delete that sits under a resting pointer: acts on the second click.
- As Link: Link that looks like a button, for navigation styled as an action.
- With Shortcut: Button that shows its keyboard shortcut as key caps. (variant, no snippet)
- Disabled: Unavailable action: dashed frame, muted label. (variant, no snippet)
- Pressed: Toggle button held down while its mode is on (`aria-pressed`). (variant, no snippet)
- Pressed Ignored On Link: Contract test: `pressed` is ignored on the link form, which gets no `aria-pressed`. (variant, no snippet)
- With Chevron: Trigger with a chevron, for a menu or list (Menu renders it for you). (variant, no snippet)
- Small: 28px button for toolbars, table rows and panels. (variant, no snippet)
- Extra Small: 24px button, only inside chips, tight toolbars and dense rows. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--danger`, `mg-btn--ghost`, `mg-btn--icon`, `mg-btn--primary`, `mg-btn--secondary`, `mg-btn--sm`, `mg-btn--xs`, `mg-btn__glyph`, `mg-chevron`, `mg-kbd`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#buttons
- docs/guidelines.md#colour
- AGENTS.md (confirm-once)
