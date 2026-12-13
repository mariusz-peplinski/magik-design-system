<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/GlyphGrid/GlyphGrid.tsx or its stories. -->
# GlyphGrid

Specimen grid of a font's characters, one per cell with a mono code point or name under it.

`import { GlyphGrid } from 'magik-design-system/react';` · group: Data · Storybook id: `components-glyphgrid`

Shows the characters of a font, one per cell, each with a mono caption under it: the code point, a name or a key.

## Use when

- Documenting which characters a face has: a font specimen, a glyph set, a key map.

## Alternatives

- **KeyValueList**: named facts, not characters to look at.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| font | `GlyphGridFont` |  | The face the glyphs are shown in (`--mg-glyphs-font`): `mono`, `sans`, `ornament`, or any CSS `font-family` value. |
| size | `string\|number` |  | Glyph size (`--mg-glyphs-size`); a number is in pixels. |
| cellWidth | `string\|number` |  | The least width of a cell (`--mg-glyphs-cell`); a number is in pixels. |
| children | `ReactNode` |  | `GlyphGridItem` elements, one per character. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Specimen

Font specimen: characters of one face, each with its code point.

```tsx
const Specimen = () => <GlyphGrid font="ornament" size={60}>
  {POLISH.map((glyph) => (
    <GlyphGridItem key={glyph} glyph={glyph} />
  ))}
</GlyphGrid>;
```

### Named

Glyph set captioned with names instead of code points.

```tsx
const Named = () => <GlyphGrid>
  <GlyphGridItem glyph="^" code="current" />
  <GlyphGridItem glyph="✓" code="done" />
  <GlyphGridItem glyph="×" code="error" />
  <GlyphGridItem glyph="▪" code="bar fill" />
  <GlyphGridItem glyph="▫" code="bar empty" />
  <GlyphGridItem glyph="…" code="more" />
</GlyphGrid>;
```

## More stories

- Compact: Smaller glyphs and narrower cells for long sets. (variant, no snippet)

## GlyphGridItem

One character of a GlyphGrid, with its code point (or a name) under it.

`import { GlyphGridItem } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| glyph (required) | `string` |  | The character shown large. |
| code | `ReactNode` |  | The caption under it, in Mono: the code point, a name or a key. |

## Classes

Renders `mg-glyphs`, `mg-glyphs__code`, `mg-glyphs__glyph`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#glyph-grid
