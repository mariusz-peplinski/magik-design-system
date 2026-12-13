import { useId, useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { AsciiField } from './AsciiField.js';

const meta = preview.meta({
  component: AsciiField,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'field',
      demoOnly: {
        'class:mg-layer-2': "The demo's target card is a Layer 2 panel (foundations, not part of the field); any element can be the target",
        'class:mg-mono': "Typography utility on the demo's target card, not part of the field",
      },
      reactOnly: {
        'class:mg-ascii__art': 'Layers drawn at run time by js/magik.js; the demo is compared with JavaScript off',
        'class:mg-ascii__far': 'Layers drawn at run time by js/magik.js; the demo is compared with JavaScript off',
        'class:mg-ascii__mid': 'Layers drawn at run time by js/magik.js; the demo is compared with JavaScript off',
        'class:mg-ascii__near': 'Layers drawn at run time by js/magik.js; the demo is compared with JavaScript off',
      },
    },
  },
});

/**
 * The hero of a site: the field fills the box behind the one thing the page is about, and its
 * density rises toward it. The target is any element with an id; the field leaves a hole where it
 * sits.
 * @summary Hero field whose density rises toward a target element.
 */
export const TowardTarget = meta.story({
  tags: ['canonical'],
  render: function Render(args) {
    const id = useId();
    return (
      <div style={{ position: 'relative', height: 300, overflow: 'hidden' }}>
        <AsciiField {...args} target={id} style={{ position: 'absolute', inset: 0 }} />
        <div id={id} style={{ position: 'absolute', left: '50%', top: '50%', width: 260, transform: 'translate(-50%, -50%)' }}>
          <span>GŻ-412</span>
          <p style={{ margin: '4px 0 0' }}>Migrate database to Postgres 17</p>
        </div>
      </div>
    );
  },
});

/**
 * A field on its own, as a section break: it rises toward its centre. Here a little slower, at
 * 6 fps.
 * @summary Free field (section break), rising toward its centre, at 6 fps.
 */
export const Free = meta.story({
  tags: ['canonical'],
  args: { fps: 6, style: { width: '100%', height: 160 } },
});

/**
 * Frame 0 in the markup: the field shows the given layers before the script runs, without it and
 * under reduced motion, until the script's first tick. Copy them from what the script drew at the
 * field's size.
 * @summary First frame in the markup, for a hero that must be there without the script.
 */
export const FirstFrame = meta.story({
  tags: ['!manifest'],
  args: {
    firstFrame: [' .  .  :  .\n:  .   .  :', '   -  =\n  =  -', '      #'],
    style: { width: 240, height: 42 },
  },
});

// Test harness only (see Spinner.stories.tsx).
function RerenderHarness() {
  const [renders, setRenders] = useState(0);
  const [fps, setFps] = useState(10);
  return (
    <>
      <AsciiField fps={fps} speed={2} style={{ width: '100%', height: 120 }} />
      <p>render {renders}</p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>Re-render</button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setFps(4)}>Slower</button>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode: the script adds and animates the three tone
 * layers, re-renders keep the box and its layers and do not stop the animation, and a new setting
 * mounts a fresh field.
 * @summary Contract test: the animated field survives re-renders; a new setting mounts a fresh field.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const host = () => canvasElement.querySelector<HTMLElement>('.mg-ascii--field')!;
    const text = (el: HTMLElement) => [...el.querySelectorAll('pre')].map((p) => p.textContent).join('|');
    const first = host();

    await step('the script added the three tone layers and drew them', async () => {
      await waitFor(() => expect(first.querySelectorAll(':scope > pre.mg-ascii__art')).toHaveLength(3));
      await expect(first.querySelector('.mg-ascii__far')?.textContent).not.toBe('');
    });

    await step('the field animates', async () => {
      const now = text(first);
      await waitFor(() => expect(text(first)).not.toBe(now), { timeout: 3000 });
    });

    await step('re-renders keep the box, its layers and the animation', async () => {
      const layers = [...first.querySelectorAll('pre')];
      for (let i = 0; i < 3; i++) await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText('render 3')).toBeInTheDocument();
      await expect(host()).toBe(first);
      await expect([...first.querySelectorAll('pre')]).toEqual(layers);
      const now = text(first);
      await waitFor(() => expect(text(first)).not.toBe(now), { timeout: 3000 });
    });

    await step('a new setting mounts a fresh field, which the script fills again', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Slower' }));
      const next = host();
      await expect(next).not.toBe(first);
      await expect(next).toHaveAttribute('data-mg-fps', '4');
      await waitFor(() => expect(next.querySelectorAll(':scope > pre.mg-ascii__art')).toHaveLength(3));
      await expect(canvasElement.querySelectorAll('.mg-ascii--field')).toHaveLength(1);
    });
  },
});

