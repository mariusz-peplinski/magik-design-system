import preview from '../../../.storybook/preview';
import { InlineCode } from './InlineCode.js';

const meta = preview.meta({
  component: InlineCode,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'kbd',
      demoOnly: {
        'class:mg-kbd': 'Key caps, their own component (Kbd)',
        'class:mg-keys': 'Key chords, their own component (Keys, in Kbd)',
        'class:mg-text-ui': 'Type utility around the example sentence; foundations, not this component',
      },
    },
  },
});

/**
 * A parameter, path or token named inside a sentence: it keeps its exact spelling and reads as
 * code without breaking the line.
 * @summary Code inside a sentence (`?q=`), framed in Mono.
 */
export const InSentence = meta.story({
  tags: ['canonical'],
  render: () => (
    <p>
      The <InlineCode>?q=</InlineCode> parameter accepts both spellings.
    </p>
  ),
});
