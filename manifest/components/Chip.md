<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Chip/Chip.tsx or its stories. -->
# Chip

Framed item with a palette tag square, label and meta; with controls or a remove ×, or a toggle with `pressed`.

`import { Chip } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-chip`

A 34px framed item in a row of choices: a tag square in a palette colour, a label, an optional Mono meta value, and either inline controls at the extra-small size or a remove `×`.

## Use when

- A row of attached items (files, tables, context) that can be removed or tuned in place.
- A row of filters that toggle on and off (`pressed`).

## Alternatives

- **Tag**: a static label in a palette colour, not a control.
- **Checkbox**: an option in a form, not a row of filters.

## Rules

- SHOULD: Put controls inside a chip at the extra-small size: `Select size="xs"`, `Stepper size="xs"`, `Button size="xs"`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `ReactNode` |  | The label: what the chip stands for ("database", "Needs review"). |
| meta | `ReactNode` |  | A short Mono value after the label: a count or a size ("12", "4.2 kB"). |
| color | `'red'\|'orange'\|'yellow'\|'green'\|'cyan'\|'blue'\|'violet'` |  | The palette colour of the tag square. |
| size | `'md'\|'sm'` | `'md'` | Height: `md` 34px, `sm` 28px, as in the composer. |
| disabled | `boolean` | `false` | Grey the chip out (never dashed). |
| pressed | `boolean` |  | Make the chip a toggle button and say whether it is on (`aria-pressed`). |
| onRemove | `(event: MouseEvent<HTMLButtonElement, MouseEvent>) => void` |  | Show the remove `×` at the end and call this when it is clicked. |
| removeLabel | `string` |  | The remove button's accessible name. |
| children | `ReactNode` |  | Inline controls after the label, at the extra-small size: `Select size="xs"`, `Stepper size="xs"` or `Button size="xs"`, each with its own `aria-label`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Removable

Attached items with meta and a remove ×.

```tsx
const Removable = () => (
  <>
    <Chip color="cyan" label="database" meta="12" onRemove={() => {}} />
    <Chip color="violet" label="schema.sql" meta="4.2 kB" onRemove={() => {}} />
  </>
);
```

### Toggle

Toggle chips (`pressed`) for a row of filters.

```tsx
const Toggle = () => (
  <>
    <Chip color="yellow" label="Needs review" meta="2" pressed onClick={() => {}} />
    <Chip color="blue" label="api" meta="5" pressed={false} onClick={() => {}} />
    <Chip color="red" label="blocked" pressed={false} onClick={() => {}} />
  </>
);
```

### With Controls

Chips with inline xs controls: a select, a stepper, a button.

```tsx
const WithControls = () => (
  <>
    <Chip color="orange" label="Model">
      <Select size="xs" aria-label="Model">
        <option>large</option>
        <option>small</option>
      </Select>
    </Chip>
    <Chip color="green" label="Retries">
      <Stepper size="xs" label="Retries" decrementLabel="Fewer retries" incrementLabel="More retries" defaultValue={3} min={0} max={9} />
    </Chip>
    <Chip label="Context">
      <Button variant="ghost" size="xs">
        Edit
      </Button>
    </Chip>
  </>
);
```

## More stories

- Disabled: Disabled chips: grey, a remove button inside still works. (variant, no snippet)
- Colours: The seven palette colours and the neutral tag. (variant, no snippet)
- Small: Small (28px) chips, as in the composer. (variant, no snippet)
- Keyboard Navigation: Keyboard contract: Space toggles a filter chip, Enter on × removes a chip. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--xs`, `mg-chip`, `mg-chip--blue`, `mg-chip--cyan`, `mg-chip--green`, `mg-chip--orange`, `mg-chip--red`, `mg-chip--violet`, `mg-chip--yellow`, `mg-chip__label`, `mg-chip__meta`, `mg-chip__remove`, `mg-chip__tag`, `mg-input`, `mg-input--xs`, `mg-select`, `mg-select--xs`, `mg-stepper`, `mg-stepper--xs`, `mg-stepper__btn`, `mg-stepper__value`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#chip
