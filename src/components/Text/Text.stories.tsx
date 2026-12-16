import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Reading } from '../Reading/Reading.js';
import { Text, type TextVariant } from './Text.js';

const meta = preview.meta({
  component: Text,
  tags: ['autodocs'],
  // parity: the hero and readout examples of the type block are its [data-demo-example] stages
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
      <Text variant="readout">2m 14s</Text>
    </div>
  ),
});

/**
 * One measured value that is the main thing in its place: Source Code Pro at the title size and
 * leading (36/40), with tabular figures. A caps label names it; a small line gives its context.
 * @summary A large measured value (count, duration, rate) under a caps label.
 */
export const Readout = meta.story({
  tags: ['canonical'],
  args: { variant: 'readout', as: 'div', children: '2m 14s' },
  render: (args) => (
    <div>
      <Text variant="label" as="div">Median run time</Text>
      <Text {...args} />
      <Text variant="small" as="p">Across 128 runs today</Text>
    </div>
  ),
});

/** Each step with the letter-spacing its `--mg-type-*` token names, and what `font` resets. */
const OWN_CSS: Record<Exclude<TextVariant, 'hero'>, { letterSpacing: string; textTransform?: 'uppercase'; fontVariantNumeric?: 'tabular-nums'; sample: string }> = {
  display: { letterSpacing: 'var(--mg-tracking-display)', sample: 'Każdy ślad' },
  title: { letterSpacing: 'var(--mg-tracking-title)', sample: 'Every run leaves a trace' },
  quote: { letterSpacing: 'var(--mg-tracking-quote)', sample: '“Zażółć gęślą jaźń” passes.' },
  heading: { letterSpacing: 'var(--mg-tracking-heading)', sample: 'Migrate database to Postgres 17' },
  subhead: { letterSpacing: 'var(--mg-tracking-ui)', sample: 'Run parameters' },
  lead: { letterSpacing: 'var(--mg-tracking-ui)', sample: 'One log you can still read half a year later.' },
  body: { letterSpacing: 'var(--mg-tracking-ui)', sample: 'Pchnąć w tę łódź jeża lub ośm skrzyń fig.' },
  ui: { letterSpacing: 'var(--mg-tracking-ui)', sample: 'Interface text for controls and tables.' },
  small: { letterSpacing: 'var(--mg-tracking-ui)', sample: 'Updated 2 minutes ago.' },
  label: { letterSpacing: 'var(--mg-tracking-caps)', textTransform: 'uppercase', sample: 'Parameters' },
  mono: { letterSpacing: '0', fontVariantNumeric: 'tabular-nums', sample: 'GŻ-412 · 14:02:11' },
  readout: { letterSpacing: 'var(--mg-tracking-title)', fontVariantNumeric: 'tabular-nums', sample: '2m 14s' },
};
const COMPARED = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textTransform', 'fontVariantNumeric'] as const;

/**
 * Type in your own CSS: `font: var(--mg-type-<step>)` sets weight, size, line height and family in
 * one declaration; the letter-spacing the token names follows it, and `tabular-nums` comes after
 * `font`. Each step shows Text above and the same step set in CSS below; they compute the same,
 * also inside Reading.
 * @summary Each step set with its `--mg-type-*` token in CSS, beside Text.
 */
export const OwnCss = meta.story({
  tags: ['!manifest'],
  args: { variant: 'ui' },
  render: () => (
    <div style={{ display: 'grid', gap: 18 }}>
      {Object.entries(OWN_CSS).map(([step, { sample, ...rest }]) => (
        <div key={step}>
          <Text variant={step as TextVariant} as="div" data-testid={`text-${step}`}>{sample}</Text>
          <div data-testid={`css-${step}`} style={{ font: `var(--mg-type-${step})`, ...rest }}>{sample}</div>
        </div>
      ))}
      <Reading>
        <Text variant="body" as="div" data-testid="reading-text-body">{OWN_CSS.body.sample}</Text>
        <div data-testid="reading-css-body" style={{ font: 'var(--mg-type-body)', letterSpacing: OWN_CSS.body.letterSpacing }}>{OWN_CSS.body.sample}</div>
      </Reading>
    </div>
  ),
  play: async ({ canvas }) => {
    const same = async (a: string, b: string) => {
      const x = getComputedStyle(canvas.getByTestId(a));
      const y = getComputedStyle(canvas.getByTestId(b));
      for (const p of COMPARED) await expect(`${b} ${p}: ${y[p]}`).toBe(`${b} ${p}: ${x[p]}`);
    };
    for (const step of Object.keys(OWN_CSS)) await same(`text-${step}`, `css-${step}`);
    await same('reading-text-body', 'reading-css-body');
    await same('text-body', 'reading-css-body');
  },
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
