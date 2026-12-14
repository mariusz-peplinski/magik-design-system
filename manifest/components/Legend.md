<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Legend/Legend.tsx or its stories. -->
# Legend

Key of a segmented CharacterBar: square swatch in the segment's colour, name and value.

`import { Legend } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-legend`

A legend: the key of a stacked character bar or a chart.

## Use when

- A CharacterBar has segments, or a chart has series, that need names.

## Rules

- MUST: Name every segment in words: the swatch is aria-hidden and colour alone carries nothing.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | `LegendItem` elements, one per segment, in the bar's order. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### With Bar

Key under a segmented CharacterBar, same colours and order.

```tsx
const WithBar = () => <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
  <CharacterBar value={[4, 78, 18]} colors={['cyan', 'ink', 'violet']} cells={28} />
  <Legend>
    <LegendItem color="cyan" value="0:29">backup</LegendItem>
    <LegendItem color="ink" value="10:00">migration</LegendItem>
    <LegendItem color="violet" value="2:18">manual index</LegendItem>
  </Legend>
</div>;
```

## More stories

- Planned: Done and planned entries (`▪` and `▫`). (variant, no snippet)

## LegendItem

One legend entry: coloured square swatch, name, value.

`import { LegendItem } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| color (required) | `'red'\|'orange'\|'yellow'\|'green'\|'cyan'\|'blue'\|'violet'\|'ink'\|'mute'` |  | The segment's colour, as in the bar's `colors`: a palette name, `ink` or `mute`. |
| glyph | `'▪'\|'▫'` | `'▪'` | The swatch: `▪` for a done or filled segment, `▫` for a planned one, as the bar draws them. |
| value | `ReactNode` |  | The segment's value, in Mono after its name ("0:29", "12%"). |
| children | `ReactNode` |  | The segment's name ("backup"). |

## Classes

Renders `mg-bar`, `mg-bar__empty`, `mg-bar__fill`, `mg-bar__fill--cyan`, `mg-bar__fill--ink`, `mg-bar__fill--violet`, `mg-legend`, `mg-legend__item`, `mg-legend__swatch`, `mg-legend__swatch--cyan`, `mg-legend__swatch--ink`, `mg-legend__swatch--violet`, `mg-legend__value`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#legend
- docs/ascii.md#colour
