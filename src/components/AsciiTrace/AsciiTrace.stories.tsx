import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { AsciiTrace, asciiTraceMarkup } from './AsciiTrace.js';

const meta = preview.meta({
  component: AsciiTrace,
  tags: ['autodocs'],
  parameters: {
    magik: { demo: 'trace' },
  },
});

/**
 * A quiet signature at the foot of a site or an article: a static ridge as wide as its box,
 * drawn by the script.
 * @summary Static ridge as wide as its box (footer signature).
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: {},
});

/**
 * A ridge that drifts slowly, with its peak moved and three rows: for a page where the signature
 * may be a little alive. It pauses off screen and holds still under reduced motion.
 * @summary Drifting ridge (6 fps), peak and height set.
 */
export const Live = meta.story({
  tags: ['canonical'],
  args: { live: true, peak: 0.3, rows: 3 },
});

/**
 * A trace that must be there without the script (a footer rendered on the server): a fixed
 * number of columns puts the first frame in the markup, and the script keeps it while it fits.
 * @summary First frame in the markup at a fixed width, for pages that must work without the script.
 */
export const FirstFrameInMarkup = meta.story({
  tags: ['canonical'],
  args: { columns: 50 },
});

/**
 * The first frame the component renders equals what js/magik.js draws for the same width and
 * settings, and the demo's pre-rendered 50-column trace.
 * @summary Contract test: the component's first frame equals the script's.
 */
export const MatchesScript = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <div data-testid="lab" style={{ width: 600 }} />,
  play: async ({ canvas, step }) => {
    await step("the demo's 50-column frame", async () => {
      await expect(asciiTraceMarkup(50)).toBe(
        '<span class="mg-ascii__far">                 .    ::----==+*++=---:.:..  .    </span>\n' +
          '<span class="mg-ascii__mid">                  .. .:-=*#*@@@@@@#%#*=:-:.       </span>',
      );
    });
    const lab = canvas.getByTestId('lab');
    const cases: Array<{ width: string; peak?: number; rows?: number; seed?: number }> = [
      { width: '50ch' }, { width: '100%' }, { width: '30ch', peak: 0.3, rows: 3 }, { width: '20ch', rows: 1, seed: 7 }, { width: '10ch' },
    ];
    for (const c of cases) {
      await step(`the script's drawing at ${JSON.stringify(c)}`, async () => {
        const pre = document.createElement('pre');
        pre.className = 'mg-ascii__art';
        pre.setAttribute('data-mg-ascii', 'trace');
        if (c.peak !== undefined) pre.setAttribute('data-mg-peak', String(c.peak));
        if (c.rows !== undefined) pre.setAttribute('data-mg-rows', String(c.rows));
        if (c.seed !== undefined) pre.setAttribute('data-mg-seed', String(c.seed));
        pre.style.width = c.width;
        lab.appendChild(pre);
        window.Magik!.init(pre);
        await waitFor(() => expect(pre.textContent).not.toBe(''));
        const cols = (pre.textContent ?? '').split('\n')[0]!.length;
        await expect(pre.innerHTML).toBe(asciiTraceMarkup(cols, c));
        pre.remove();
      });
    }
  },
});

// Test harness only (see Spinner.stories.tsx).
function RerenderHarness() {
  const [renders, setRenders] = useState(0);
  const [peak, setPeak] = useState(0.5);
  return (
    <>
      <AsciiTrace live columns={40} peak={peak} />
      <p>render {renders}</p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>Re-render</button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setPeak(0.2)}>Move the peak</button>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode: React writes the first frame once, the script
 * takes the trace over and drifts it, re-renders do not reset it, and a new setting mounts a
 * fresh element.
 * @summary Contract test: the live trace keeps drifting through re-renders; a new setting remounts.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const trace = () => canvasElement.querySelector<HTMLElement>('pre.mg-ascii__art')!;
    const first = trace();
    const frame0 = asciiTraceMarkup(40, { peak: 0.5 });

    await step('React rendered frame 0, then the script took the content over and drifts it', async () => {
      await waitFor(() => expect(first.innerHTML).not.toBe(frame0), { timeout: 5000 });
    });

    await step('re-renders keep the element and do not reset the drift', async () => {
      for (let i = 0; i < 3; i++) await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText('render 3')).toBeInTheDocument();
      await expect(trace()).toBe(first);
      await expect(first.innerHTML).not.toBe(frame0);
      const now = first.innerHTML;
      await waitFor(() => expect(first.innerHTML).not.toBe(now), { timeout: 5000 });
    });

    await step('a new peak mounts a fresh element with its own first frame', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Move the peak' }));
      const next = trace();
      await expect(next).not.toBe(first);
      await expect(next).toHaveAttribute('data-mg-peak', '0.2');
      await expect(canvasElement.querySelectorAll('pre.mg-ascii__art')).toHaveLength(1);
    });
  },
});
