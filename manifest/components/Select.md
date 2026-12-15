<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Select/Select.tsx or its stories. -->
# Select

Native drop-down with the CSS chevron; wrap it in Field, or give it aria-label inside a chip.

`import { Select } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-select`

A native drop-down, filled like `Input`, with a CSS chevron drawn by its wrapper.

## Use when

- A person picks one value from a short fixed list: an executor, a sort order, a model.

## Alternatives

- **Radio** (in a Fieldset): a few choices that should all stay visible.
- **SegmentedControl**: switching between a few views.
- **Menu**: actions, not a value.

## Rules

- SHOULD: Use `size="xs"` only inside a chip.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| size | `'md'\|'sm'\|'xs'` | `'md'` | Height: `md` 36px, `sm` 30px for sorting and toolbars (as wide as its text), `xs` 24px inside chips. |
| className | `string` |  | Classes for the wrapper that draws the chevron (`mg-select`), the box you lay out. |
| style | `CSSProperties` |  | Inline style of the wrapper, like `className`. |
| children | `ReactNode` |  | The `<option>` (and `<optgroup>`) elements. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Drop-down in a Field, with a label.

```tsx
const Default = () => <Field label="Executor">
  <Select>
    <option>agent · sójka-2</option>
    <option>agent · puchacz</option>
    <option>Zofia Żak</option>
  </Select>
</Field>;
```

### Small

Small (30px) select for sorting and toolbars.

```tsx
const Small = () => <Field label="Small select">
  <Select size="sm">
    <option>Sort: newest</option>
    <option>Sort: oldest</option>
  </Select>
</Field>;
```

### In Chip

Extra-small (24px) select for a chip, named with aria-label.

```tsx
const InChip = () => <Select size="xs" aria-label="Model">
  <option>large</option>
  <option>small</option>
</Select>;
```

## More stories

- Controlled And Uncontrolled: Contract test: controlled and uncontrolled use; className on the wrapper. (variant, no snippet)

## Classes

Renders `mg-field`, `mg-input`, `mg-input--sm`, `mg-label`, `mg-select`, `mg-select--sm`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#select-and-textarea
- docs/components.md#chip
