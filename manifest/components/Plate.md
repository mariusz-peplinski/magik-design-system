<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Plate/Plate.tsx or its stories. -->
# Plate

Framed box with its label notched into the top edge, for a short record or a few values.

`import { Plate } from 'magik-design-system/react';` · group: Marks · Storybook id: `components-plate`

A plate: a framed box with its label notched into the top edge (`──┤ LABEL ├──`).

## Use when

- A short record or a few values deserve a frame and a name: an entry, a run, a parameter set.

## Alternatives

- **AsciiFigure**: a framed figure of ASCII art (`plate`).
- **SectionRule**: a heading that opens a section, without a frame.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `ReactNode` |  | The label notched into the top edge: a word or two, in Sans capitals ("entry"). |
| meta | `ReactNode` |  | A Mono note after the label, such as an ID ("GŻ-412"). |
| children | `ReactNode` |  | What the plate frames: values, a short record, a figure. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Framed record with a notched label and an ID.

```tsx
const Default = () => <Plate
  label="entry"
  meta="GŻ-412"
  style={{ display: 'grid', gap: 4, minWidth: 240 }}
>
  <span>Migrate database to Postgres 17</span>
  <span>agent · sójka-2</span>
  <span>queue 1/3</span>
</Plate>;
```

## More stories

- Label Only: Label only. (variant, no snippet)

## Classes

Renders `mg-plate`, `mg-plate__label`, `mg-plate__meta`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#plate
