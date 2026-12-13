import preview from '../../../.storybook/preview';
import { Count } from './Count.js';

// parameters.magik must stay a plain literal: the manifest builder reads it from source
const TAG = 'Tag, its own component in the same demo block';

const meta = preview.meta({
  component: Count,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'tags',
      // the counts are in the first stage only; the rest of the block is Tag
      examples: [0],
      demoOnly: {
        'class:mg-tag': TAG,
        'class:mg-tag--cyan': TAG,
        'class:mg-tag--violet': TAG,
        'class:mg-tag--orange': TAG,
        'class:mg-tag--green': TAG,
        'class:mg-tag--yellow': TAG,
        'class:mg-tag--blue': TAG,
        'class:mg-tag--red': TAG,
        'class:mg-tag--outline': TAG,
      },
    },
  },
});

/**
 * How many items a tab or nav item holds: a framed number in Mono.
 * @summary Framed number next to a tab or nav item.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { children: '6' },
});

/**
 * A quiet count without the frame, after a label in a dense list.
 * @summary Bare muted number (`plain`) for a quiet count.
 */
export const Plain = meta.story({
  tags: ['canonical'],
  args: { plain: true, children: '12' },
});

/**
 * Unread items: the number shows, and screen readers hear "3 new".
 * @summary Count with words for screen readers only (`hiddenLabel`): heard as "3 new".
 */
export const WithHiddenLabel = meta.story({
  // the markup is in the sidebar block (#sidebar), not in #tags: not compared
  args: { hiddenLabel: 'new', children: '3' },
});
