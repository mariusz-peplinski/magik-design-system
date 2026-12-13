import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { Spinner } from '../Spinner/Spinner.js';
import { CharacterBar, CharacterBarRow, characterBarMarkup, type CharacterBarProps } from './CharacterBar.js';

const meta = preview.meta({
  component: CharacterBar,
  subcomponents: { CharacterBarRow },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'bars' } },
});

/**
 * A share in one line, with its number next to it as text: the bar is a picture of the number,
 * not a replacement for it.
 * @summary A share (0–100) as squares, with its number next to it.
 */
export const Value = meta.story({
  tags: ['canonical'],
  args: { value: 64, cells: 24 },
  render: (args) => (
    <CharacterBarRow label="64%">
      <CharacterBar {...args} />
    </CharacterBarRow>
  ),
});

/**
 * Shares of one whole, such as the time each phase of a run took. Segments are told apart only by
 * colour, so give every segment a colour and key them with a Legend.
 * @summary Coloured segments of one whole; key them with a Legend.
 */
export const Segments = meta.story({
  tags: ['canonical'],
  args: { value: [4, 78, 18], colors: ['cyan', 'ink', 'violet'], cells: 24 },
  render: (args) => (
    <CharacterBarRow label="share of run time">
      <CharacterBar {...args} />
    </CharacterBarRow>
  ),
});

/**
 * Work whose size is not known yet: three cells scan across the bar. The script animates it,
 * pauses it off screen and holds it still under reduced motion.
 * @summary Scanning bar for work of unknown size.
 */
export const Indeterminate = meta.story({
  tags: ['canonical'],
  args: { value: 'indeterminate', cells: 24 },
  render: (args) => (
    <CharacterBarRow
      label={
        <>
          <Spinner /> loading
        </>
      }
    >
      <CharacterBar {...args} />
    </CharacterBarRow>
  ),
});

/**
 * Work that is done and work that is queued: planned cells are `▫` in the bar colour, between
 * the done cells and the rest.
 * @summary Done cells, then planned cells, then the rest.
 */
export const Planned = meta.story({
  tags: ['canonical'],
  args: { value: 55, plan: 25, cells: 24 },
  render: (args) => (
    <CharacterBarRow label="47 done · 8 queued">
      <CharacterBar {...args} />
    </CharacterBarRow>
  ),
});

/**
 * Near a limit: the bar takes the warn colour.
 * @summary Warn colour, near a limit.
 */
export const Warn = meta.story({
  tags: ['canonical', '!manifest'],
  args: { value: 82, tone: 'warn', cells: 24 },
  render: (args) => (
    <CharacterBarRow label="82% of limit">
      <CharacterBar {...args} />
    </CharacterBarRow>
  ),
});

/**
 * At or over a limit: the bar takes the danger colour.
 * @summary Danger colour, at or over a limit.
 */
export const Danger = meta.story({
  tags: ['canonical', '!manifest'],
  args: { value: 96, tone: 'danger', cells: 24 },
  render: (args) => (
    <CharacterBarRow label="96% of disk">
      <CharacterBar {...args} />
    </CharacterBarRow>
  ),
});

/**
 * A finished share fills every cell; under 100 the last cell always stays open.
 * @summary Complete: every cell filled.
 */
export const Complete = meta.story({
  tags: ['canonical', '!manifest'],
  args: { value: 100, cells: 24 },
  render: (args) => (
    <CharacterBarRow label="100% ✓">
      <CharacterBar {...args} />
    </CharacterBarRow>
  ),
});

/**
 * The cells js/magik.js draws, for the demo's bars and the edge cases of its rounding, equal the
 * cells the component renders before the script runs (its port of `drawBar`).
 * @summary Contract test: the component's cells equal the script's for the same settings.
 */
export const MatchesScript = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <div data-testid="lab" />,
  play: async ({ canvas, step }) => {
    type Case = { bar: string; cells?: number; plan?: number; colors?: string };
    const cases: Case[] = [
      { bar: '64' }, { bar: '100' }, { bar: '82' }, { bar: '96' }, { bar: '55', plan: 25 },
      { bar: '4,78,18', colors: 'cyan,ink,violet' }, { bar: '4,78,18', colors: 'cyan,ink,violet', cells: 28 },
      { bar: 'indeterminate' }, { bar: 'indeterminate', cells: 6 }, { bar: '64', cells: 6 }, { bar: '79.66', cells: 16 },
      { bar: '0' }, { bar: '0.4' }, { bar: '99.9' }, { bar: '120' }, { bar: '-5' }, { bar: '90', plan: 30 },
      { bar: '1,1,1,97', colors: 'red,green,blue,ink', cells: 10 }, { bar: '50,0,50', colors: 'cyan,red,violet' },
      { bar: '30,30', colors: 'cyan,nope', plan: 20, cells: 12 },
    ];
    const lab = canvas.getByTestId('lab');
    await step('the real Magik layer is loaded', async () => {
      await expect(window.Magik).toBeDefined();
    });
    for (const c of cases) {
      const el = document.createElement('span');
      el.className = 'mg-bar';
      el.setAttribute('data-mg-bar', c.bar);
      if (c.cells !== undefined) el.setAttribute('data-mg-cells', String(c.cells));
      if (c.plan !== undefined) el.setAttribute('data-mg-plan', String(c.plan));
      if (c.colors !== undefined) el.setAttribute('data-mg-colors', c.colors);
      lab.appendChild(el);
      window.Magik!.init(el);
      const value = c.bar === 'indeterminate' ? 'indeterminate' : c.bar.split(',').map(Number);
      const port = characterBarMarkup(
        Array.isArray(value) && value.length === 1 ? value[0]! : value,
        c.cells ?? 24,
        c.plan ?? 0,
        c.colors?.split(',') ?? [],
      );
      await expect(el.innerHTML, JSON.stringify(c)).toBe(port);
      el.remove();
    }
  },
});

