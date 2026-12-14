<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Stepper/Stepper.tsx or its stories. -->
# Stepper

Number input with − and + buttons that js/magik.js steps within min/max/step, firing onChange.

`import { Stepper } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-stepper`

Minus, a Mono number input, plus.

## Use when

- A small whole number a person nudges up or down: parallel agents, retries, a batch size, a timeout.

## Alternatives

- **Range**: a value picked by feel (a size, a zoom, a volume) rather than an exact number.
- **Input `type="number"`**: a large number that is typed, not stepped.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it steps the value; without it the buttons do nothing.
- MUST: Say the unit of a `prefix` or `suffix` in `inputLabel` too ("Timeout in seconds").
- SHOULD: Use `size="xs"` inside chips.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | What the number counts ("Parallel agents"): the group's accessible name, and the input's unless `inputLabel` is given. |
| inputLabel | `string` |  | The input's accessible name when it should say more than `label`: the unit ("Timeout in seconds", "Copies (times)"), or the plain name when `label` adds a state ("Workers (locked)" on the group, "Workers" on the input). |
| decrementLabel | `string` | `'Decrease'` | The minus button's accessible name, after the quantity: "Fewer agents", "Shorter timeout". |
| incrementLabel | `string` | `'Increase'` | The plus button's accessible name: "More agents", "Longer timeout". |
| size | `'md'\|'sm'\|'xs'` | `'md'` | Height: `md` 34px, `sm` 28px, `xs` 24px inside chips. |
| narrow | `boolean` | `false` | Fit a value of one or two digits (`mg-stepper--narrow`), as in chips. |
| prefix | `string` |  | A unit right before the number, such as `×` (× 3). |
| suffix | `string` |  | A unit right after the number, such as `s` (30 s). |
| disabled | `boolean` | `false` | Disable the buttons and the input. |
| className | `string` |  | Classes for the `mg-stepper` group, the box you lay out. |
| style | `CSSProperties` |  | Inline style of the group, like `className`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Number with − and + buttons, stepped by the script within min and max.

```tsx
const Default = () => (
  <Stepper
    label="Parallel agents"
    decrementLabel="Fewer agents"
    incrementLabel="More agents"
    defaultValue={2}
    min={1}
    max={8}
  />
);
```

### With Unit

Number with a unit after it (`suffix`), the unit also in `inputLabel`.

```tsx
const WithUnit = () => (
  <Stepper
    size="sm"
    label="Timeout"
    inputLabel="Timeout in seconds"
    decrementLabel="Shorter timeout"
    incrementLabel="Longer timeout"
    suffix="s"
    defaultValue={30}
    min={5}
    max={300}
    step={5}
  />
);
```

### Disabled

Locked stepper: disabled buttons and input, the reason in the group's name.

```tsx
const Disabled = () => (
  <Stepper
    label="Workers (locked)"
    inputLabel="Workers"
    decrementLabel="Fewer workers"
    incrementLabel="More workers"
    defaultValue={4}
    disabled
  />
);
```

## More stories

- Small: Small (28px) stepper with a step of 100. (variant, no snippet)
- Extra Small: Extra-small (24px) stepper, as inside chips. (variant, no snippet)
- With Prefix: Number with a unit before it (`prefix`). (variant, no snippet)
- Narrow: Narrow value box for one or two digits. (variant, no snippet)
- In Field: Stepper inside a Field: the visible label points at the input, the hint describes it.
- Keyboard Navigation: Keyboard contract: Enter on the buttons steps, typing changes the value. (variant, no snippet)
- Survives Rerender: Contract test: script stepping, one onChange per click, min/max, re-renders, controlled values. (variant, no snippet)

## Classes

Renders `mg-stepper`, `mg-stepper--narrow`, `mg-stepper--sm`, `mg-stepper--xs`, `mg-stepper__btn`, `mg-stepper__unit`, `mg-stepper__value`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#stepper
