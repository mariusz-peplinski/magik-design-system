import preview from '../../../.storybook/preview';
import { AsciiArt, AsciiTone } from './AsciiArt.js';

const meta = preview.meta({
  component: AsciiArt,
  subcomponents: { AsciiTone },
  tags: ['autodocs'],
  parameters: {
    magik: { demo: 'ramp' },
  },
});

/**
 * A small piece of art in the three greys: far for the bulk, mid for structure, near for the few
 * brightest cells. Decorative, so hidden from screen readers.
 * @summary Static art in three grey tones, aria-hidden.
 */
export const Tones = meta.story({
  render: (args) => (
    <AsciiArt {...args}>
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
  ),
});

/**
 * The one accent: a single glyph or short run that marks the subject, here the head of a trail.
 * Everything else stays grey.
 * @summary At most one accent glyph, on the subject.
 */
export const Accent = meta.story({
  render: (args) => (
    <AsciiArt {...args}>
      <AsciiTone tone="far">{'. . . .'}</AsciiTone>
      <AsciiTone tone="mid">{' - - ='}</AsciiTone>
      <AsciiTone tone="accent">{' ^'}</AsciiTone>
    </AsciiArt>
  ),
});

/**
 * The glyphs Magik draws with, by family, as a reference: the ramp in its three tones, blocks,
 * squares, box drawing, marks and braille. Here the characters are the content, so the art is not
 * hidden from screen readers.
 * @summary Reference of the covered glyphs (ramp, blocks, squares, box drawing, marks, braille).
 */
export const Glyphs = meta.story({
  tags: ['canonical'],
  args: { decorative: false },
  render: (args) => (
    <AsciiArt {...args}>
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
    </AsciiArt>
  ),
});
