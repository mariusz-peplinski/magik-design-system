<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Swatches/Swatches.tsx or its stories. -->
# Swatches

Radio group of palette colour squares; the chosen one has an ink ring and a ✓.

`import { Swatches } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-swatches`

Picks one of the seven palette colours (for a tag, a label, a calendar): a radio group of squares, the chosen one with an ink ring and a `✓`, so the choice never rests on colour alone.

## Use when

- A person picks a colour for a tag, a label, a persona or a calendar.

## Alternatives

- **Select**: a choice that is not a colour.

## Rules

- MUST: Name every swatch (`label`): it is read out, and shown as the tooltip.
- SHOULD: Put the `none` and `neutral` swatches before the seven palette colours.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | What the colour is for ("Tag colour"): the group's accessible name (`aria-label`). |
| name | `string` |  | The `name` of the radios. |
| value | `string` |  | The chosen swatch's `value`, when the parent keeps the choice (controlled). |
| defaultValue | `string` |  | The swatch chosen at first, when the group keeps the choice itself (uncontrolled). |
| onValueChange | `(value: string, event: ChangeEvent<HTMLInputElement, Element>) => void` |  | Called with the new value when a person picks a swatch. |
| children | `ReactNode` |  | The `Swatch` elements: `none` and `neutral` first, then the palette colours. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Tag Colour

The seven palette colours as a radio group; one disabled with its reason.

```tsx
const TagColour = () => <Swatches label="Tag colour" defaultValue="green">
  <Swatch color="red" label="Red" />
  <Swatch color="orange" label="Orange" />
  <Swatch color="yellow" label="Yellow" />
  <Swatch color="green" label="Green" />
  <Swatch color="cyan" label="Cyan" />
  <Swatch color="blue" label="Blue" />
  <Swatch color="violet" label="Violet (in use)" title="Violet, in use" disabled />
</Swatches>;
```

### Stored As Hex

Swatches that store hex fills, with "no colour" and neutral grey first.

```tsx
const StoredAsHex = () => <Swatches
  label="Persona colour"
  defaultValue="#8a8f98"
>
  <Swatch color="none" label="No colour" />
  <Swatch color="neutral" label="Grey" value="#8a8f98" />
  <Swatch color="red" label="Red" value="#e06479" />
  <Swatch color="green" label="Green" value="#8db456" />
  <Swatch color="blue" label="Blue" value="#599fd8" />
</Swatches>;
```

## More stories

- Keyboard Navigation: Keyboard contract: arrows move the choice; controlled value; names and tooltips. (variant, no snippet)

## Swatch

One colour square of Swatches, named by its label.

`import { Swatch } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| color (required) | `'red'\|'orange'\|'yellow'\|'green'\|'cyan'\|'blue'\|'violet'\|'neutral'\|'none'` |  | The colour of the square. |
| label (required) | `string` |  | The swatch's name ("Red", "Violet (in use)"): read out by screen readers (`mg-sr`), and the tooltip unless `title` says otherwise. |
| title | `string` |  | The tooltip, when it should differ from `label` ("Violet, in use"). |
| value | `string` |  | What the radio submits and what `onValueChange` receives: the colour name by default (an empty string for `none`). |
| className | `string` |  | Classes for the `<label class="mg-swatch">`. |
| style | `CSSProperties` |  | Inline style of the label, like `className`. |

## Classes

Renders `mg-sr`, `mg-swatch`, `mg-swatch--blue`, `mg-swatch--cyan`, `mg-swatch--green`, `mg-swatch--neutral`, `mg-swatch--none`, `mg-swatch--orange`, `mg-swatch--red`, `mg-swatch--violet`, `mg-swatch--yellow`, `mg-swatch__box`, `mg-swatches`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#swatches
