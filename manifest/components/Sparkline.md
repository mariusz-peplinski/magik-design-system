<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Sparkline/Sparkline.tsx or its stories. -->
# Sparkline

Inline trend of samples as eighth blocks ▁▂▃▅▇ (aria-hidden), next to its current value as text.

`import { Sparkline } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-sparkline`

A sparkline: a series of samples as one line of eighth blocks `▁▂▃▄▅▆▇`, in Mono.

## Use when

- A trend fits in one line next to its figure: pace, throughput, uptime, latency.

## Alternatives

- **BlockChart**: a trend that deserves a figure of its own, several rows high.
- **CharacterBar**: one share of a whole, not a series.

## Rules

- MUST: Put the figure it stands for next to it as text ("4/min"): the sparkline is aria-hidden.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| values (required) | `readonly number[]` |  | The samples, oldest first (`data-mg-spark`). |
| min | `number` |  | The value drawn as the lowest block (`data-mg-min`). |
| max | `number` |  | The value drawn as the highest block (`data-mg-max`). |
| size | `'md'\|'sm'` | `'md'` | `md` (13px, ink-2) for a figure in a row or panel; `sm` (micro size, mute) for a quiet trend next to a label, such as uptime. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Trend between its label and its current value as text.

```tsx
const Default = () => <p style={{ display: 'flex', alignItems: 'baseline', gap: 12, margin: 0 }}>
  <span>Pace, tables/min</span>
  <Sparkline values={[3, 4, 4, 6, 5, 7, 6, 8, 5, 6, 7, 4]} />
  <span>4/min</span>
</p>;
```

### Fixed Scale

Fixed scale (uptime 90–100), small and quiet.

```tsx
const FixedScale = () => <p style={{ display: 'flex', alignItems: 'baseline', gap: 12, margin: 0 }}>
  <Sparkline
    values={[100, 100, 100, 99, 100, 100, 100, 96, 100, 100, 100, 100, 100, 100, 98, 100, 100, 100, 100, 100]}
    min={90}
    max={100}
    size="sm"
  />
  <span>uptime, 20 days: 99.6%</span>
</p>;
```

## More stories

- Matches Script: Contract test: the component's blocks equal the script's for the same samples. (variant, no snippet)
- Survives Rerender: Contract test: survives re-renders; new samples redraw in place; a new scale remounts; no samples, no blocks. (variant, no snippet)

## Classes

Renders `mg-spark`, `mg-spark--sm`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#sparklines
- docs/ascii.md#when-to-use-it
- docs/guidelines.md#ascii
