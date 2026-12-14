<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Tooltip/Tooltip.tsx or its stories. -->
# Tooltip

Inverse-ink hint on hover and focus for a control, usually an icon button; Escape hides it.

`import { Tooltip } from 'magik-design-system/react';` · group: Overlays · Storybook id: `components-tooltip`

A short label in inverse ink that CSS shows above its trigger on hover and on keyboard focus (`mg-tooltip`).

## Use when

- An icon-only button or a terse control needs its name or shortcut shown on hover and focus.

## Alternatives

- **Field** (its `hint`): help that must always be visible under a field.

## Rules

- MUST: Wrap one focusable trigger, so keyboard users see the bubble on focus.
- SHOULD NOT: Put anything a person needs to act on in the bubble: it cannot be hovered or clicked.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `ReactNode` |  | What the bubble says: the name of the action, a few words ("Copy link"). |
| shortcut | `readonly string[]` |  | The action's keyboard shortcut, shown as key caps after the label, one entry per key: `['L']`. |
| side | `'top'\|'bottom'` | `'top'` | The side the bubble opens on (`data-mg-side="bottom"` for `bottom`). |
| align | `'start'\|'end'` | `'start'` | The trigger edge the bubble lines up with (`data-mg-align="end"` for `end`). |
| children (required) | `ReactElement<{ 'aria-describedby'?: string; }, string\|JSXElementConstructor<any>>` |  | The trigger: one focusable element, usually a `Button`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Icon Button

Name and shortcut of an icon-only button, on hover and focus.

```tsx
const IconButton = () => (
  <Tooltip label="Copy link" shortcut={['L']}>
    <Button variant="ghost" size="sm" iconOnly glyph="#" aria-label="Copy link" />
  </Tooltip>
);
```

### Below

Opens below the trigger (`side="bottom"`), for controls at the top of a window.

```tsx
const Below = () => (
  <Tooltip label="Opens below the trigger" side="bottom">
    <Button size="sm">Below</Button>
  </Tooltip>
);
```

### End Aligned

Aligned to the trigger's right edge (`align="end"`), for controls at the end of a row.

```tsx
const EndAligned = () => (
  <Tooltip label="Aligned to the right edge" align="end">
    <Button size="sm">End-aligned</Button>
  </Tooltip>
);
```

## More stories

- Keyboard Contract: Contract test: focus shows it, Escape hides it, focusing again shows it. (variant, no snippet)
- Survives Rerender: Contract test: the script's flip at the window edge survives re-renders. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--icon`, `mg-btn--secondary`, `mg-btn--sm`, `mg-btn__glyph`, `mg-kbd`, `mg-tooltip`, `mg-tooltip__bubble`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#tooltip
