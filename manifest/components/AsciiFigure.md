<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/AsciiFigure/AsciiFigure.tsx or its stories. -->
# AsciiFigure

Captioned ASCII figure; `plate` frames it with the caption notched in the top edge.

`import { AsciiFigure } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-asciifigure`

A figure of ASCII art with a caption: a `figure` holding the art (`AsciiArt`, `AsciiPiece`, `BlockChart`), an optional axis, and the caption under it, or notched into the top edge of a frame with `plate`.

## Use when

- One idea per page deserves a picture: an article figure, a dialog, a 404, a chart of the product's own data.

## Alternatives

- **EmptyState**: the dashed plate with a quiet figure for a view with nothing in it.
- **Plate**: a framed, labelled box for text and values rather than art.

## Rules

- MUST: Give a figure that carries data a `description`: the art and the axis are hidden from screen readers.
- SHOULD: Keep to one plate per app screen (the empty state); a site may have one large plate per page.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| caption | `ReactNode` |  | The caption (`figcaption`): "Fig. |
| captionMeta | `ReactNode` |  | A Mono note after the caption, such as the range of a chart ("0–59"). |
| plate | `boolean` | `false` | Frame the figure and notch the caption into its top edge (`mg-ascii--plate`). |
| size | `'md'\|'sm'` | `'md'` | `md` 12/14 by default; `sm` 10/12 for small plates and dense pieces (`mg-ascii--sm`). |
| axis | `readonly ReactNode[]` |  | Labels along a rule under the art (`mg-ascii__axis`), spread from start to end: `['0', 't']` or the first and last time. |
| description | `ReactNode` |  | The text alternative of art that carries data, read by screen readers only (`mg-sr`): "47 of 59 tables migrated; the 2.1 GB backup is complete." Leave it out for decoration. |
| children | `ReactNode` |  | The art: an `AsciiArt`, an `AsciiPiece`, a `BlockChart`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Plate

Plate with data-carrying art and its text alternative.

```tsx
const Plate = () => <AsciiFigure
  plate
  caption="State after abort"
  description="47 of 59 tables migrated; the 2.1 GB backup is complete."
>
  <AsciiArt>
    <AsciiTone tone="mid">{'tables '}</AsciiTone>
    <AsciiTone tone="near">███████████████████▌</AsciiTone>
    <AsciiTone tone="ink">│</AsciiTone>
    <AsciiTone tone="far">····</AsciiTone>
    <AsciiTone tone="mid">{'  47/59'}</AsciiTone>
    {'\n'}
    <AsciiTone tone="mid">{'copy   '}</AsciiTone>
    <AsciiTone tone="near">████████████████████████</AsciiTone>
    <AsciiTone tone="mid">{'  2.1 GB ✓'}</AsciiTone>
  </AsciiArt>
</AsciiFigure>;
```

### With Axis

Decorative figure with an axis and a caption below.

```tsx
const WithAxis = () => <AsciiFigure
  axis={['0', 't']}
  caption="Fig. 1 — density toward the source"
>
  <AsciiArt>
    <AsciiTone tone="far">{'      .  .:.\n   .:-'}</AsciiTone>
    <AsciiTone tone="mid">=+*+=</AsciiTone>
    <AsciiTone tone="far">{'-:.\n .:'}</AsciiTone>
    <AsciiTone tone="mid">=*</AsciiTone>
    <AsciiTone tone="near">#%@%#</AsciiTone>
    <AsciiTone tone="mid">*=</AsciiTone>
    <AsciiTone tone="far">{':.\n   .:-'}</AsciiTone>
    <AsciiTone tone="mid">=+*+=</AsciiTone>
    <AsciiTone tone="far">{'-:.\n      .  .:.'}</AsciiTone>
  </AsciiArt>
</AsciiFigure>;
```

### Small

Small plate (10/12).

```tsx
const Small = () => <AsciiFigure plate size="sm" caption="Small step">
  <AsciiArt>
    <AsciiTone tone="far">{'   .:-'}</AsciiTone>
    <AsciiTone tone="mid">=+*+=</AsciiTone>
    <AsciiTone tone="far">{'-:.\n .:'}</AsciiTone>
    <AsciiTone tone="mid">=*</AsciiTone>
    <AsciiTone tone="near">#%@%#</AsciiTone>
    <AsciiTone tone="mid">*=</AsciiTone>
    <AsciiTone tone="far">{':.\n   .:-'}</AsciiTone>
    <AsciiTone tone="mid">=+*+=</AsciiTone>
    <AsciiTone tone="far">-:.</AsciiTone>
  </AsciiArt>
</AsciiFigure>;
```

## Classes

Renders `mg-ascii`, `mg-ascii--plate`, `mg-ascii--sm`, `mg-ascii__art`, `mg-ascii__axis`, `mg-ascii__cap`, `mg-ascii__far`, `mg-ascii__ink`, `mg-ascii__mid`, `mg-ascii__near`, `mg-sr`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#figure
- docs/ascii.md#when-to-use-it
- docs/guidelines.md#ascii
