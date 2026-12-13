<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Search/Search.tsx or its stories. -->
# Search

Search field (native type="search") with an optional key hint such as `/`.

`import { Search } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-search`

A search field with an optional key hint.

## Use when

- People filter or search a list, a table or a log in place.

## Alternatives

- **SearchTrigger**: a button that looks like a search field and opens the command palette.
- **Input**: a filter that is not a search, inside a Field with a visible label.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | What is searched ("Search runs"): the field's accessible name (`aria-label`), and its placeholder unless you give another. |
| shortcut | `string` |  | A key hint at the right end of the field (`/`), as a key cap hidden from screen readers. |
| className | `string` |  | Classes for the wrapper (`mg-search`), the box you lay out. |
| style | `CSSProperties` |  | Inline style of the wrapper, like `className` (a width: `{ width: 280 }`). |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Search field with a key hint, named by its label.

```tsx
const Default = () => (
  <Search label="Search runs" shortcut="/" style={{ width: 280 }} />
);
```

### Trigger

Button styled as a search field that opens the command palette.

```tsx
const Trigger = () => <SearchTrigger opens="palette" shortcut={['Ctrl', 'K']} />;
```

## More stories

- Filtering: Controlled search (`value` + `onChange`) filtering a list in place. (variant, no snippet)
- Opens Palette: Contract test: the trigger opens its dialog through the script; focus returns on close. (variant, no snippet)

## SearchTrigger

Button styled as a search field that opens the command palette (`opens="palette"`, a bare id).

`import { SearchTrigger } from 'magik-design-system/react';`

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it opens the palette; without it the trigger does nothing.

| Prop | Type | Default | Description |
|---|---|---|---|
| opens | `string` |  | The id of the command palette (or dialog) it opens, bare, without `#` (`data-mg-open`). |
| label | `string` | `'Search'` | The word for what it does. |
| shortcut | `readonly string[]` |  | The palette's shortcut, one entry per key: `['Ctrl', 'K']`. |

## Classes

Renders `mg-input`, `mg-kbd`, `mg-search`, `mg-search-trigger`, `mg-search-trigger__text`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#search
