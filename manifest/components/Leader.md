<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Leader/Leader.tsx or its stories. -->
# Leader

Dotted fill between a key and its value in a flex row (decorative).

`import { Leader } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-leader`

A dotted leader: the dots between a key and its value in a flex row (`Executor .

## Use when

- A few key–value pairs in a row layout of your own: a card footer, a receipt, a detail line.

## Alternatives

- **KeyValueList**: a list of keys and values, which draws the same dots.

## Rules

- MUST: Put it in a flex row between the key and the value (`display: flex; align-items: baseline`).

## Props

_No props of its own; native attributes pass through._

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Dots between keys and values in flex rows.

```tsx
const Default = () => <div style={{ display: 'grid', gap: 4, maxWidth: 380 }}>
  <div style={row}>
    <span>Executor</span>
    <Leader />
    <span>agent · sójka-2</span>
  </div>
  <div style={row}>
    <span>Requested by</span>
    <Leader />
    <span>Łukasz Dąb</span>
  </div>
  <div style={row}>
    <span>Time</span>
    <Leader />
    <span>00:12:47</span>
  </div>
</div>;
```

## Classes

Renders `mg-leader`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#dotted-leaders
