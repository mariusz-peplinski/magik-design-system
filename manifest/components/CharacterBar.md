<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/CharacterBar/CharacterBar.tsx or its stories. -->
# CharacterBar

One-line bar of squares ▪▫ for a share, planned work or coloured segments; aria-hidden, with its number next to it.

`import { CharacterBar } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-characterbar`

A character bar: a quantity in one line of squares, whole cells only.

## Use when

- A quantity or share sits in one line: a table cell, a detail panel, a log line, a status line.
- Shares of one whole (time per phase), as coloured segments keyed by a Legend.

## Alternatives

- **Progress**: a 4px line with `role="progressbar"`, for the progress of one task in a form or panel.
- **Spinner**: work of unknown length that needs no bar.

## Rules

- MUST: Put the number or share next to the bar as text (CharacterBarRow, a table cell): the bar is aria-hidden.
- MUST: Give segments their colours (`colors`) and key them with a Legend: segments are told apart by colour, never by glyph.
- MUST NOT: Draw a bar with the shades `░▒▓` or other glyphs: only the squares `▪▫`, which the component writes for you.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| value (required) | `number\|readonly number[]\|'indeterminate'` |  | What the bar shows (`data-mg-bar`): a share 0–100; several shares, one per segment, which need `colors`; or `'indeterminate'`, which scans. |
| plan | `number` |  | Planned cells after the value, as `▫` in the bar colour (`data-mg-plan`), 0–100. |
| colors | `readonly CharacterBarColor[]` |  | One colour per segment, in order (`data-mg-colors`). |
| cells | `number` | `24` | Width of the bar in cells (`data-mg-cells`). |
| tone | `'warn'\|'danger'` |  | A status colour for the whole bar: `warn` near a limit, `danger` at or over it. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Value

A share (0–100) as squares, with its number next to it.

```tsx
const Value = () => <CharacterBarRow label="64%">
  <CharacterBar value={64} cells={24} />
</CharacterBarRow>;
```

### Segments

Coloured segments of one whole; key them with a Legend.

```tsx
const Segments = () => <CharacterBarRow label="share of run time">
  <CharacterBar
    value={[4, 78, 18]}
    colors={['cyan', 'ink', 'violet']}
    cells={24}
  />
</CharacterBarRow>;
```

### Indeterminate

Scanning bar for work of unknown size.

```tsx
const Indeterminate = () => <CharacterBarRow
  label={
    <>
      <Spinner /> loading
    </>
  }
>
  <CharacterBar value="indeterminate" cells={24} />
</CharacterBarRow>;
```

## More stories

- Planned: Done cells, then planned cells, then the rest.
- Warn: Warn colour, near a limit. (variant, no snippet)
- Danger: Danger colour, at or over a limit. (variant, no snippet)
- Complete: Complete: every cell filled. (variant, no snippet)
- Matches Script: Contract test: the component's cells equal the script's for the same settings. (variant, no snippet)
- Survives Rerender: Contract test: script-drawn cells survive re-renders; value changes redraw in place. (variant, no snippet)

## CharacterBarRow

A CharacterBar with its number as text, in one Mono row.

`import { CharacterBarRow } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `ReactNode` |  | The bar's number or share as text ("64%", "47 done · 8 queued"): its text alternative. |
| children | `ReactNode` |  | The `CharacterBar`. |

## Classes

Renders `mg-bar`, `mg-bar--danger`, `mg-bar--warn`, `mg-bar-row`, `mg-bar__empty`, `mg-bar__fill`, `mg-bar__fill--cyan`, `mg-bar__fill--ink`, `mg-bar__fill--violet`, `mg-bar__plan`, `mg-spinner`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#character-bars
- docs/ascii.md#colour
- docs/guidelines.md#ascii
