import preview from '../../../.storybook/preview';
import { Caret, Kicker, Wordmark } from './Caret.js';

const meta = preview.meta({
  component: Caret,
  subcomponents: { Wordmark, Kicker },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'caret',
      demoOnly: {
        'class:mg-text-ui': 'Typography utility of the demo stage around the hover marker, not part of the caret',
      },
    },
  },
});

/**
 * The marker of what is current, before the label of the current nav item, table row or palette
 * option. The element it marks says so to screen readers with `aria-current` or `aria-selected`.
 * @summary `^` before the current item; the item itself carries `aria-current`.
 */
export const Current = meta.story({
  render: (args) => (
    <a href="#runs" aria-current="page">
      <Caret {...args} /> Runs
    </a>
  ),
});

/**
 * The product's mark when it has no logo of its own: the caret and the name, linking home.
 * @summary Wordmark: caret + product name as the home link.
 */
export const InWordmark = meta.story({
  tags: ['canonical'],
  render: () => <Wordmark href="#caret">gżegżółka</Wordmark>,
});

/**
 * A small uppercase line above a title, led by the caret: the section, series or version the
 * title belongs to.
 * @summary Kicker: caret before a small uppercase line above a title.
 */
export const BeforeKicker = meta.story({
  tags: ['canonical'],
  render: () => (
    <Kicker>
      <a href="#caret">Logbook · version 0.9</a>
    </Kicker>
  ),
});

/**
 * The hover form: the same mark in mute grey, for the row or item under the pointer.
 * @summary Mute caret, the hover form of the marker.
 */
export const Mute = meta.story({
  tags: ['canonical', '!manifest'],
  args: { mute: true },
  render: (args) => (
    <span>
      <Caret {...args} /> hover marker
    </span>
  ),
});
