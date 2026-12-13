import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { AsciiFigure } from '../AsciiFigure/AsciiFigure.js';
import { BlockChart } from './BlockChart.js';

const meta = preview.meta({
  component: BlockChart,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'blockchart',
      reactOnly: {
        'class:mg-ascii__far': 'Drawn at run time by js/magik.js (the dotted top of empty columns); the demo is compared with JavaScript off',
      },
    },
  },
  decorators: [(Story) => <div style={{ paddingTop: 12 }}><Story /></div>],
});

/**
 * A series that deserves a figure of its own, in a plate with its range in the caption and the
 * first and last time on the axis. The summary is what screen readers get.
 * @summary Chart in a plate: range in the caption, times on the axis, text summary.
 */
export const InPlate = meta.story({
  tags: ['canonical'],
  args: {
    values: [0, 4, 9, 15, 21, 26, 31, 38, 41, 43, 45, 47],
    max: 59,
    rows: 5,
    summary: 'From 14:02 to 14:14, 47 of 59 tables were migrated.',
  },
  render: (args) => (
    <AsciiFigure plate caption="Tables over time" captionMeta="0–59" axis={['14:02', '14:14']} style={{ maxWidth: 380 }}>
      <BlockChart {...args} />
    </AsciiFigure>
  ),
});

/**
 * A lower chart: three rows, for a panel with less room.
 * @summary Three rows high, for a smaller panel.
 */
export const Short = meta.story({
  tags: ['!manifest'],
  args: { values: [3, 8, 2, 6, 9, 4, 7, 5], rows: 3, summary: 'Runs per hour, from 3 to 9; 5 in the last hour.' },
  render: (args) => (
    <AsciiFigure plate caption="Runs per hour" style={{ maxWidth: 260 }}>
      <BlockChart {...args} />
    </AsciiFigure>
  ),
});

// Test harness only (see Spinner.stories.tsx).
function RerenderHarness() {
  const [renders, setRenders] = useState(0);
  const [values, setValues] = useState([0, 4, 9, 15, 21, 26]);
  const [max, setMax] = useState(59);
  const [rows, setRows] = useState(5);
  const [width, setWidth] = useState(380);
  return (
    <>
      <div style={{ width }}>
        <BlockChart values={values} max={max} rows={rows} summary={`Chart, render ${renders}`} />
      </div>
      <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>Re-render</button>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setValues((v) => [...v, 59])}>Add a value</button>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setMax(30)}>Lower the max</button>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setWidth(200)}>Narrow</button>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRows(3)}>Three rows</button>
      </p>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode: React renders the `pre` empty and never
 * touches the columns the script draws; new values or a new max redraw the same element, a new
 * width redraws it, and a new height mounts a fresh element.
 * @summary Contract test: script-drawn chart survives re-renders; data, max and width redraw in place.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const chart = () => canvasElement.querySelector<HTMLElement>('pre.mg-ascii__art')!;
    const lines = (el: HTMLElement) => (el.textContent ?? '').split('\n');
    const click = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    const first = chart();

    await step('the script drew five rows of columns', async () => {
      await waitFor(() => expect(lines(first)).toHaveLength(5));
      await expect(first.textContent).toMatch(/[▁▂▃▄▅▆▇█]/);
      await expect(first.querySelector('.mg-ascii__far')).not.toBeNull();
    });

    await step('re-renders keep the element and its drawing', async () => {
      const drawn = first.innerHTML;
      for (let i = 0; i < 3; i++) await click('Re-render');
      await expect(canvas.getByText('Chart, render 3')).toBeInTheDocument();
      await expect(chart()).toBe(first);
      await expect(first.innerHTML).toBe(drawn);
    });

    await step('a new value and a new max redraw the same element', async () => {
      const before = first.innerHTML;
      await click('Add a value');
      await expect(chart()).toBe(first);
      await waitFor(() => expect(first.innerHTML).not.toBe(before));
      const sixColumns = first.innerHTML;
      await click('Lower the max');
      await expect(chart()).toBe(first);
      await waitFor(() => expect(first.innerHTML).not.toBe(sixColumns));
    });

    await step('a narrower box redraws the same element with narrower columns', async () => {
      const wide = lines(first)[4]!.length;
      await click('Narrow');
      await waitFor(() => expect(lines(first)[4]!.length).toBeLessThan(wide));
      await expect(chart()).toBe(first);
    });

    await step('a new height mounts a fresh element', async () => {
      await click('Three rows');
      const next = chart();
      await expect(next).not.toBe(first);
      await waitFor(() => expect(lines(next)).toHaveLength(3));
      await expect(canvasElement.querySelectorAll('pre.mg-ascii__art')).toHaveLength(1);
    });
  },
});