/**
 * Proves that a target id from React's `useId()` reaches the script: the field leaves a hole as
 * wide as the target card around the middle row, not the few cells it leaves around its centre
 * without a target. React 19's ids (`_r_N_`) are valid selectors as they are; the script escapes a
 * bare id before it looks it up, so React 18's `:r0:` form should resolve too (not run here).
 * @summary Contract test: a useId() target is found by the script.
 */
export const TargetFromUseId = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: TowardTarget.input.render,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector<HTMLElement>('.mg-ascii--field')!;
    await waitFor(() => expect(host.querySelectorAll(':scope > pre')).toHaveLength(3));
    // the width of a cell, measured as the script does
    const far = host.querySelector<HTMLElement>('.mg-ascii__far')!;
    const probe = document.createElement('span');
    probe.textContent = '0'.repeat(100);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit';
    far.appendChild(probe);
    const cw = probe.offsetWidth / 100;
    probe.remove();
    // blank cells (in all three layers) among the 21 around the centre of the middle row
    const blankAtCentre = () => {
      const layers = [...host.querySelectorAll('pre')].map((p) => (p.textContent ?? '').split('\n'));
      const row = Math.floor(layers[0]!.length / 2);
      const centre = Math.round(host.clientWidth / cw / 2);
      let blank = 0;
      for (let x = centre - 10; x <= centre + 10; x++) {
        if (layers.every((l) => (l[row]?.[x] ?? ' ') === ' ')) blank++;
      }
      return blank;
    };
    // the target card (260px, about 36 cells) leaves all 21 blank; the centre alone only about 5
    await waitFor(() => expect(blankAtCentre()).toBe(21));
    await expect(document.getElementById(host.getAttribute('data-mg-target') ?? '')).not.toBeNull();
  },
});

// Test harness only.
function FirstFrameHarness() {
  const [renders, setRenders] = useState(0);
  return (
    <>
      <AsciiField speed={2} fps={10} firstFrame={['.  .  .', '   =', '      #']} style={{ width: 300, height: 56 }} />
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render {renders}
      </button>
    </>
  );
}

/**
 * Proves that React writes `firstFrame` once: the script keeps it until its first tick, then
 * draws; re-renders never put frame 0 back.
 * @summary Contract test: firstFrame is written once; re-renders do not reset the drawing.
 */
export const FirstFrameWrittenOnce = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <FirstFrameHarness />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const far = () => canvasElement.querySelector<HTMLElement>('.mg-ascii--field > .mg-ascii__far')!;
    const layer = far();
    await expect(canvasElement.querySelectorAll('.mg-ascii--field > pre')).toHaveLength(3);
    await waitFor(() => expect(layer.textContent).not.toBe('.  .  .'), { timeout: 3000 });
    const drawn = layer.textContent;
    await userEvent.click(canvas.getByRole('button', { name: /Re-render/ }));
    await expect(far()).toBe(layer);
    await expect(layer.textContent).not.toBe('.  .  .');
    await expect(drawn).not.toBe('.  .  .');
  },
});
