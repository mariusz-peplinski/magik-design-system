import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { AsciiArt } from '../AsciiArt/AsciiArt.js';
import { AsciiFigure } from '../AsciiFigure/AsciiFigure.js';
import { AsciiPiece, useAsciiAnimation, type AsciiAnimation } from './AsciiPiece.js';

/** The demo's swell: a pure function of t, two layers (far dots, mid crests), about 2% of cells per frame. */
function swell(t: number): [string, string] {
  const far: string[] = [];
  const mid: string[] = [];
  for (let y = 0; y < 5; y++) {
    let a = '';
    let b = '';
    for (let x = 0; x < 56; x++) {
      let c = ' ';
      if ((x + y * 2) % 3 === 0) {
        const v = Math.sin(x * 0.16 - t * 0.6 + y * 0.7) + 0.5 * Math.sin(x * 0.05 + t * 0.2) - (y - 2) * 0.15;
        c = v > 0.9 ? '^' : v > 0.3 ? '-' : v > -0.5 ? '.' : ' ';
      }
      a += c === '.' ? c : ' ';
      b += c === '-' || c === '^' ? c : ' ';
    }
    far.push(a.replace(/ +$/, ''));
    mid.push(b.replace(/ +$/, ''));
  }
  return [far.join('\n'), mid.join('\n')];
}

const meta = preview.meta({
  component: AsciiPiece,
  tags: ['autodocs'],
  parameters: {
    magik: { demo: 'ascii-own' },
  },
  decorators: [(Story) => <div style={{ paddingTop: 12 }}><Story /></div>],
});

/**
 * A piece of the product's own subject in a plate: a slow swell, two layers (far dots, mid
 * crests) from one pure function. `swell(t)` returns `[far, mid]`, two strings of five lines
 * of 56 columns, built from `Math.sin` of the column, the row and `t`. Frame 0 is in the
 * markup; the script moves it at 8 fps and changes about 2% of the cells per frame.
 * @summary Own piece (pure frame(t), two tones) in a captioned plate.
 */
export const Swell = meta.story({
  tags: ['canonical'],
  args: { frame: swell, tones: ['far', 'mid'], fps: 8 },
  render: (args) => (
    <AsciiFigure plate caption="Swell">
      <AsciiPiece {...args} />
    </AsciiFigure>
  ),
});

/**
 * A piece held still while what it stands for is on hold; time resumes where it stopped.
 * @summary Held on its frame (`paused`).
 */
export const Paused = meta.story({
  tags: ['!manifest'],
  args: { frame: swell, tones: ['far', 'mid'], paused: true },
});


/**
 * Markup of your own animated with the hook: one `pre` (or a sized field) whose text is frame 0,
 * and `useAsciiAnimation(frame, { fps })` on it. The hook stops the animation on unmount. Import
 * it next to the components: `import { useAsciiAnimation } from 'magik-design-system/react'`.
 * @summary useAsciiAnimation on markup of your own (one pre).
 */
export const WithHook = meta.story({
  render: function WriteHead() {
    // a one-layer piece: a write head moving over a line, one cell per frame
    const frame = (t: number) => {
      const x = Math.floor(t * 4) % 40;
      return `${'·'.repeat(x)}▌${' '.repeat(39 - x)}`;
    };
    const animation = useAsciiAnimation<HTMLPreElement>(frame, { fps: 4 });
    return <AsciiArt ref={animation.ref}>{frame(0)}</AsciiArt>;
  },
});

// Test harness only (see Spinner.stories.tsx).
const calls: number[] = [];
// counts the script's clocks: started by Magik.ascii.animate, stopped through the handle
const clocks = { started: 0, stopped: 0 };
const spyOnAnimate = () => {
  clocks.started = 0;
  clocks.stopped = 0;
  const ascii = window.Magik?.ascii;
  if (!ascii) return;
  const real = ascii.animate;
  ascii.animate = (el, frame, options) => {
    const handle = real.call(ascii, el, frame, options);
    if (!handle) return handle;
    clocks.started++;
    return { ...handle, stop: () => { clocks.stopped++; handle.stop(); } };
  };
  return () => { ascii.animate = real; };
};
let handle: AsciiAnimation<HTMLDivElement> | null = null;
function RerenderHarness() {
  const [renders, setRenders] = useState(0);
  const [shown, setShown] = useState(true);
  const [paused, setPaused] = useState(false);
  const [fps, setFps] = useState(10);
  // a new inline function on every render: it must not restart the clock
  const frame = (t: number) => {
    calls.push(t);
    return swell(t * 4);
  };
  return (
    <>
      {shown && <AsciiPiece frame={frame} tones={['far', 'mid']} fps={fps} paused={paused} />}
      <p>render {renders}</p>
      <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>Re-render</button>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setPaused((p) => !p)}>Pause</button>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setFps(4)}>Slower</button>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setShown(false)}>Unmount</button>
      </p>
    </>
  );
}
function StatsHarness() {
  const anim = useAsciiAnimation<HTMLDivElement>(swell, { fps: 12 });
  handle = anim;
  const [far, mid] = swell(0);
  return (
    <div ref={anim.ref} className="mg-ascii__layers" aria-hidden="true">
      <pre className="mg-ascii__art mg-ascii__far">{far}</pre>
      <pre className="mg-ascii__art mg-ascii__mid">{mid}</pre>
    </div>
  );
}

