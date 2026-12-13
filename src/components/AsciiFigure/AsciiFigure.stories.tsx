import preview from '../../../.storybook/preview';
import { AsciiArt, AsciiTone } from '../AsciiArt/AsciiArt.js';
import { AsciiFigure } from './AsciiFigure.js';

const meta = preview.meta({
  component: AsciiFigure,
  tags: ['autodocs'],
  parameters: {
    magik: { demo: 'figure' },
  },
  decorators: [(Story) => <div style={{ paddingTop: 12 }}><Story /></div>],
});

/**
 * A state the reader should see at a glance, drawn in characters inside a plate whose caption is
 * notched into the frame. The art carries data, so the figure says the same in its description.
 * @summary Plate with data-carrying art and its text alternative.
 */
export const Plate = meta.story({
  tags: ['canonical'],
  args: {
    plate: true,
    caption: 'State after abort',
    description: '47 of 59 tables migrated; the 2.1 GB backup is complete.',
  },
  render: (args) => (
    <AsciiFigure {...args}>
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
    </AsciiFigure>
  ),
});

/**
 * An illustration with an axis under it and a numbered caption below, as in an article. It is
 * decoration, so it has no description.
 * @summary Decorative figure with an axis and a caption below.
 */
export const WithAxis = meta.story({
  tags: ['canonical'],
  args: { axis: ['0', 't'], caption: 'Fig. 1 — density toward the source' },
  render: (args) => (
    <AsciiFigure {...args}>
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
    </AsciiFigure>
  ),
});

/**
 * A small plate at 10/12, for a step in a sequence or a dense piece.
 * @summary Small plate (10/12).
 */
export const Small = meta.story({
  tags: ['canonical'],
  args: { plate: true, size: 'sm', caption: 'Small step' },
  render: (args) => (
    <AsciiFigure {...args}>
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
    </AsciiFigure>
  ),
});
