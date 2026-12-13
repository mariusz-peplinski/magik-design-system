import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Chip } from '../Chip/Chip.js';
import { Menu, MenuItem } from '../Menu/Menu.js';
import { Segment, SegmentedControl } from '../SegmentedControl/SegmentedControl.js';
import { Select } from '../Select/Select.js';
import { Composer } from './Composer.js';

const meta = preview.meta({
  component: Composer,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'composer',
      reactOnly: {
        'class:mg-indicator': 'the sliding box js/magik.js inserts into the SegmentedControl at init',
      },
    },
  },
  // room above the composer for the Attach menu, which opens upward; stories without onSend must
  // not submit the preview page itself
  decorators: [(Story) => <div style={{ paddingTop: 120 }} onSubmit={(e) => e.preventDefault()}><Story /></div>],
});

/**
 * The prompt box of a chat, controlled: keep the text in state and clear it in `onSend`.
 * Ctrl+Enter sends from the textarea; Enter adds a line.
 * @summary Controlled prompt box: Ctrl+Enter or Send calls onSend; clear the text there.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { placeholder: 'Describe the task. Use `backticks` for names.' },
  render: function Default(args) {
    const [text, setText] = useState('');
    return <Composer {...args} value={text} onValueChange={setText} onSend={() => setText('')} />;
  },
});

/**
 * Options for the answer in the row before Send, at the row's sizes: here an Attach menu (ghost,
 * extra small, opening upward because the composer sits at the bottom of the screen).
 * @summary Options row with an Attach menu (xs, opens upward).
 */
export const WithOptions = meta.story({
  tags: ['canonical'],
  args: {
    placeholder: 'Describe the task. Use `backticks` for names.',
    options: (
      <Menu label="Attach" variant="ghost" size="xs" glyph="+" side="up" chevron={false}>
        <MenuItem>File…</MenuItem>
        <MenuItem>Run log</MenuItem>
      </Menu>
    ),
  },
});

/**
 * For chats where Enter sends: Shift+Enter adds a line, and the send button shows Enter.
 * @summary Enter sends, Shift+Enter adds a line.
 */
export const EnterSends = meta.story({
  args: { sendKey: 'enter', placeholder: 'Ask sójka-2' },
});

/**
 * The composer of the demo: an Attach menu, an attached file as a chip, a model select and an
 * effort switch, all at the options row's small sizes (`sm` chips, `xs` controls).
 * @summary Full options row: attach menu, file chip, model select, effort switch.
 */
export const FullOptions = meta.story({
  tags: ['canonical', '!manifest'],
  args: {
    placeholder: 'Describe the task. Use `backticks` for names.',
    onSend: () => {},
    options: (
      <>
        <Menu label="Attach" variant="ghost" size="xs" glyph="+" side="up" chevron={false}>
          <MenuItem>File…</MenuItem>
          <MenuItem>Run log</MenuItem>
        </Menu>
        <Chip size="sm" color="violet" label="schema.sql" onRemove={() => {}} />
        <Select size="xs" aria-label="Model">
          <option>large</option>
          <option>small</option>
        </Select>
        <SegmentedControl size="xs" label="Effort" defaultValue="high">
          <Segment value="low">Low</Segment>
          <Segment value="high">High</Segment>
        </SegmentedControl>
      </>
    ),
  },
});

// Test harness only: shows what onSend received, so the tests need no mock (a fn() in this file's
// args puts a storybook/test import into every snippet of the manifest).
function SendHarness({ sendKey }: { sendKey?: 'ctrl-enter' | 'enter' }) {
  const [sent, setSent] = useState<string[]>([]);
  return (
    <>
      <Composer sendKey={sendKey} onSend={(text) => setSent((list) => [...list, text])} />
      <p>Sent {sent.length}: {JSON.stringify(sent.at(-1) ?? '')}</p>
    </>
  );
}

/**
 * Keyboard contract: Enter in the textarea adds a line, Ctrl+Enter submits the form and `onSend`
 * gets the text; the Send button submits too.
 * @summary Keyboard contract: Enter adds a line, Ctrl+Enter sends, Send button sends.
 */
export const KeyboardShortcut = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <SendHarness />,
  play: async ({ canvas, userEvent, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Message' });
    await step('Enter adds a line', async () => {
      await userEvent.click(input);
      await userEvent.keyboard('Copy faktury{Enter}in batches');
      await expect(input).toHaveValue('Copy faktury\nin batches');
      await expect(canvas.getByText(/^Sent 0/)).toBeInTheDocument();
    });
    await step('Ctrl+Enter sends the text', async () => {
      await userEvent.keyboard('{Control>}{Enter}{/Control}');
      await expect(canvas.getByText('Sent 1: "Copy faktury\\nin batches"')).toBeInTheDocument();
    });
    await step('the Send button sends', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /Send/ }));
      await expect(canvas.getByText(/^Sent 2/)).toBeInTheDocument();
    });
  },
});

/**
 * Keyboard contract with `sendKey="enter"`: Enter sends, Shift+Enter adds a line.
 * @summary Keyboard contract: Enter sends, Shift+Enter adds a line.
 */
export const EnterSendsKeyboard = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <SendHarness sendKey="enter" />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.click(input);
    await userEvent.keyboard('first{Shift>}{Enter}{/Shift}second');
    await expect(input).toHaveValue('first\nsecond');
    await expect(canvas.getByText(/^Sent 0/)).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Sent 1: "first\\nsecond"')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: /Send/ })).toHaveTextContent('SendEnter');
  },
});
