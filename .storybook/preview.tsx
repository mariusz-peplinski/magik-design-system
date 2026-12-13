import { definePreview } from '@storybook/react-vite';
import addonDocs from '@storybook/addon-docs';
import addonA11y from '@storybook/addon-a11y';
import magikTheme from './theme';

// The real Magik layer, as a consumer loads it: the stylesheet (the @import chain, so edits to
// css/*.css show up live) and the behaviour script, which defines window.Magik and delegates from
// document. Components call Magik.init on mount themselves (src/internal/magik.ts).
import '../magik.css';
import '../js/magik.js';
import './preview.css';

// <html class="mg">: the opt-in base (fonts, colours, focus ring) applies under .mg
document.documentElement.classList.add('mg');

/** The four themes: data-theme="light" and data-mg-temp="warm" on <html>; no attribute is dark/cool. */
const THEMES = {
  'dark-cool': { theme: null, temp: null },
  'dark-warm': { theme: null, temp: 'warm' },
  'light-cool': { theme: 'light', temp: null },
  'light-warm': { theme: 'light', temp: 'warm' },
} as const;
type ThemeKey = keyof typeof THEMES;

function applyTheme(key: ThemeKey) {
  const { theme, temp } = THEMES[key] ?? THEMES['dark-cool'];
  const html = document.documentElement;
  if (theme) html.setAttribute('data-theme', theme);
  else html.removeAttribute('data-theme');
  if (temp) html.setAttribute('data-mg-temp', temp);
  else html.removeAttribute('data-mg-temp');
}

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  globalTypes: {
    theme: {
      description: 'Magik theme: data-theme and data-mg-temp on <html>',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'dark-cool', title: 'Dark · cool' },
          { value: 'dark-warm', title: 'Dark · warm' },
          { value: 'light-cool', title: 'Light · cool' },
          { value: 'light-warm', title: 'Light · warm' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'dark-cool' },
  decorators: [
    (Story, context) => {
      // synchronous, so the a11y check and play functions already see the theme
      applyTheme(context.globals.theme as ThemeKey);
      return <Story />;
    },
  ],
  parameters: {
    layout: 'padded',
    // accessibility violations fail the story tests (the addon's default, 'todo', only warns)
    a11y: {
      test: 'error',
      // The one project-wide exception. The far tone of ASCII art (--mg-line-strong, under 2:1) is
      // background texture by design (docs/ascii.md). Inside aria-hidden art it is pure decoration,
      // which WCAG 1.4.3 exempts; axe checks aria-hidden text anyway. Visible ASCII and every other
      // rule still run.
      context: { exclude: ['[aria-hidden="true"] .mg-ascii__far'] },
    },
    // docs pages (MDX and autodocs) in Magik's dark theme, like the manager
    docs: { theme: magikTheme },
    controls: { expanded: true },
    options: {
      // the sidebar reads as a document: what it is, the rules, the foundations, then components
      storySort: {
        order: [
          'Introduction',
          'For agents',
          'Philosophy',
          'Guidelines',
          ['Fixed', 'Adjustable', 'Forbidden', 'Bending'],
          'Foundations',
          [
            'Colour', 'Layers', 'Type', 'Spacing', 'Shape', 'Motion', 'Contrast', 'Print', 'Marks', 'Ascii',
            'Tokens',
            ['Colour', 'Type', 'Spacing', 'Shape', 'Motion', 'Size', 'Visual'],
          ],
          'Components',
        ],
      },
    },
  },
});
