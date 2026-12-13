import preview from '../../../.storybook/preview';
import { Kbd, Keys } from './Kbd.js';

const meta = preview.meta({
  component: Kbd,
  subcomponents: { Keys },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'kbd',
      demoOnly: {
        'class:mg-icode': 'Inline code, its own component (InlineCode)',
        'class:mg-text-ui': 'Type utility around the inline-code example; foundations, not this component',
      },
    },
  },
});

/**
 * A chord: the keys pressed together, grouped so they read as one shortcut.
 * @summary Chord of keys pressed together (`Ctrl` `K`), grouped in Keys.
 */
export const Chord = meta.story({
  tags: ['canonical'],
  render: () => (
    <Keys>
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
    </Keys>
  ),
});

/**
 * One key named in a hint or a help text.
 * @summary A single key (`Esc`).
 */
export const SingleKey = meta.story({
  tags: ['canonical'],
  args: { children: 'Esc' },
});

/**
 * Keys that belong together followed by the word that says what they do, as in a footer hint of
 * a list or a palette.
 * @summary A key pair with its word (`↑` `↓` select), as in a list's footer hint.
 */
export const KeysWithWord = meta.story({
  tags: ['canonical'],
  render: () => (
    <Keys>
      <Kbd>↑</Kbd>
      <Kbd>↓</Kbd> select
    </Keys>
  ),
});