/**
 * Proves the React/script contract under StrictMode: one clock per piece (not two), frame 0 read
 * once per mount, a new inline `frame` on every render does not restart it (t keeps growing),
 * `paused` holds it, a new `fps` restarts it, and unmounting stops it through its handle.
 * @summary Contract test: one clock, survives re-renders, pauses, restarts on fps, stops on unmount.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  beforeEach: spyOnAnimate,
  render: () => {
    calls.length = 0;
    return <RerenderHarness />;
  },
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const click = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    const piece = () => canvasElement.querySelector<HTMLElement>('.mg-ascii__layers');
    const ticks = () => calls.filter((t) => t > 0);
    const first = piece()!;

    await step('frame 0 is in the markup, in two tone layers', async () => {
      const [far, mid] = swell(0);
      const layers = first.querySelectorAll('pre');
      await expect(layers).toHaveLength(2);
      await expect(layers[0]).toHaveClass('mg-ascii__far');
      await expect(layers[1]!.textContent).toBe(mid);
      await expect(calls).toContain(0);
      await expect(far.length).toBeGreaterThan(0);
    });

    // StrictMode doubles effects on the first mount only, when the hook has no element yet; the
    // clock counts here and in the restart and unmount steps catch a clock that is not stopped
    await step('one clock: about 10 ticks a second at fps 10, not 20', async () => {
      const before = ticks().length;
      await sleep(1000);
      const n = ticks().length - before;
      // the upper bound proves one clock; the lower one only that it runs (loose, for a busy machine)
      await expect(n).toBeGreaterThan(2);
      await expect(n).toBeLessThanOrEqual(13);
      await expect(clocks.started - clocks.stopped).toBe(1);
    });

    await step('re-renders with a new frame function keep the element and the clock', async () => {
      const tBefore = Math.max(...ticks());
      const frameZeros = calls.filter((t) => t === 0).length;
      const started = clocks.started;
      for (let i = 0; i < 3; i++) await click('Re-render');
      await expect(canvas.getByText('render 3')).toBeInTheDocument();
      await expect(piece()).toBe(first);
      // frame 0 is read once per mount, not on every render
      await expect(calls.filter((t) => t === 0).length).toBe(frameZeros);
      await expect(clocks.started).toBe(started);
      const seen = ticks().length;
      await waitFor(() => expect(ticks().length).toBeGreaterThan(seen + 2));
      const after = ticks().slice(seen);
      for (const t of after) await expect(t).toBeGreaterThan(tBefore);
    });

    // ticks (t > 0) recorded after index i of `calls`; renders record frame(0) too
    const ticksAfter = (i: number) => calls.slice(i).filter((t) => t > 0);

    await step('paused holds it; unpaused it resumes where it stopped', async () => {
      await click('Pause');
      await expect(first).toHaveAttribute('data-mg-paused', '');
      await sleep(150);
      const held = calls.length;
      const tHeld = Math.max(...ticks());
      await sleep(500);
      await expect(calls.length).toBe(held);
      await click('Pause');
      const resumed = calls.length;
      await waitFor(() => expect(ticksAfter(resumed).length).toBeGreaterThan(0));
      await expect(ticksAfter(resumed)[0]!).toBeGreaterThan(tHeld);
      await expect(ticksAfter(resumed)[0]!).toBeLessThan(tHeld + 0.5);
    });

    await step('a new fps restarts the clock on the same element', async () => {
      const tBefore = Math.max(...ticks());
      await expect(tBefore).toBeGreaterThan(1);
      const stopped = clocks.stopped;
      await click('Slower');
      await expect(piece()).toBe(first);
      await expect(clocks.stopped).toBe(stopped + 1);
      await expect(clocks.started - clocks.stopped).toBe(1);
      const seen = calls.length;
      await waitFor(() => expect(ticksAfter(seen).length).toBeGreaterThan(0));
      await expect(ticksAfter(seen)[0]!).toBeLessThan(0.8);
    });

    await step('unmounting stops it through its handle', async () => {
      await click('Unmount');
      await expect(piece()).toBeNull();
      // the script also drops a detached element by itself, so the handle count is the proof
      await expect(clocks.started - clocks.stopped).toBe(0);
      await sleep(100);
      const n = calls.length;
      await sleep(600);
      await expect(calls.length).toBe(n);
    });
  },
});

/**
 * The hook reports the script's statistics: the swell changes about 2% of its cells per frame.
 * @summary Contract test: stats() reports the change per frame (under 5%).
 */
export const Stats = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <StatsHarness />,
  play: async () => {
    await waitFor(() => expect(handle!.stats()?.frames ?? 0).toBeGreaterThan(5), { timeout: 3000 });
    const stats = handle!.stats()!;
    await expect(stats.cells).toBeGreaterThan(0);
    await expect(stats.mean).toBeGreaterThan(0);
    await expect(stats.mean).toBeLessThan(0.05);
  },
});
