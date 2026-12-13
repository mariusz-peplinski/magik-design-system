import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { RunLog, RunLogEntry, RunLogMark } from '../RunLog/RunLog.js';
import { Text } from '../Text/Text.js';
import { Disclosure } from './Disclosure.js';

const meta = preview.meta({
  component: Disclosure,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'disclosure' } },
});

/**
 * The tool calls behind an agent's answer, open by default, with the count and the time on the
 * right of the summary. The log inside is the run log.
 * @summary Open by default: a log of tool calls with a count and duration in the summary.
 */
export const ToolCalls = meta.story({
  tags: ['canonical'],
  args: { summary: 'Tool calls', meta: '3 · 4.2 s', defaultOpen: true },
  render: (args) => (
    <Disclosure {...args}>
      <RunLog>
        <RunLogEntry time="14:02:11" kind="read">
          schema/faktury.sql
        </RunLogEntry>
        <RunLogEntry time="14:02:13" kind="query">
          SELECT count(*) FROM faktury <RunLogMark tone="ok">✓</RunLogMark>
        </RunLogEntry>
        <RunLogEntry time="14:02:15" kind="note" tone="warn">
          index “żądania_idx” is 1.4 GB
        </RunLogEntry>
      </RunLog>
    </Disclosure>
  ),
});

/**
 * Secondary detail folded away until someone asks for it; the summary says how much is inside.
 * @summary Closed by default: secondary detail one click away, its size in the summary.
 */
export const Collapsed = meta.story({
  tags: ['canonical'],
  args: { summary: 'Raw output', meta: '212 lines' },
  render: (args) => (
    <Disclosure {...args}>
      <Text variant="small" as="p">
        The full output of the last run.
      </Text>
    </Disclosure>
  ),
});

// ---------------------------------------------------------------- contract tests (not in the docs)

/**
 * Proves the keyboard and reporting contract: the summary is a Tab stop, activating it toggles the
 * native element, and each toggle by a person reaches `onOpenChange`.
 * @summary Contract test: Tab reaches the summary; toggling it is reported.
 */
export const KeyboardContract = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { summary: 'Raw output', meta: '212 lines', onOpenChange: fn(), children: 'The full output of the last run.' },
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const details = canvasElement.querySelector('details')!;
    const summary = canvasElement.querySelector('summary')!;
    await userEvent.tab();
    await expect(summary).toHaveFocus();
    await expect(canvas.getByText('The full output of the last run.')).not.toBeVisible();
    await userEvent.click(summary);
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(true));
    await expect(details.open).toBe(true);
    await expect(canvas.getByText('The full output of the last run.')).toBeVisible();
    await userEvent.click(summary);
    await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false));
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2);
  },
});

function ControlledHarness({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setOpen((o) => !o)}>
        {open ? 'Collapse' : 'Expand'}
      </button>
      <Disclosure
        summary="Followed"
        open={open}
        onOpenChange={(next) => {
          onOpenChange(next);
          setOpen(next);
        }}
      >
        Kept in step with the parent.
      </Disclosure>
      <Disclosure summary="Locked open" open>
        The parent never lets it close.
      </Disclosure>
    </>
  );
}

/**
 * Proves the controlled contract: `open` from the parent opens and closes it without a report; a
 * person's toggle is reported and kept when the parent takes it; when the parent does not take it
 * (a disclosure locked open), the element is put back.
 * @summary Contract test: controlled `open` follows the parent; a toggle the parent ignores is put back.
 */
export const Controlled = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { summary: 'Followed', onOpenChange: fn() },
  render: (args) => <ControlledHarness onOpenChange={args.onOpenChange!} />,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const [followed, locked] = [...canvasElement.querySelectorAll('details')] as [HTMLDetailsElement, HTMLDetailsElement];
    await step('the parent opens it: no report', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Expand' }));
      await waitFor(() => expect(followed.open).toBe(true));
      await new Promise((r) => setTimeout(r, 50));
      await expect(args.onOpenChange).not.toHaveBeenCalled();
    });
    await step('a person closes it: reported, and the parent follows', async () => {
      await userEvent.click(followed.querySelector('summary')!);
      await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false));
      await expect(canvas.getByRole('button', { name: 'Expand' })).toBeInTheDocument();
      await new Promise((r) => setTimeout(r, 50));
      await expect(followed.open).toBe(false);
    });
    await step('a toggle the parent does not take is put back', async () => {
      await userEvent.click(locked.querySelector('summary')!);
      await waitFor(() => expect(locked.open).toBe(true));
      await new Promise((r) => setTimeout(r, 50));
      await expect(locked.open).toBe(true);
    });
  },
});
