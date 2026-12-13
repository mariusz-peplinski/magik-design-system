import preview from '../../../.storybook/preview';
import { GlyphGrid, GlyphGridItem } from './GlyphGrid.js';

const meta = preview.meta({
  component: GlyphGrid,
  subcomponents: { GlyphGridItem },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'glyphs' } },
});

const POLISH = ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż', '„', '—', '…'];

/**
 * A specimen of a face's characters, here the Polish letters and punctuation of the ornament
 * face at 60px. The caption under each glyph is its code point, filled in by the item.
 * @summary Font specimen: characters of one face, each with its code point.
 */
export const Specimen = meta.story({
  tags: ['canonical'],
  args: { font: 'ornament', size: 60 },
  render: (args) => (
    <GlyphGrid {...args}>
      {POLISH.map((glyph) => (
        <GlyphGridItem key={glyph} glyph={glyph} />
      ))}
    </GlyphGrid>
  ),
});

/**
 * The marks an interface may use, in the default Mono face, captioned with what they are for
 * instead of a code point.
 * @summary Glyph set captioned with names instead of code points.
 */
export const Named = meta.story({
  render: (args) => (
    <GlyphGrid {...args}>
      <GlyphGridItem glyph="^" code="current" />
      <GlyphGridItem glyph="✓" code="done" />
      <GlyphGridItem glyph="×" code="error" />
      <GlyphGridItem glyph="▪" code="bar fill" />
      <GlyphGridItem glyph="▫" code="bar empty" />
      <GlyphGridItem glyph="…" code="more" />
    </GlyphGrid>
  ),
});

/**
 * Narrower cells and smaller glyphs, for a long set such as a full braille block.
 * @summary Smaller glyphs and narrower cells for long sets.
 */
export const Compact = meta.story({
  tags: ['!manifest'],
  args: { size: 28, cellWidth: 64 },
  render: (args) => (
    <GlyphGrid {...args}>
      {Array.from('⣀⣤⣶⣿⡇⠿⠛⠉', (glyph) => (
        <GlyphGridItem key={glyph} glyph={glyph} />
      ))}
    </GlyphGrid>
  ),
});
