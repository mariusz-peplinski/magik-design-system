import preview from '../../../.storybook/preview';
import { Text } from './Text.js';

const meta = preview.meta({
  component: Text,
  tags: ['autodocs'],
  // parity: only the hero example of the type block is a [data-demo-example] stage
  parameters: { magik: { demo: 'type' } },
});

/**
 * A page heading in the `title` step, as an `h1`: the variant sets the look, `as` the meaning.
 * @summary A page heading: `variant="title"` rendered as an `h1`.
 */
export const Title = meta.story({
  args: { variant: 'title', as: 'h1', children: 'Every run leaves a trace' },
});

/**
 * An ID, a time or a count in Source Code Pro. Mono is for what is measured; words stay in Sans.
 * @summary A measured value (ID, time, count) in Mono; never for words.
 */
export const Mono = meta.story({
  args: { variant: 'mono', children: 'GŻ-412 · 14:02:11 · 47/59' },
});

/**
 * One statement on a site's first screen, 1.5× display: a name or a masthead line of a few short
 * words, once per page. On paper it prints at the display size.
 * @summary Site hero: one short statement per page, 1.5× display, as the page's `h1`.
 */
export const Hero = meta.story({
  tags: ['canonical'],
  args: { variant: 'hero', as: 'h1', children: 'Każdy ślad' },
});

/**
 * Every step of the scale, top to bottom, with the element each one usually takes.
 * @summary The whole type scale, from display to mono.
 */
export const Scale = meta.story({
  tags: ['!manifest'],
  args: { variant: 'ui' },
  render: () => (
    <div style={{ display: 'grid', gap: 18 }}>
      <Text variant="display" as="h1">Każdy ślad</Text>
      <Text variant="title" as="h2">Every run leaves a trace</Text>
      <Text variant="quote" as="blockquote">“Zażółć gęślą jaźń” now passes the whole pipeline.</Text>
      <Text variant="heading" as="h3">Migrate database to Postgres 17</Text>
      <Text variant="subhead" as="h4">Run parameters</Text>
      <Text variant="lead">Gżegżółka records what people and agents did, in one log you can still read half a year later.</Text>
      <Text variant="body">Long text for articles and changelogs: 16/27. Pchnąć w tę łódź jeża lub ośm skrzyń fig.</Text>
      <Text variant="ui" as="p">Interface text: 14/20, the default for controls and tables.</Text>
      <Text variant="small" as="p">Meta and hints: 12.5/17 in the mute tone.</Text>
      <Text variant="label">Caps label</Text>
      <Text variant="mono">GŻ-412 · 14:02:11 · 47/59 · 0123456789</Text>
    </div>
  ),
});

/**
 * Meta and hints under a control or a row, in the mute tone.
 * @summary Meta and hints (12.5/17, mute).
 */
export const Small = meta.story({
  tags: ['!manifest'],
  args: { variant: 'small', as: 'p', children: 'Updated 2 minutes ago by sójka-2.' },
});

/**
 * A caps label over a group of values or a column.
 * @summary Caps label over a group or column.
 */
export const Label = meta.story({
  tags: ['!manifest'],
  args: { variant: 'label', children: 'Parameters' },
});
