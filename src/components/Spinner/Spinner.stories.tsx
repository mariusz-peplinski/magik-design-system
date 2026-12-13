import { useEffect, useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Spinner } from './Spinner.js';

const meta = preview.meta({
  component: Spinner,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'spinner',
      // parity: tokens in the demo block that belong to another component
      demoOnly: {
        'class:mg-status': 'Status label: Status draws this spinner as its running glyph (see the Status stories)',
        'class:mg-status--run': 'Status label: Status draws this spinner as its running glyph',
        'class:mg-status__glyph': 'Status label: Status draws this spinner as its running glyph',
      },
    },
  },
  // as in the documented examples, the spinner sits next to a word
  render: (args) => (
    <span>
      <Spinner {...args} /> Loading
    </span>
  ),
});

/**
 * Work in progress of unknown length, next to the word that names it. Sand, a braille fill at
 * 12 fps, is the default preset.
 * @summary Default activity mark (sand preset) next to a word that says what is running.
 */
export const Default = meta.story({
  tags: ['canonical'],
});

/**
 * A built-in preset other than the default, picked by name: `braille`, `line`, `arrows`,
 * `letters`, `eq` or `dots`. Every preset stays at or under 12 fps.
 * @summary A named built-in preset instead of the default sand (here `braille`).
 */
export const Preset = meta.story({
  tags: ['canonical'],
  args: { preset: 'braille' },
});

/**
 * A spinner whose work is on hold: it keeps its current frame. Pausing a whole region works the
 * same way with `data-mg-paused` on an ancestor.
 * @summary Held on its frame while the work it stands for is paused.
 */
export const Paused = meta.story({
  tags: ['canonical'],
  args: { paused: true },
});

/**
 * Frames of your own, one character per frame, when no preset fits the subject.
 * @summary Own frames (one glyph each) when no preset fits.
 */
export const CustomFrames = meta.story({
  tags: ['!manifest'],
  args: { frames: '▖▘▝▗', interval: 160 },
});

/** @summary The `line` preset: `| / - \`. */
export const Line = meta.story({ tags: ['canonical', '!manifest'], args: { preset: 'line' } });

/** @summary The `arrows` preset. */
export const Arrows = meta.story({ tags: ['canonical', '!manifest'], args: { preset: 'arrows' } });

/** @summary The `letters` preset. */
export const Letters = meta.story({ tags: ['canonical', '!manifest'], args: { preset: 'letters' } });

/** @summary The three-cell `eq` preset. */
export const Eq = meta.story({ tags: ['canonical', '!manifest'], args: { preset: 'eq' } });

/** @summary The three-cell `dots` preset. */
export const Dots = meta.story({ tags: ['canonical', '!manifest'], args: { preset: 'dots' } });

// Test harness only. Its controls are plain elements, not <Button>: the manifest lists an import
// for every component rendered anywhere in a stories file, and the snippet for a Spinner should
// import only Spinner. Stories render inside <StrictMode> (.storybook/main.ts).
const harnessMounts = { count: 0 };
function RerenderHarness() {
  useEffect(() => {
    harnessMounts.count++;
  }, []);
  const [renders, setRenders] = useState(0);
  const [preset, setPreset] = useState<'line' | 'dots'>('line');
  return (
    <>
      <p>
        <Spinner preset={preset} /> Working, render {renders}
      </p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setPreset('dots')}>
        Switch preset
      </button>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode (on for every story): re-renders keep the element the script
 * animates, and a new preset mounts a fresh element that the script animates with the new frames.
 * @summary Contract test: survives re-renders and StrictMode; a new preset mounts a fresh element.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    harnessMounts.count = 0;
    return <RerenderHarness />;
  },
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const tick = () => new Promise((r) => setTimeout(r, 450));
    // the frames an element shows over `ms` milliseconds
    const watch = async (el: HTMLElement, ms: number) => {
      const seen = new Set<string>([el.textContent ?? '']);
      const until = Date.now() + ms;
      while (Date.now() < until) {
        await new Promise((r) => setTimeout(r, 30));
        seen.add(el.textContent ?? '');
      }
      return seen;
    };
    const spinner = () => canvasElement.querySelector<HTMLElement>('.mg-spinner')!;
    const first = spinner();

    await step('StrictMode is on: in development, mount effects run twice', async () => {
      if (import.meta.env.DEV) await expect(harnessMounts.count).toBe(2);
    });

    await step('the real Magik layer is loaded', async () => {
      await expect(document.documentElement).toHaveClass('mg');
      await expect(window.Magik).toBeDefined();
      await expect(getComputedStyle(first).fontFamily).toMatch(/Source Code Pro/);
    });
    const lineFrames = window.Magik!.spinner.frames('line')!;

    await step('the script animates the React-rendered text node', async () => {
      const seen = await watch(first, 700);
      await expect(seen.size).toBeGreaterThan(1);
      for (const frame of seen) await expect(lineFrames).toContain(frame);
      await expect(first.childNodes).toHaveLength(1);
    });

    await step('re-renders keep the same element and do not reset it', async () => {
      for (let i = 0; i < 3; i++) await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 3/)).toBeInTheDocument();
      await expect(spinner()).toBe(first);
      await expect(canvasElement.querySelectorAll('.mg-spinner')).toHaveLength(1);
      await expect(first.childNodes).toHaveLength(1);
      await expect(lineFrames).toContain(first.textContent);
    });

    await step('a new preset mounts a fresh element with the new frames', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Switch preset' }));
      const next = spinner();
      await expect(next).not.toBe(first);
      await expect(next).toHaveAttribute('data-mg-spinner', 'dots');
      await tick();
      await expect(window.Magik!.spinner.frames('dots')).toContain(next.textContent);
    });
  },
});