// Test harness only: plain elements with mg-btn classes as controls (see Spinner.stories.tsx).
type HarnessBar = Pick<CharacterBarProps, 'value' | 'plan' | 'colors'>;
const STEPS: Record<string, HarnessBar> = {
  value: { value: 64 },
  planned: { value: 55, plan: 25 },
  segments: { value: [4, 78, 18], colors: ['cyan', 'ink', 'violet'] },
  indeterminate: { value: 'indeterminate' },
};
function RerenderHarness() {
  const [renders, setRenders] = useState(0);
  const [step, setStep] = useState<keyof typeof STEPS>('value');
  const [cells, setCells] = useState(24);
  const bar = STEPS[step]!;
  return (
    <>
      <CharacterBarRow label={`${step}, render ${renders}`}>
        <CharacterBar {...(bar as CharacterBarProps)} cells={cells} />
      </CharacterBarRow>
      <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
          Re-render
        </button>
        {Object.keys(STEPS).map((name) => (
          <button key={name} type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setStep(name)}>
            Show {name}
          </button>
        ))}
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setCells(12)}>
          Twelve cells
        </button>
      </p>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode: the script owns the cells (innerHTML), React
 * re-renders do not touch them, a new value, plan or segments redraw the same element, the scan
 * keeps moving through re-renders, and a new cell count mounts a fresh element.
 * @summary Contract test: script-drawn cells survive re-renders; value changes redraw in place.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const bar = () => canvasElement.querySelector<HTMLElement>('.mg-bar')!;
    const click = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    const first = bar();

    await step('the script drew the same cells React rendered', async () => {
      await expect(first.innerHTML).toBe(characterBarMarkup(64));
      await expect(first.textContent).toBe('▪'.repeat(15) + '▫'.repeat(9));
    });

    await step('re-renders keep the element and its cells', async () => {
      const cells = first.firstChild;
      for (let i = 0; i < 3; i++) await click('Re-render');
      await expect(canvas.getByText(/render 3/)).toBeInTheDocument();
      await expect(bar()).toBe(first);
      await expect(first.firstChild).toBe(cells);
    });

    await step('a new value, plan or segments redraw the same element', async () => {
      await click('Show planned');
      await expect(bar()).toBe(first);
      await expect(first.querySelector('.mg-bar__plan')?.textContent).toBe('▫▫▫▫▫▫');
      await click('Show segments');
      await expect(bar()).toBe(first);
      await expect(first.innerHTML).toBe(characterBarMarkup([4, 78, 18], 24, 0, ['cyan', 'ink', 'violet']));
      await click('Re-render');
      await expect(first.querySelector('.mg-bar__fill--violet')?.textContent).toBe('▪▪▪▪');
    });

    await step('the indeterminate scan moves, and keeps moving through re-renders', async () => {
      await click('Show indeterminate');
      await expect(bar()).toBe(first);
      const start = first.innerHTML;
      await waitFor(() => expect(first.innerHTML).not.toBe(start), { timeout: 1500 });
      await click('Re-render');
      const later = first.innerHTML;
      await waitFor(() => expect(first.innerHTML).not.toBe(later), { timeout: 1500 });
      await expect(first.querySelectorAll('.mg-bar__fill')).toHaveLength(1);
    });

    await step('back to a value: the scan stops and the cells are the value', async () => {
      await click('Show value');
      await expect(bar()).toBe(first);
      await expect(first.innerHTML).toBe(characterBarMarkup(64));
      await new Promise((r) => setTimeout(r, 350));
      await expect(first.innerHTML).toBe(characterBarMarkup(64));
    });

    await step('a new cell count mounts a fresh element', async () => {
      await click('Twelve cells');
      const next = bar();
      await expect(next).not.toBe(first);
      await expect(next).toHaveAttribute('data-mg-cells', '12');
      await expect(next.innerHTML).toBe(characterBarMarkup(64, 12));
      await expect(canvasElement.querySelectorAll('.mg-bar')).toHaveLength(1);
    });
  },
});
