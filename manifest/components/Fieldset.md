<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Fieldset/Fieldset.tsx or its stories. -->
# Fieldset

Groups Radio (or Checkbox) controls under a legend that names the question.

`import { Fieldset } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-fieldset`

A native `<fieldset>` with a legend in the label style: groups radios (or checkboxes) under one question, and screen readers announce the legend with each choice.

## Use when

- Radios that answer one question, or checkboxes that belong together.

## Alternatives

- **Field**: one control with its label, hint and error.

## Rules

- MUST: Group radios in a Fieldset with a legend.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| legend (required) | `ReactNode` |  | The question the group answers, as its legend ("When the run fails"). |
| children | `ReactNode` |  | The `Radio` or `Checkbox` elements of the group. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Radio Group

Radio group under a legend.

```tsx
const RadioGroup = () => <Fieldset legend="When the run fails">
  <Radio name="fieldset-fail" value="stop" defaultChecked>
    Stop and keep the backup
  </Radio>
  <Radio name="fieldset-fail" value="retry">
    Retry once
  </Radio>
  <Radio name="fieldset-fail" value="agent" disabled>
    Ask an agent (disabled)
  </Radio>
</Fieldset>;
```

### Checkbox Group

Group of checkboxes under a legend.

```tsx
const CheckboxGroup = () => <Fieldset legend="Notify me about">
  <Checkbox defaultChecked>Failed runs</Checkbox>
  <Checkbox>Finished runs</Checkbox>
</Fieldset>;
```

## More stories

- Disabled: Disabled group: every control inside is disabled. (variant, no snippet)

## Classes

Renders `mg-fieldset`, `mg-label`, `mg-radio`, `mg-radio__box`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#radio
