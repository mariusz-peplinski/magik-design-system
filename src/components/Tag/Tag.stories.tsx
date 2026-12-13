import preview from '../../../.storybook/preview';
import { Text } from '../Text/Text.js';
import { Tag } from './Tag.js';

const meta = preview.meta({
  component: Tag,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'tags',
      demoOnly: {
        'class:mg-count': 'Count, its own component in the same demo block',
        'class:mg-count--plain': 'Count, its own component in the same demo block',
      },
    },
  },
});

/**
 * The category of an item in a list, a card or a row: a palette square and a word.
 * @summary Category of an item: a palette square + word.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { color: 'cyan', children: 'database' },
});

/**
 * A tag inside a heading, a speaker line or an @mention: it keeps its square but takes the
 * heading's font, size and colour.
 * @summary Tag inside a heading or sentence (`inline`): takes the text's font and colour.
 */
export const Inline = meta.story({
  tags: ['canonical'],
  args: { inline: true, color: 'red', children: 'checkout' },
  render: (args) => (
    <Text as="h4" variant="heading" style={{ margin: 0 }}>
      Incident review: <Tag {...args} />
    </Text>
  ),
});

/**
 * A provisional category, such as a draft: a hollow square.
 * @summary Provisional category (`outline`): a hollow square.
 */
export const Outline = meta.story({
  tags: ['canonical'],
  args: { outline: true, children: 'draft' },
});

/**
 * Every palette colour, as a row of tags tells categories apart. Without `color` the square is
 * grey.
 * @summary The seven palette colours and the grey default.
 */
export const Colors = meta.story({
  tags: ['canonical', '!manifest'],
  render: () => (
    <>
      <Tag color="cyan">database</Tag> <Tag color="violet">search</Tag> <Tag color="orange">invoices</Tag>{' '}
      <Tag color="green">docs</Tag> <Tag color="yellow">billing</Tag> <Tag color="blue">api</Tag>{' '}
      <Tag color="red">incident</Tag> <Tag>dependencies</Tag>
    </>
  ),
});

/**
 * @mentions and categories inside a sentence.
 * @summary Inline tags inside a sentence: an @mention and a category.
 */
export const InSentence = meta.story({
  tags: ['canonical', '!manifest'],
  render: () => (
    <Text as="p" variant="ui" style={{ margin: 0 }}>
      Handed over to <Tag inline color="violet">@sójka-2</Tag> at 14:02, with <Tag inline color="cyan">database</Tag> locked.
    </Text>
  ),
});
