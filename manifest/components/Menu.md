<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Menu/Menu.tsx or its stories. -->
# Menu

Button that opens a list of actions (role="menu"); the script supplies open/close, outside click and arrow keys.

`import { Menu } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-menu`

A button that opens a list of actions.

## Use when

- Several actions on one object sit behind one trigger: a labelled "Actions" button, or a quiet `…` in a row or toolbar.

## Avoid when

- Choosing a value (a provider, then a model): the docs give that a listbox popup (`role="listbox"`, the chosen value `aria-selected`), which this `role="menu"` of actions does not render.

## Alternatives

- **Button**: one or two actions that fit in place.
- Listbox and split menus (`role="listbox"`, `mg-menu--split`, not yet React components): choosing a value, such as provider → model.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it opens the menu and supplies the keyboard; without it the trigger does nothing.
- MUST: Give a destructive item `danger` (red, with `×`).
- MUST NOT: Control the open state from React: the script owns `hidden` and `aria-expanded`; follow `onOpenChange`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The trigger's visible label. |
| listLabel | `string` |  | The menu's accessible name (`aria-label` on the `role="menu"` list): what the actions act on, such as "Task actions". |
| variant | `'secondary'\|'ghost'` | `'secondary'` | The trigger's weight: `secondary` (outlined) for a labelled menu, `ghost` for a quiet `…` menu in a row or toolbar. |
| size | `'md'\|'sm'\|'xs'` | `'sm'` | The trigger's height. |
| glyph | `string` |  | A glyph on the trigger (`…` for "More actions"). |
| iconOnly | `boolean` | `false` | A square trigger that shows only `glyph`; `label` becomes its `aria-label`. |
| chevron | `boolean` | `true` | The trailing chevron of a labelled trigger. |
| align | `'start'\|'end'` | `'start'` | Edge of the trigger the list lines up with. |
| side | `'down'\|'up'` | `'down'` | Preferred side to open on. |
| keepOpen | `boolean` | `false` | Keep the menu open after an item is chosen (`data-mg-keep-open`): for pickers where you switch a group, then choose. |
| placement | `'auto'\|'off'` | `'auto'` | `off` leaves the list where the CSS puts it (`data-mg-place="off"`); by default js/magik.js keeps the open list inside the window and any clipping ancestor. |
| static | `boolean` | `false` | Show the list in place, always open, with no trigger (`mg-menu--static`): for documenting states or a list inside a panel. |
| onOpenChange | `(open: boolean) => void` |  | Called when js/magik.js opens or closes the list. |
| children | `ReactNode` |  | `MenuItem` and `MenuSeparator` elements. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Actions

Labelled menu of actions on one object, with a destructive item (red, with ×).

```tsx
const Actions = () => <Menu label="Actions" listLabel="Task actions">
  <MenuItem>Pause</MenuItem>
  <MenuItem shortcut="D">Duplicate</MenuItem>
  <MenuItem>Copy link</MenuItem>
  <MenuSeparator />
  <MenuItem danger>Delete task</MenuItem>
</Menu>;
```

### More Actions

Quiet `…` menu (ghost, icon only) for actions in a row or toolbar.

```tsx
const MoreActions = () => <Menu
  label="More actions"
  variant="ghost"
  glyph="…"
  iconOnly
>
  <MenuItem>Export log</MenuItem>
  <MenuItem disabled>Move (no permission)</MenuItem>
</Menu>;
```

## More stories

- Keyboard Navigation: Keyboard contract: ArrowDown opens on the first item, arrows move, Escape closes. (variant, no snippet)
- Survives Rerender: Contract test: parent re-renders while the menu is open leave it open. (variant, no snippet)
- Align End: List aligned to the trigger's right edge, for menus at the end of a row. (variant, no snippet)
- Without Chevron: Trigger without the chevron (`chevron={false}`), for a `+ Attach` style button. (variant, no snippet)
- Opens Up: Opens upward, for menus in a footer or composer. (variant, no snippet)
- Static: Always-open list without a trigger, for a panel or for showing item states. (variant, no snippet)

## MenuItem

One action row of a Menu; `danger` for a destructive action (red, with ×).

`import { MenuItem } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| danger | `boolean` | `false` | A destructive action: red, with `×` before the label. |
| shortcut | `string` |  | A one-key shortcut shown as a key cap at the end of the row (`D`). |
| children | `ReactNode` |  | The action, as a verb ("Duplicate", "Delete task"). |

## MenuSeparator

Divider between groups of Menu items, as before a destructive item.

`import { MenuSeparator } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--icon`, `mg-btn--secondary`, `mg-btn--sm`, `mg-btn__glyph`, `mg-chevron`, `mg-kbd`, `mg-menu`, `mg-menu--static`, `mg-menu__item`, `mg-menu__item--danger`, `mg-menu__list`, `mg-menu__sep`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#menu
- docs/install.md#menus-rendered-by-a-framework
