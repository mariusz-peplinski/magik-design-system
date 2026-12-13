import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Sparkline, sparklineText } from './Sparkline.js';

const meta = preview.meta({
  component: Sparkline,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'spark',
      demoOnly: {
        'class:mg-text-small': 'Typography utility on the labels of the demo stage, not part of the sparkline',
        'class:mg-mono': 'Typography utility on the value of the demo stage, not part of the sparkline',
      },
    },
  },
});

/**
 * A trend in one line between its label and its current value: the value is the text a screen
 * reader gets, the blocks are a picture of how it got there.
 * @summary Trend between its label and its current value as text.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { values: [3, 4, 4, 6, 5, 7, 6, 8, 5, 6, 7, 4] },
  render: (args) => (
    <p style={{ display: 'flex', alignItems: 'baseline', gap: 12, margin: 0 }}>
      <span>Pace, tables/min</span>
      <Sparkline {...args} />
      <span>4/min</span>
    </p>
  ),
});

/**
 * A scale with a meaning: uptime only matters between 90 and 100, so `min` and `max` are fixed and
 * a dip to 96 shows as one. The small size is a quiet trend next to a label.
 * @summary Fixed scale (uptime 90–100), small and quiet.
 */
export const FixedScale = meta.story({
  tags: ['canonical'],
  args: {
    values: [100, 100, 100, 99, 100, 100, 100, 96, 100, 100, 100, 100, 100, 100, 98, 100, 100, 100, 100, 100],
    min: 90,
    max: 100,
    size: 'sm',
  },
  render: (args) => (
    <p style={{ display: 'flex', alignItems: 'baseline', gap: 12, margin: 0 }}>
      <Sparkline {...args} />
      <span>uptime, 20 days: 99.6%</span>
    </p>
  ),
});

/**
 * The text js/magik.js draws equals the text the component renders before the script runs.
 * @summary Contract test: the component's blocks equal the script's for the same samples.
 */
export const MatchesScript = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <div data-testid="lab" />,
  play: async ({ canvas }) => {
    const cases: Array<{ spark: string; min?: number; max?: number }> = [
      { spark: '3,4,4,6,5,7,6,8,5,6,7,4' },
      { spark: '100,100,100,99,100,100,100,96,100,100,100,100,100,100,98,100,100,100,100,100', min: 90, max: 100 },
      { spark: '5,5,5' }, { spark: '1' }, { spark: '-3,0,3' }, { spark: '0,50,200', max: 100 }, { spark: '1,2,x,3' },
    ];
    const lab = canvas.getByTestId('lab');
    for (const c of cases) {
      const el = document.createElement('span');
      el.className = 'mg-spark';
      el.setAttribute('data-mg-spark', c.spark);
      if (c.min !== undefined) el.setAttribute('data-mg-min', String(c.min));
      if (c.max !== undefined) el.setAttribute('data-mg-max', String(c.max));
      lab.appendChild(el);
      window.Magik!.init(el);
      await expect(el.textContent, JSON.stringify(c)).toBe(sparklineText(c.spark.split(',').map(Number), c.min, c.max));
      el.remove();
    }
  },
});

// Test harness only (see Spinner.stories.tsx).
function RerenderHarness() {
  const [renders, setRenders] = useState(0);
  const [values, setValues] = useState([3, 4, 4, 6, 5, 7]);
  const [max, setMax] = useState<number | undefined>(undefined);
  return (
    <>
      <p>
        <Sparkline values={values} max={max} /> render {renders}
      </p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setValues((v) => [...v.slice(1), 1, 9])}>
        New samples
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setMax(20)}>
        Fix the scale
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setValues([])}>
        No samples
      </button>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode: re-renders keep the element, new samples
 * redraw it in place (React and the script write the same text), a new scale mounts a fresh one,
 * and no samples draw nothing (the script would draw one block for an empty attribute).
 * @summary Contract test: survives re-renders; new samples redraw in place; a new scale remounts; no samples, no blocks.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const spark = () => canvasElement.querySelector<HTMLElement>('.mg-spark')!;
    const first = spark();
    await step('one text node, the blocks of the samples', async () => {
      await expect(first.textContent).toBe(sparklineText([3, 4, 4, 6, 5, 7]));
      await expect(first.childNodes).toHaveLength(1);
    });
    await step('re-renders keep the element', async () => {
      for (let i = 0; i < 3; i++) await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 3/)).toBeInTheDocument();
      await expect(spark()).toBe(first);
    });
    await step('new samples redraw the same element', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'New samples' }));
      await expect(spark()).toBe(first);
      await expect(first.textContent).toBe(sparklineText([4, 4, 6, 5, 7, 1, 9]));
      await expect(first.childNodes).toHaveLength(1);
    });
    await step('a new scale mounts a fresh element', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Fix the scale' }));
      const next = spark();
      await expect(next).not.toBe(first);
      await expect(next.textContent).toBe(sparklineText([4, 4, 6, 5, 7, 1, 9], undefined, 20));
      await userEvent.click(canvas.getByRole('button', { name: 'New samples' }));
      await expect(spark()).toBe(next);
      await expect(next.textContent).toBe(sparklineText([4, 6, 5, 7, 1, 9, 1, 9], undefined, 20));
    });
    await step('no samples draw no blocks, and samples again draw them', async () => {
      const before = spark();
      await userEvent.click(canvas.getByRole('button', { name: 'No samples' }));
      const empty = spark();
      await expect(empty).not.toBe(before);
      await expect(empty).not.toHaveAttribute('data-mg-spark');
      await new Promise((r) => setTimeout(r, 100));
      await expect(empty.textContent).toBe('');
      await userEvent.click(canvas.getByRole('button', { name: 'New samples' }));
      await expect(spark()).not.toBe(empty);
      await expect(spark().textContent).toBe(sparklineText([1, 9], undefined, 20));
    });
  },
});
