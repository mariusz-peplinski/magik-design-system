import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Wordmark } from '../Caret/Caret.js';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.js';
import { Nav, NavLangs, NavLink } from './Nav.js';

const meta = preview.meta({
  component: Nav,
  subcomponents: { NavLink, NavLangs },
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    magik: {
      demo: 'nav',
      reactOnly: {
        'attr:aria-expanded': 'written on the toggle by js/magik.js at init (the CSS shows the toggle only then)',
        'attr:aria-pressed': 'written on the theme toggle by js/magik.js at init',
      },
    },
  },
  decorators: [(Story) => <div style={{ padding: '0 24px' }}><Story /></div>],
});

/**
 * The top navigation of a site: the wordmark, the pages (the current one marked), and one primary
 * action at the end. Below 760px the links collapse behind the Menu toggle.
 * @summary Site navigation: wordmark, pages with the current one marked, a primary action.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: {
    label: 'Main',
    wordmark: <Wordmark href="#nav">gżegżółka</Wordmark>,
    end: (
      <Button variant="primary" size="sm" href="#nav">
        Start a log
      </Button>
    ),
  },
  render: (args) => (
    <Nav {...args}>
      <NavLink href="#nav" aria-current="page">
        Product
      </NavLink>
      <NavLink href="#nav">Changelog</NavLink>
      <NavLink href="#nav">Docs</NavLink>
      <NavLink href="#nav">Pricing</NavLink>
    </Nav>
  ),
});

/**
 * The short form for a small site: links beside the wordmark at every width, with the two usual
 * end patterns, a language switch and a theme toggle.
 * @summary Inline nav for a small site, with a language switch and a theme toggle.
 */
export const Inline = meta.story({
  tags: ['canonical'],
  args: {
    label: 'Site',
    inline: true,
    wordmark: <Wordmark href="#nav">pracownia</Wordmark>,
    end: (
      <>
        <NavLangs label="Language">
          <NavLink href="#nav" hrefLang="en" lang="en" aria-current="true">
            English
          </NavLink>
          <NavLink href="#nav" hrefLang="pl" lang="pl">
            Polski
          </NavLink>
        </NavLangs>
        <ThemeToggle />
      </>
    ),
  },
  render: (args) => (
    <Nav {...args}>
      <NavLink href="#nav" aria-current="true">
        Notes
      </NavLink>
      <NavLink href="#nav">Projects</NavLink>
      <NavLink href="#nav">About</NavLink>
    </Nav>
  ),
});

// Test harness only: the parent re-renders the nav while its links are open.
function ToggleHarness() {
  const [renders, setRenders] = useState(0);
  return (
    <>
      <Nav label="Main" wordmark={<Wordmark href="#nav">gżegżółka</Wordmark>}>
        <NavLink href="#nav" aria-current="page">
          Product
        </NavLink>
        <NavLink href="#nav">Docs</NavLink>
      </Nav>
      <p>Render {renders}</p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>
    </>
  );
}

/**
 * Proves the React/script contract: the script gives the toggle `aria-expanded` when the nav
 * mounts and flips it on click; parent re-renders leave it as the script set it. Below 760px the
 * links are hidden while it is `false` and shown while it is `true`.
 * @summary Contract test: the script-owned toggle survives re-renders; links collapse below 760px.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  // a phone-wide viewport (the Vitest addon applies it to the test browser), so the links collapse
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  render: () => <ToggleHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    // a hidden button has no accessible name, so find the toggle by its class
    const toggle = canvasElement.querySelector<HTMLButtonElement>('.mg-nav__toggle')!;
    const links = canvasElement.querySelector<HTMLElement>('.mg-nav__links')!;
    const narrow = window.innerWidth <= 760;
    if ((globalThis as { __vitest_browser__?: unknown }).__vitest_browser__) {
      await step('the test runs at the mobile2 viewport (414px), where the links collapse', async () => {
        await expect(window.innerWidth).toBe(414);
      });
    }

    await step('the script gave the toggle aria-expanded="false" at mount', async () => {
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toHaveAttribute('aria-controls', links.id);
      if (narrow) {
        await expect(toggle).toBeVisible();
        await expect(links).not.toBeVisible();
      } else {
        await expect(toggle).not.toBeVisible();
        await expect(links).toBeVisible();
      }
    });

    await step('a click opens the links; a parent re-render keeps them open', async () => {
      // a programmatic click also reaches the script, whether or not the toggle is shown
      toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      if (narrow) await expect(links).toBeVisible();
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText('Render 2')).toBeInTheDocument();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      if (narrow) await expect(links).toBeVisible();
    });

    await step('a second click closes them again', async () => {
      toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      if (narrow) await expect(links).not.toBeVisible();
    });

    if (narrow) {
      await step('the keyboard: Enter on the focused toggle opens the links', async () => {
        toggle.focus();
        await expect(toggle).toHaveFocus();
        await userEvent.keyboard('{Enter}');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(links).toBeVisible();
        await userEvent.keyboard(' ');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      });
    }
  },
});
