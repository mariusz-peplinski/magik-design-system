<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Checkbox/Checkbox.tsx or its stories. -->
# Checkbox

Native checkbox with a CSS-drawn square box and its label; `indeterminate` for a partial select-all.

`import { Checkbox } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-checkbox`

A checkbox: a square drawn in CSS over a real, invisible `<input type="checkbox">`, with its label.

## Use when

- A person turns an option on or off that takes effect when the form is saved, or picks several items of a list.

## Alternatives

- **Switch**: a setting that takes effect at once.
- **Radio**: exactly one choice of a few.
- **Fieldset**: groups several checkboxes under one legend.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| indeterminate | `boolean` | `false` | Show the mixed state (a dash), as on a "select all" whose items are partly chosen. |
| children | `ReactNode` |  | The label, after the box. |
| className | `string` |  | Classes for the `<label class="mg-check">` that wraps the box and its text. |
| style | `CSSProperties` |  | Inline style of the label, like `className`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Unchecked checkbox with its label.

```tsx
const Default = () => <Checkbox>Notify me</Checkbox>;
```

### Checked

Checked checkbox: inverse ink with a tick.

```tsx
const Checked = () => <Checkbox defaultChecked>Keep backup</Checkbox>;
```

### Indeterminate

Mixed state (a dash) for a partly chosen select-all.

```tsx
const Indeterminate = () => <Checkbox indeterminate>Some tables</Checkbox>;
```

## More stories

- Disabled: Disabled checkbox: dashed box, grey label. (variant, no snippet)
- Disabled Checked: Disabled and checked: a grey filled box. (variant, no snippet)
- Keyboard Navigation: Keyboard contract: Space toggles the native checkbox and fires onChange. (variant, no snippet)
- Controlled Select All: Contract test: controlled select-all with the indeterminate property. (variant, no snippet)

## Classes

Renders `mg-check`, `mg-check__box`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#checkbox
