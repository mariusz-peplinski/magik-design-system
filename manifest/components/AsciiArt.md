<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/AsciiArt/AsciiArt.tsx or its stories. -->
# AsciiArt

Static ASCII art (`pre`), aria-hidden by default; colour it with AsciiTone, frame it with AsciiFigure.

`import { AsciiArt } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-asciiart`

Static ASCII art: a `pre` in Mono at the ASCII size (12/14, or 10/12 inside a small figure), with no wrapping, ligatures or letter spacing, cut off by its box rather than reflowed.

## Use when

- A figure of the product's own subject, where another system would use an illustration.

## Alternatives

- **AsciiPiece**: art that moves (a pure `frame(t)` animated by js/magik.js).
- **AsciiTrace or AsciiField**: the ready-made ridge and living field.

## Rules

- MUST: Use only glyphs Source Code Pro or Magik Glyphs contain (the ramp ` .:-=+*#%@`, blocks `▁▂▃▄▅▆▇█`, squares `▪▫`, braille, box drawing, `← ↑ → ↓ ✓ × » · …`).
- MUST: Give art that carries data a text alternative: AsciiFigure's `description`.
- MUST NOT: Use the shades `░▒▓`, `✕`, `⋯`, `◇` or emoji.
- SHOULD: Keep one ramp per piece; do not mix the character ramp with block glyphs in one field.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| decorative | `boolean` | `true` | Hide the art from screen readers (`aria-hidden`). |
| children | `ReactNode` |  | The art: text and `AsciiTone` spans. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Tones

Static art in three grey tones, aria-hidden.

```tsx
const Tones = () => <AsciiArt>
  <AsciiTone tone="far">{'   .:-'}</AsciiTone>
  <AsciiTone tone="mid">=+*+=</AsciiTone>
  <AsciiTone tone="far">{'-:.\n .:'}</AsciiTone>
  <AsciiTone tone="mid">=*</AsciiTone>
  <AsciiTone tone="near">#%@%#</AsciiTone>
  <AsciiTone tone="mid">*=</AsciiTone>
  <AsciiTone tone="far">{':.\n   .:-'}</AsciiTone>
  <AsciiTone tone="mid">=+*+=</AsciiTone>
  <AsciiTone tone="far">-:.</AsciiTone>
</AsciiArt>;
```

### Accent

At most one accent glyph, on the subject.

```tsx
const Accent = () => <AsciiArt>
  <AsciiTone tone="far">{'. . . .'}</AsciiTone>
  <AsciiTone tone="mid">{' - - ='}</AsciiTone>
  <AsciiTone tone="accent">{' ^'}</AsciiTone>
</AsciiArt>;
```

### Glyphs

Reference of the covered glyphs (ramp, blocks, squares, box drawing, marks, braille).

```tsx
const Glyphs = () => <AsciiArt decorative={false}>
  <AsciiTone tone="far">{' .:-'}</AsciiTone>
  <AsciiTone tone="mid">=+*</AsciiTone>
  <AsciiTone tone="near">#%@</AsciiTone>
  {'      ramp, far → near\n'}
  <AsciiTone tone="near">▁▂▃▄▅▆▇█</AsciiTone>
  {'        blocks (sparks, charts)\n'}
  <AsciiTone tone="near">▪▪▪</AsciiTone>
  <AsciiTone tone="far">▫▫</AsciiTone>
  {'           squares (character bars)\n'}
  <AsciiTone tone="mid">─│┌┐└┘├┤┬┴┼</AsciiTone>
  {'     box drawing\n'}
  <AsciiTone tone="near">← ↑ → ↓ ✓ × » · …</AsciiTone>
  {'  marks\n'}
  <AsciiTone tone="near">⠁⡀⣀⣤⣶⣿</AsciiTone>
  {'          braille (spinners)'}
</AsciiArt>;
```

## AsciiTone

A run of ASCII art in one of the three greys, ink or the single accent.

`import { AsciiTone } from 'magik-design-system/react';`

- MUST: Use `accent` for at most one glyph or one short run per piece, on the subject.
- MUST NOT: Colour by position, as a rainbow or a gradient across the piece.

| Prop | Type | Default | Description |
|---|---|---|---|
| tone (required) | `'far'\|'mid'\|'near'\|'ink'\|'accent'` |  | The tone: `far` for the bulk of a texture, `mid` for structure and trails, `near` for the few brightest cells, `ink` for a value in full ink, `accent` for at most one glyph or short run that marks the subject. |
| children | `ReactNode` |  | The characters in this tone. |

## Classes

Renders `mg-ascii__art`, `mg-ascii__far`, `mg-ascii__mid`, `mg-ascii__near`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#ramp-and-glyphs
- docs/ascii.md#glyphs
- docs/guidelines.md#ascii
