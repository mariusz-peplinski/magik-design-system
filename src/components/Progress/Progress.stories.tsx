import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Progress } from './Progress.js';

const meta = preview.meta({
  component: Progress,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'progress' } },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
});

/**
 * Known work and how far it has got: the label, the percentage in Mono, and the fill.
 * @summary Known work at 64%: label, value in Mono, neutral fill.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { label: 'Migration', value: 64 },
});

/**
 * Work of unknown length shown as a bar: leave `value` out.
 * @summary Unknown amount: no `value`, an indeterminate fill and `…`.
 */
export const Indeterminate = meta.story({
  tags: ['canonical'],
  args: { label: 'Loading log' },
});

/**
 * A resource at or over its limit: the danger fill. Use `warn` while it only comes close.
 * @summary At a limit (`tone="danger"`); `warn` while it comes close.
 */
export const Danger = meta.story({
  tags: ['canonical'],
  args: { label: 'Disk', value: 96, tone: 'danger' },
});

/**
 * A resource close to its limit.
 * @summary Near a limit (`tone="warn"`).
 */
export const Warning = meta.story({
  tags: ['canonical', '!manifest'],
  args: { label: 'Rate limit', value: 82, tone: 'warn' },
});

/**
 * Counted work, with `max` and the value in its own words.
 * @summary Counted work (`max`, `valueText`): "32 of 50".
 */
export const Counted = meta.story({
  tags: ['!manifest'],
  args: { label: 'Files copied', value: 32, max: 50, valueText: '32 of 50' },
});

// Test harness only: the value changes while the bar is on screen.
function GrowingHarness() {
  const [value, setValue] = useState(10);
  return (
    <>
      <Progress label="Migration" value={value} />
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setValue(75)}>
        Advance
      </button>
    </>
  );
}

/**
 * The value, the bar's ARIA state and the fill follow a new `value`.
 * @summary Contract test: value text, `aria-valuenow` and the fill follow `value`.
 */
export const FollowsValue = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <GrowingHarness />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Migration' });
    await expect(bar).toHaveAttribute('aria-valuenow', '10');
    await userEvent.click(canvas.getByRole('button', { name: 'Advance' }));
    await expect(bar).toHaveAttribute('aria-valuenow', '75');
    await expect(canvas.getByText('75%')).toBeInTheDocument();
    const fill = canvasElement.querySelector<HTMLElement>('.mg-progress__fill')!;
    await expect(fill.style.getPropertyValue('--mg-progress')).toBe('75%');
  },
});
