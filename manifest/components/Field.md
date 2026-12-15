<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Field/Field.tsx or its stories. -->
# Field

Label + control + hint or error, wired for screen readers; wrap every Input, Textarea or Select in one.

`import { Field } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-field`

A form field: a label, one control and an optional hint or error, stacked.

## Use when

- A form control needs a visible label, and maybe a hint or an error.

## Avoid when

- The control has no visible label by design (a search field, a select inside a chip): give the control `aria-label` instead.

## Alternatives

- **Fieldset**: a group of checkboxes or radios under one legend.

## Rules

- MUST: Show an error as `error` (red hint with `×` and a word, plus `aria-invalid`), never as colour alone.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `ReactNode` |  | The visible label above the control, in Sans: what to enter ("Task name"). |
| hint | `ReactNode` |  | A hint under the control, in muted text: what the value is for or what format it takes. |
| error | `ReactNode` |  | The error under the control, in danger red. |
| controlId | `string` |  | The control's id, which the label points at. |
| children | `ReactNode` |  | One control: `Input`, `Textarea`, `Select`, `Range` or `Stepper`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### With Hint

Label, input and hint, wired to each other.

```tsx
const WithHint = () => <Field
  label="Task name"
  hint="Shown in the log and in notifications."
>
  <Input placeholder="Migrate database…" />
</Field>;
```

### Invalid

Invalid value: red edge, red hint with × and a word, aria-invalid.

```tsx
const Invalid = () => <Field
  label="E-mail"
  error="Error: the address needs a domain, e.g. zdzblo.pl"
>
  <Input type="email" defaultValue="zofia@zdzblo" />
</Field>;
```

### Disabled

Disabled field: dashed input, label kept.

```tsx
const Disabled = () => <Field label="Disabled">
  <Input defaultValue="GŻ-412" disabled />
</Field>;
```

## More stories

- Label Only: Label and input, no hint. (variant, no snippet)
- Wiring: Contract test: label, hint and error are wired to the control. (variant, no snippet)

## Classes

Renders `mg-field`, `mg-hint`, `mg-hint--error`, `mg-input`, `mg-label`, `mg-mono`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#inputs-and-field-states
- docs/guidelines.md#colour
