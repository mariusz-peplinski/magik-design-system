import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Status } from '../Status/Status.js';
import { Mention, Message } from './Message.js';

const meta = preview.meta({
  component: Message,
  subcomponents: { Mention },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'msg' } },
  // a thread: messages in a column
  decorators: [(Story) => <div style={{ display: 'grid', gap: 16 }}><Story /></div>],
});

/**
 * An agent's answer: not a bubble but a speaker line (the name as an inline tag in the agent's
 * colour, the mono meta, the actions) over a dense-prose body the full width of the thread.
 * @summary Agent answer: speaker line (name tag, meta, actions) over a dense Markdown body.
 */
export const AgentAnswer = meta.story({
  tags: ['canonical'],
  args: {
    variant: 'agent',
    name: 'sójka-2',
    swatch: 'violet',
    meta: '14:03 · 12 s · 1 840 tok',
    actions: (
      <>
        <Button variant="ghost" size="xs">Copy</Button>
        <Button variant="ghost" size="xs">Retry</Button>
      </>
    ),
  },
  render: (args) => (
    <Message {...args}>
      <p>Three steps. The export reads through the view, so it keeps working.</p>
      <ol>
        <li>Create <code>faktury_v2</code> on Postgres 17.</li>
        <li>Copy in batches of 50 000 rows.</li>
        <li>Swap the view <code>faktury</code> to the new table.</li>
      </ol>
    </Message>
  ),
});

/**
 * What you wrote: a bubble on the right under a small caps label. A plain-text body keeps the
 * line breaks of the text as typed.
 * @summary Your own message: right-aligned bubble with a label; plain text keeps its line breaks.
 */
export const UserMessage = meta.story({
  tags: ['canonical'],
  args: {
    variant: 'user',
    label: 'You · 14:02',
    children: 'Plan the migration of `faktury` to Postgres 17.\nKeep the night export working.',
  },
});

/**
 * Actions that show only on hover and keyboard focus, so the name and meta have the whole line. A
 * Delete there sits where a pointer may come to rest: give it `confirm`, so the first click arms
 * it and only a second, separate click runs `onClick`.
 * @summary Revealed actions with a confirm-once Delete (acts on the second click).
 */
export const RevealedActions = meta.story({
  tags: ['canonical'],
  args: {
    variant: 'user',
    name: 'You',
    meta: '14:06',
    revealActions: true,
    markdown: true,
    actions: (
      <>
        <Button variant="ghost" size="xs">Copy</Button>
        <Button variant="danger" size="xs" confirm="Click again to delete the message">Delete</Button>
      </>
    ),
  },
  render: (args) => (
    <Message {...args}>
      <p>
        <Mention swatch="violet">@sójka-2</Mention> check the row counts; <Mention swatch="cyan">@puchacz</Mention> review
        the swap.
      </p>
    </Message>
  ),
});

/**
 * A notice from the system across the thread: a session started, a person joined.
 * @summary Quiet system notice across the thread.
 */
export const System = meta.story({
  tags: ['canonical', '!manifest'],
  args: { variant: 'system', children: 'Session started · Pracownia Źdźbło · agent sójka-2' },
});

/**
 * Another person in the thread: a bubble on the left under their label.
 * @summary Another person's message: bubble on the left with a label.
 */
export const OtherPerson = meta.story({
  tags: ['canonical', '!manifest'],
  args: { label: 'Łukasz Dąb · 14:03', children: 'Zażółć gęślą jaźń: the export must keep “ł” in file names.' },
});

/**
 * Your message with a Markdown body: the bubble holds dense prose, which wraps normally.
 * @summary Your message with a Markdown body (dense prose in the bubble).
 */
export const UserMarkdown = meta.story({
  tags: ['canonical', '!manifest'],
  args: { variant: 'user', label: 'You · 14:05', markdown: true },
  render: (args) => (
    <Message {...args}>
      <p>Good. Before the swap, check:</p>
      <ul>
        <li>row counts per year</li>
        <li>
          file names with <code>ł</code>
        </li>
      </ul>
    </Message>
  ),
});

/**
 * The narrow thread of the demo: revealed actions, a long meta cut from its end (its `title` holds
 * the full text), and a failed answer with a `Status` label between the name and the meta.
 * @summary Narrow thread: cut meta with title, failed answer with a status label.
 */
export const NarrowThread = meta.story({
  tags: ['canonical', '!manifest'],
  decorators: [(Story) => <div style={{ maxWidth: 460, display: 'grid', gap: 16 }}><Story /></div>],
  render: () => (
    <>
      <Message
        variant="agent"
        name="puchacz"
        swatch="cyan"
        meta="8.12.2026, 14:07:12 · puchacz-large · 41 s · 3 120 tok"
        revealActions
        actions={
          <>
            <Button variant="ghost" size="xs">Copy</Button>
            <Button variant="danger" size="xs" confirm="Click again to delete the message">Delete</Button>
          </>
        }
      >
        <p>
          The swap is safe once the counts match. <Mention>@You</Mention>, the night export needs no change.
        </p>
      </Message>
      <Message
        variant="agent"
        name="sójka-2"
        swatch="violet"
        status={<Status tone="error">Error</Status>}
        meta="8.12.2026, 14:08:40 · sójka-large · 3 s"
        revealActions
        actions={<Button variant="ghost" size="xs">Retry</Button>}
      >
        <p>The copy stopped: the connection to Postgres 17 was refused.</p>
      </Message>
    </>
  ),
});

// Test harness only: counts the deletes that reach onClick.
function DeleteHarness() {
  const [deleted, setDeleted] = useState(0);
  return (
    <>
      <Message
        variant="user"
        name="You"
        meta="14:06"
        revealActions
        actions={
          <>
            <Button variant="ghost" size="xs">Copy</Button>
            <Button variant="danger" size="xs" confirm="Click again to delete the message" onClick={() => setDeleted((n) => n + 1)}>
              Delete
            </Button>
          </>
        }
      >
        Check the row counts.
      </Message>
      <Message variant="user" name="You" meta="14:07">Two speaker lines in one thread.</Message>
      <p>Deleted {deleted}</p>
    </>
  );
}

/**
 * Keyboard contract of revealed actions: hidden (no pointer events) until the message is hovered
 * or has focus; Tab reaches them and shows them. The Delete carries `data-mg-confirm`; a click from
 * code (as here) is not asked twice, by design, so arming is checked with real clicks outside this
 * test. Two messages with speaker lines in one thread pass the landmark checks.
 * @summary Contract test: Tab reveals the actions; Delete has confirm and reaches onClick.
 */
export const RevealOnFocus = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <DeleteHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const actions = canvasElement.querySelector<HTMLElement>('.mg-msg__actions--reveal')!;
    await step('hidden until the message is hovered or focused', async () => {
      await expect(getComputedStyle(actions).pointerEvents).toBe('none');
    });
    await step('Tab reaches the actions and shows them', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Copy' })).toHaveFocus();
      await waitFor(() => expect(getComputedStyle(actions).opacity).toBe('1'));
    });
    await step('Delete asks once (data-mg-confirm) and its onClick is the delete', async () => {
      const del = canvas.getByRole('button', { name: /Delete/ });
      await expect(del).toHaveAttribute('data-mg-confirm', 'Click again to delete the message');
      await userEvent.click(del);
      await expect(canvas.getByText('Deleted 1')).toBeInTheDocument();
    });
  },
});
