<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Range/Range.tsx or its stories. -->
# Range

Native slider (input type="range") for a value picked by feel; 1px track, ink thumb, no fill.

`import { Range } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-range`

A native slider for a value picked by feel: a size, a zoom, a volume.

## Use when

- A value is picked by feel and seen at once: a sample size, a zoom, a volume.

## Alternatives

- **Stepper**: an exact small number.

## Rules

- MUST: Give the slider an `aria-label` or a label (a Field).
- SHOULD: Put a Mono readout or a Stepper next to it when the number matters, and keep the two in step from your code.

## Props

_No props of its own; native attributes pass through._

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### With Readout

Slider with a Mono readout kept in step by the parent.

```tsx
const WithReadout = function WithReadout() {
  const [size, setSize] = useState(60);
  return (
    <>
      <Range
        min={20}
        max={120}
        step={20}
        value={size}
        onChange={(e) => setSize(e.target.valueAsNumber)}
        aria-label="Sample size"
        style={{ maxWidth: 280 }}
      />{' '}
      <span className="mg-mono">{size} px</span>
    </>
  );
};
```

### Disabled

Disabled slider, the reason in its name.

```tsx
const Disabled = () => (
  <Range
    min={0}
    max={100}
    defaultValue={30}
    aria-label="Volume (locked)"
    disabled
    style={{ maxWidth: 160 }}
  />
);
```

### In Field

Slider in a Field, with a visible label.

```tsx
const InField = () => <Field label="Zoom" hint="Percent of the original size.">
  <Range min={0} max={200} defaultValue={100} />
</Field>;
```

## More stories

- Controlled And Uncontrolled: Contract test: controlled and uncontrolled use, onChange on every move. (variant, no snippet)

## Classes

Renders `mg-mono`, `mg-range`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#range
