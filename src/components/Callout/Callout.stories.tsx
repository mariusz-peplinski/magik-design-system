import preview from '../../../.storybook/preview';
import { Prose } from '../Prose/Prose.js';
import { Callout } from './Callout.js';

const meta = preview.meta({
  component: Callout,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'callout' } },
});

/**
 * A summary at the top of an article: the label sits in the top edge and is also the aside's
 * accessible name. Inside `Prose` the callout gets room above and below.
 * @summary "In brief" summary box inside an article.
 */
export const InBrief = meta.story({
  tags: ['canonical'],
  args: { label: 'In brief' },
  render: (args) => (
    <Prose as="article" reading>
      <p>Until now the query “zolc” did not find “żółć”. From 0.9 the search folds characters to their base form.</p>
      <Callout {...args}>
        <ul>
          <li>“zolc” finds “żółć”, and “Lodz” finds “Łódź”.</li>
          <li>
            The API takes either spelling in <code>?q=</code>.
          </li>
        </ul>
      </Callout>
      <p>The details, with the list of exceptions, are in the search documentation.</p>
    </Prose>
  ),
});

/**
 * A disclaimer or side note at the end of a text: the quiet callout has a dashed edge and mute
 * text, so it does not compete with the article.
 * @summary Quiet callout (dashed, mute) for a disclaimer or side note.
 */
export const Quiet = meta.story({
  tags: ['canonical'],
  args: { label: 'Disclaimer', quiet: true },
  render: (args) => (
    <Prose as="article" reading>
      <p>The details, with the list of exceptions, are in the search documentation.</p>
      <Callout {...args}>
        <p>This note describes the state on 6 December 2026. It is not legal or tax advice.</p>
      </Callout>
    </Prose>
  ),
});
