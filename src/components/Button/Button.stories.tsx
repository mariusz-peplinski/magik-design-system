import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Button } from './Button.js';

const meta = preview.meta({
  component: Button,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'buttons' } },
});

/**
 * The single main action of a view (create, save, run). Inverse ink, never the accent; use it
 * once per view and make every other action secondary or ghost.
 * @summary The one main action of a view; inverse ink, at most one per view.
 */
export const Primary = meta.story({
  tags: ['canonical'],
  args: { variant: 'primary', glyph: '+', children: 'New task' },
});

/**
 * The default weight for actions next to the primary one, or for every action of a view that has
 * no single main action.
 * @summary Default weight for every action that is not the one primary action.
 */
export const Secondary = meta.story({
  tags: ['canonical'],
  args: { variant: 'secondary', children: 'Pause' },
});

/**
 * An action that destroys or stops something. Outlined in palette red, with `×` added by the
 * component and a verb that names what is destroyed.
 * @summary Destructive action (abort, delete): red outline, `×` and a verb.
 */
export const Danger = meta.story({
  tags: ['canonical'],
  args: { variant: 'danger', children: 'Abort run' },
});

/**
 * A quiet action that should not compete with the content: Cancel in a footer, actions in a dense
 * row or toolbar.
 * @summary Quiet action (Cancel, toolbar actions) that should not compete with content.
 */
export const Ghost = meta.story({
  tags: ['canonical'],
  args: { variant: 'ghost', children: 'Cancel' },
});

/**
 * A square button with only a glyph, for toolbars and rows where a word does not fit. The
 * `aria-label` is its name for screen readers.
 * @summary Glyph-only square button for toolbars; needs `aria-label`.
 */
export const IconOnly = meta.story({
  tags: ['canonical'],
  args: { variant: 'ghost', iconOnly: true, glyph: '#', 'aria-label': 'Copy link' },
});

/**
 * A Delete revealed where the pointer rests (row or message actions): the first click arms it and
 * announces the `confirm` text, the second click acts. Keep no armed state of your own.
 * @summary Delete that sits under a resting pointer: acts on the second click.
 */
export const ConfirmOnce = meta.story({
  args: { variant: 'danger', size: 'xs', confirm: 'Click again to delete the message', children: 'Delete' },
});

/**
 * Navigation that should look like an action, such as "Open the report" in a card. It renders an
 * `<a>`, so it keeps link behaviour (open in a new tab, copy the address).
 * @summary Link that looks like a button, for navigation styled as an action.
 */
export const AsLink = meta.story({
  tags: ['canonical'],
  args: { href: '#buttons', size: 'sm', children: 'Link as button →' },
});

/**
 * Shows the keyboard shortcut of a frequent action inside the button.
 * @summary Button that shows its keyboard shortcut as key caps.
 */
export const WithShortcut = meta.story({
  tags: ['canonical', '!manifest'],
  args: { variant: 'primary', size: 'sm', shortcut: ['Ctrl', 'S'], children: 'Save' },
});

/**
 * An action that cannot run yet. Framed buttons turn dashed; a shortcut greys out with them.
 * @summary Unavailable action: dashed frame, muted label.
 */
export const Disabled = meta.story({
  tags: ['canonical', '!manifest'],
  args: { variant: 'primary', size: 'sm', shortcut: ['Ctrl', 'S'], disabled: true, children: 'Save' },
});

/**
 * A toggle that stays pressed while its mode is on.
 * @summary Toggle button held down while its mode is on (`aria-pressed`).
 */
export const Pressed = meta.story({
  tags: ['canonical', '!manifest'],
  args: { size: 'sm', pressed: true, children: 'Pressed' },
});

/**
 * `pressed` with `href`: a link cannot be pressed, so the link form leaves `aria-pressed` out
 * (a toggle is always a `<button>`).
 * @summary Contract test: `pressed` is ignored on the link form, which gets no `aria-pressed`.
 */
export const PressedIgnoredOnLink = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { href: '#button', pressed: true, children: 'Docs' },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Docs' });
    await expect(link).not.toHaveAttribute('aria-pressed');
  },
});

/**
 * The trigger of a menu or a list. Prefer the `Menu` component, which renders this trigger for you.
 * @summary Trigger with a chevron, for a menu or list (Menu renders it for you).
 */
export const WithChevron = meta.story({
  tags: ['canonical', '!manifest'],
  args: { chevron: true, children: 'Actions' },
});

/**
 * 28px, for toolbars, table rows and secondary panels.
 * @summary 28px button for toolbars, table rows and panels.
 */
export const Small = meta.story({
  tags: ['!manifest'],
  args: { size: 'sm', children: 'Retry' },
});

/**
 * 24px, only inside chips, tight toolbars and dense rows.
 * @summary 24px button, only inside chips, tight toolbars and dense rows.
 */
export const ExtraSmall = meta.story({
  tags: ['canonical', '!manifest'],
  args: { size: 'xs', children: 'Retry' },
});
