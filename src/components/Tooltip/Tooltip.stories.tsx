import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Tooltip } from './Tooltip.js';

const meta = preview.meta({
  component: Tooltip,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'tooltip',
      demoOnly: {
        'class:mg-text-small':
          'The demo\'s "Static (open)" example forces the bubble open with the documentation-only is-open class (docs: do not ship is-*); not ported',
      },
    },
  },
  // room above the trigger for the bubble
  decorators: [(Story) => <div style={{ paddingTop: 48 }}><Story /></div>],
});

/**
 * The name and shortcut of an icon-only button, shown on hover and on keyboard focus. The button
 * keeps its own `aria-label`; the bubble becomes its description.
 * @summary Name and shortcut of an icon-only button, on hover and focus.
 */
export const IconButton = meta.story({
  tags: ['canonical'],
  args: {
    label: 'Copy link',
    shortcut: ['L'],
    children: <Button variant="ghost" size="sm" iconOnly glyph="#" aria-label="Copy link" />,
  },
});

/**
 * A bubble below its trigger, for a control at the top of a window or panel where there is no room
 * above. The script flips a bubble below by itself when it would leave the window.
 * @summary Opens below the trigger (`side="bottom"`), for controls at the top of a window.
 */
export const Below = meta.story({
  tags: ['canonical'],
  args: {
    label: 'Opens below the trigger',
    side: 'bottom',
    children: <Button size="sm">Below</Button>,
  },
});

/**
 * A bubble aligned to the trigger's right edge, for a control at the right of a row or window.
 * @summary Aligned to the trigger's right edge (`align="end"`), for controls at the end of a row.
 */
export const EndAligned = meta.story({
  tags: ['canonical'],
  args: {
    label: 'Aligned to the right edge',
    align: 'end',
    children: <Button size="sm">End-aligned</Button>,
  },
  decorators: [(Story) => <div style={{ display: 'flex', justifyContent: 'center' }}><Story /></div>],
});

// ---------------------------------------------------------------- contract tests (not in the docs)

/**
 * Proves the keyboard contract: focus shows the bubble and the trigger is described by it; Escape
 * (js/magik.js) hides it while focus stays; leaving and coming back shows it again.
 * @summary Contract test: focus shows it, Escape hides it, focusing again shows it.
 */
export const KeyboardContract = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: IconButton.input.args,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Copy link' });
    const bubble = canvas.getByRole('tooltip', { hidden: true });
    const tip = canvasElement.querySelector('.mg-tooltip')!;
    await step('hidden until hovered or focused', async () => {
      await expect(bubble).not.toBeVisible();
      // Chromium computes "Copy link L"; dom-accessibility-api leaves out the key cap inside the
      // hidden bubble, so check the reference and the bubble's text instead of the full string
      await expect(trigger).toHaveAttribute('aria-describedby', bubble.id);
      await expect(trigger).toHaveAccessibleDescription(/^Copy link/);
      await expect(bubble).toHaveTextContent('Copy linkL');
    });
    await step('Tab to the trigger shows the bubble', async () => {
      await userEvent.tab();
      await expect(trigger).toHaveFocus();
      await waitFor(() => expect(bubble).toBeVisible());
    });
    await step('Escape hides it and keeps focus on the trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(tip).toHaveAttribute('data-mg-dismissed');
      await waitFor(() => expect(bubble).not.toBeVisible());
      await expect(trigger).toHaveFocus();
    });
    await step('focus leaving and coming back shows it again', async () => {
      await userEvent.tab({ shift: true });
      await userEvent.tab();
      await expect(trigger).toHaveFocus();
      await expect(tip).not.toHaveAttribute('data-mg-dismissed');
      await waitFor(() => expect(bubble).toBeVisible());
    });
  },
});

function EdgeHarness() {
  const [renders, setRenders] = useState(0);
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render {renders}
      </button>
      <Tooltip label="A long label that would run past the right edge of the window">
        <Button size="sm">At the edge</Button>
      </Tooltip>
    </div>
  );
}

/**
 * Proves that the script's edge flip and React agree: a bubble that would leave the window gets
 * `data-mg-align="end"` from the script on focus, and parent re-renders keep it, because the
 * tooltip renders `data-mg-align` only when the prop sets it.
 * @summary Contract test: the script's flip at the window edge survives re-renders.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <EdgeHarness />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const tip = canvasElement.querySelector('.mg-tooltip')!;
    canvas.getByRole('button', { name: 'At the edge' }).focus();
    await expect(tip).toHaveAttribute('data-mg-align', 'end');
    for (let i = 0; i < 2; i++) await userEvent.click(canvas.getByRole('button', { name: /Re-render/ }));
    await expect(canvas.getByRole('button', { name: 'Re-render 2' })).toBeInTheDocument();
    await expect(tip).toHaveAttribute('data-mg-align', 'end');
  },
});
