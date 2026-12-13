import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { EmptyState } from './EmptyState.js';

const meta = preview.meta({
  component: EmptyState,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'empty',
      reactOnly: {
        'class:mg-ascii__far': 'Drawn at run time by js/magik.js (the dust of the figure); the demo is compared with JavaScript off',
        'class:mg-ascii__mid': 'Drawn at run time by js/magik.js (the baseline of the figure); the demo is compared with JavaScript off',
      },
    },
  },
  decorators: [(Story) => <div style={{ maxWidth: 520 }}><Story /></div>],
});

/**
 * A view with nothing in it yet: one sentence that says why, and the one action that changes
 * that (here, widening a filter).
 * @summary Empty view: why it is empty, and the one action that fills it.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: {
    children: 'No runs in this view yet.',
    action: (
      <Button variant="secondary" size="sm">
        Show all runs
      </Button>
    ),
  },
});

/**
 * An empty view the reader cannot change from here: only the sentence.
 * @summary Empty view without an action.
 */
export const WithoutAction = meta.story({
  tags: ['!manifest'],
  args: { children: 'Nothing was logged in this run.' },
});

// Test harness only (see Spinner.stories.tsx).
function RerenderHarness() {
  const [count, setCount] = useState(0);
  const [width, setWidth] = useState(520);
  return (
    <div style={{ width }}>
      <EmptyState
        action={
          <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setCount((n) => n + 1)}>
            Re-render
          </button>
        }
      >
        No runs yet (render {count}).
      </EmptyState>
      <button type="button" className="mg-btn mg-btn--ghost mg-btn--sm" onClick={() => setWidth(300)}>
        Narrow
      </button>
    </div>
  );
}

/**
 * Proves the React/script contract under StrictMode: the script draws the figure into the empty
 * `pre`, re-renders of the sentence leave the drawing alone, and a narrower box redraws it.
 * @summary Contract test: the drawn figure survives re-renders and is redrawn to a new width.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const art = () => canvasElement.querySelector<HTMLElement>('.mg-empty__art')!;
    const first = art();
    await step('the script drew the figure: dust over a flat line', async () => {
      await waitFor(() => expect(first.textContent).toContain('▁'));
      await expect((first.textContent ?? '').split('\n')).toHaveLength(6);
    });
    await step('re-renders keep the element and the drawing', async () => {
      const drawn = first.innerHTML;
      for (let i = 0; i < 3; i++) await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText('No runs yet (render 3).')).toBeInTheDocument();
      await expect(art()).toBe(first);
      await expect(first.innerHTML).toBe(drawn);
    });
    await step('a narrower box redraws the same element to fit', async () => {
      const wide = (first.textContent ?? '').split('\n')[4]!.length;
      await userEvent.click(canvas.getByRole('button', { name: 'Narrow' }));
      await waitFor(() => expect((first.textContent ?? '').split('\n')[4]!.length).toBeLessThan(wide));
      await expect(art()).toBe(first);
    });
  },
});
