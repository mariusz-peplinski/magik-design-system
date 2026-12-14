<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/BlockChart/BlockChart.tsx or its stories. -->
# BlockChart

Multi-row chart of values in eighth blocks, drawn by js/magik.js to its width; aria-hidden, with a required text summary.

`import { BlockChart } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-blockchart`

A block chart: one column per value in eighth blocks `▁▂▃▄▅▆▇█`, several rows high, with a dotted top where a column is empty.

## Use when

- A series deserves a figure of its own: progress over time, a count per hour.

## Alternatives

- **Sparkline**: the same kind of series in one line of text, next to its figure.

## Rules

- MUST: Load js/magik.js (`import 'magik-design-system'`): it draws the chart; without it only the summary is there.
- MUST: Give the chart a `summary` that says what it shows: the chart and its axis are hidden from screen readers.
- SHOULD: Put it in an AsciiFigure with the range in `captionMeta` and the first and last time on its `axis`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| values (required) | `readonly number[]` |  | The values, oldest first (`data-mg-blockchart`): one column per value. |
| max | `number` |  | The value of a full column (`data-mg-max`). |
| rows | `number` | `5` | Height in rows (`data-mg-rows`); each row is eight steps of an eighth block. |
| summary (required) | `string` |  | What the chart shows, for screen readers (rendered after the chart as `mg-sr` text): "From 14:02 to 14:14, 47 of 59 tables were migrated." The chart itself is aria-hidden. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### In Plate

Chart in a plate: range in the caption, times on the axis, text summary.

```tsx
const InPlate = () => <AsciiFigure plate caption="Tables over time" captionMeta="0–59" axis={['14:02', '14:14']} style={{ maxWidth: 380 }}>
  <BlockChart
    values={[0, 4, 9, 15, 21, 26, 31, 38, 41, 43, 45, 47]}
    max={59}
    rows={5}
    summary="From 14:02 to 14:14, 47 of 59 tables were migrated."
  />
</AsciiFigure>;
```

## More stories

- Short: Three rows high, for a smaller panel. (variant, no snippet)
- Survives Rerender: Contract test: script-drawn chart survives re-renders; data, max and width redraw in place. (variant, no snippet)

## Classes

Renders `mg-ascii`, `mg-ascii--plate`, `mg-ascii__art`, `mg-ascii__axis`, `mg-ascii__cap`, `mg-ascii__far`, `mg-plate__meta`, `mg-sr`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#block-chart
- docs/guidelines.md#ascii
