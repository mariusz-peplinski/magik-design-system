import preview from '../../../.storybook/preview';
import { Ornament } from './Ornament.js';

const meta = preview.meta({
  component: Ornament,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'ornament' } },
});

/**
 * The masthead of a site or a document: the page's `h1`, at the largest of the three sizes. It is
 * the page's only ornament heading.
 * @summary Masthead of a site or document: the one ornament heading, as the `h1`, at 80px.
 */
export const Masthead = meta.story({
  tags: ['canonical'],
  args: { as: 'h1', size: 'lg', children: 'Księga śladów' },
});

/**
 * A chapter opening in a long document, at the default 60px.
 * @summary Chapter opening at the default 60px.
 */
export const Chapter = meta.story({
  tags: ['canonical'],
  args: { as: 'h2', children: 'Zażółć gęślą jaźń' },
});

/**
 * The smallest size, 40px, for a shorter heading with Polish quotes; the font has „ ” and the dashes.
 * @summary Smallest size (40px), with Polish quotes.
 */
export const Small = meta.story({
  tags: ['canonical'],
  args: { as: 'h3', size: 'sm', children: 'Rozdział 4: „Żadnych cieni”' },
});
