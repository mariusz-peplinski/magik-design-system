import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Text } from '../Text/Text.js';
import { Status } from './Status.js';

const meta = preview.meta({
  component: Status,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'status' } },
});

/**
 * A run or task that is in progress. The glyph is a spinner that js/magik.js animates; the word
 * says what is happening.
 * @summary A run in progress: animated spinner glyph + word.
 */
export const Running = meta.story({
  tags: ['canonical'],
  args: { tone: 'run', children: 'Running' },
});

/**
 * Work that finished without problems.
 * @summary Finished work: ✓ + word in the ok colour.
 */
export const Done = meta.story({
  tags: ['canonical'],
  args: { tone: 'done', children: 'Done' },
});

/**
 * A state inside a sentence, such as a log line or a notification: only the glyph is coloured,
 * the word stays in the text colour, and there is no outline.
 * @summary Status inside running text (`plain`): coloured glyph, neutral word, no outline.
 */
export const InRunningText = meta.story({
  tags: ['canonical'],
  args: { tone: 'error', plain: true, children: 'failed' },
  render: (args) => (
    <Text variant="ui">
      Night export <Status {...args} /> at 03:12.
    </Text>
  ),
});

/**
 * Work that failed. Name what failed in the word when the row does not say it already.
 * @summary Failed work: × + word in the danger colour.
 */
export const ErrorState = meta.story({
  name: 'Error',
  tags: ['canonical'],
  args: { tone: 'error', children: 'Error' },
});

/**
 * Work that waits for a person to review it.
 * @summary Waiting for a person's review: ? + word.
 */
export const InReview = meta.story({
  tags: ['canonical'],
  args: { tone: 'review', children: 'In review' },
});

/**
 * Work that finished or runs with a problem the person should know about.
 * @summary A warning: ! + word in the warning colour.
 */
export const Warning = meta.story({
  tags: ['canonical'],
  args: { tone: 'warn', children: 'Warning' },
});

/**
 * Work queued behind something else.
 * @summary Queued or waiting: … + word, muted.
 */
export const Waiting = meta.story({
  tags: ['canonical', '!manifest'],
  args: { tone: 'wait', children: 'Waiting' },
});

/**
 * Work put on hold by a person; the two bars are drawn in CSS.
 * @summary On hold: two bars drawn in CSS + word.
 */
export const Paused = meta.story({
  tags: ['canonical', '!manifest'],
  args: { tone: 'paused', children: 'Paused' },
});

/**
 * Work that was aborted; the square is drawn in CSS.
 * @summary Aborted: a square drawn in CSS + word.
 */
export const Stopped = meta.story({
  tags: ['canonical', '!manifest'],
  args: { tone: 'stopped', children: 'Aborted' },
});

/**
 * The 24px label, for a page header or a detail view where the status is the main fact.
 * @summary 24px label for a header or detail view.
 */
export const Large = meta.story({
  tags: ['canonical', '!manifest'],
  args: { tone: 'done', size: 'lg', children: 'Large' },
});

// Test harness only: plain elements with mg-btn classes, so the snippet imports only Status.
function ToneHarness() {
  const [running, setRunning] = useState(true);
  const [renders, setRenders] = useState(0);
  return (
    <>
      <p>
        <Status tone={running ? 'run' : 'done'}>{running ? 'Running' : 'Done'}</Status> render {renders}
      </p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRunning((r) => !r)}>
        Toggle state
      </button>
    </>
  );
}

/**
 * Proves the React/script contract: the running glyph is a spinner the script animates; re-renders
 * keep it animating, and a change of `tone` swaps the glyph (run → done → run) with a fresh spinner.
 * @summary Contract test: the running glyph keeps animating across re-renders and tone changes.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <ToneHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const glyph = () => canvasElement.querySelector<HTMLElement>('.mg-status__glyph')!;
    const frames = window.Magik!.spinner.frames('sand')!;
    const watch = async (el: HTMLElement, ms: number) => {
      const seen = new Set<string>([el.textContent ?? '']);
      const until = Date.now() + ms;
      while (Date.now() < until) {
        await new Promise((r) => setTimeout(r, 30));
        seen.add(el.textContent ?? '');
      }
      return seen;
    };

    await step('the running glyph is a spinner the script animates', async () => {
      const first = glyph();
      await expect(first).toHaveClass('mg-spinner');
      const seen = await watch(first, 500);
      await expect(seen.size).toBeGreaterThan(1);
      for (const f of seen) await expect(frames).toContain(f);
    });

    await step('re-renders keep the same animated element', async () => {
      const first = glyph();
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 2/)).toBeInTheDocument();
      await expect(glyph()).toBe(first);
      await expect((await watch(first, 400)).size).toBeGreaterThan(1);
    });

    await step('done swaps in the ✓ glyph; running again mounts a fresh spinner that animates', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Toggle state' }));
      await expect(glyph()).not.toHaveClass('mg-spinner');
      await expect(glyph()).toHaveTextContent('✓');
      await expect(canvas.getByText('Done')).toBeInTheDocument();
      await userEvent.click(canvas.getByRole('button', { name: 'Toggle state' }));
      await expect(glyph()).toHaveClass('mg-spinner');
      await expect((await watch(glyph(), 400)).size).toBeGreaterThan(1);
    });
  },
});
