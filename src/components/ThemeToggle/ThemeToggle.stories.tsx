import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { ThemeToggle } from './ThemeToggle.js';

// parameters.magik must stay a plain literal: the manifest builder reads it from source
const NAV = 'the inline Nav around the toggle (Nav, its own component)';

const meta = preview.meta({
  component: ThemeToggle,
  tags: ['autodocs'],
  parameters: {
    magik: {
      // the theme toggle is in the second stage of the site nav block
      demo: 'nav',
      examples: [1],
      demoOnly: {
        'class:mg-nav': NAV,
        'class:mg-nav--inline': NAV,
        'class:mg-wordmark': NAV,
        'class:mg-caret': NAV,
        'class:mg-nav__links': NAV,
        'class:mg-nav__link': NAV,
        'class:mg-nav__end': NAV,
        'class:mg-nav__langs': NAV,
        'attr:aria-current': NAV,
        'attr:aria-hidden': NAV,
        'attr:aria-label': NAV,
      },
      reactOnly: { 'attr:aria-pressed': 'written by js/magik.js at init: pressed while the theme is light' },
    },
  },
});

/**
 * The light-theme switch at the end of a nav or an app header. Pressed while the theme is light.
 * @summary Light-theme switch, pressed while the theme is light.
 */
export const Default = meta.story({
  tags: ['canonical'],
});

// Test harness only: the parent re-renders the toggle after it was pressed.
function ThemeHarness() {
  const [renders, setRenders] = useState(0);
  return (
    <>
      <ThemeToggle /> <span>render {renders}</span>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>
    </>
  );
}

/**
 * Proves the React/script contract: js/magik.js switches the theme and owns `aria-pressed`; a
 * parent re-render leaves it as the script set it.
 * @summary Contract test: the script switches the theme and owns `aria-pressed` across re-renders.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <ThemeHarness />,
  play: async ({ canvas, userEvent, step }) => {
    const toggle = canvas.getByRole('button', { name: 'Light theme' });
    const html = document.documentElement;

    await step('shown once the script ran, not pressed in the dark theme', async () => {
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('data-mg-set-theme', 'toggle');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    });

    await step('a click switches to light and presses it; a re-render keeps it pressed', async () => {
      await userEvent.click(toggle);
      await expect(html).toHaveAttribute('data-theme', 'light');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText('render 1')).toBeInTheDocument();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    });

    await step('a second click returns to dark (the theme the checks run in)', async () => {
      await userEvent.click(toggle);
      await expect(html).not.toHaveAttribute('data-theme', 'light');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    });

    await step('the keyboard: Enter and Space on the focused button switch it too', async () => {
      toggle.focus();
      await userEvent.keyboard('{Enter}');
      await expect(html).toHaveAttribute('data-theme', 'light');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await userEvent.keyboard(' ');
      await expect(html).not.toHaveAttribute('data-theme', 'light');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    });
  },
});
