import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { Menu, MenuItem, MenuSeparator } from './Menu.js';

const meta = preview.meta({
  component: Menu,
  subcomponents: { MenuItem, MenuSeparator },
  tags: ['autodocs'],
  parameters: {
    // parity: only the first demo stage; the second holds listbox and split menus (not ported)
    magik: { demo: 'menu', examples: [0] },
  },
  // room below the trigger for the open list
  decorators: [(Story) => <div style={{ minHeight: 240 }}><Story /></div>],
});

/**
 * Several actions on one object behind a labelled button: the row or toolbar keeps one control
 * instead of many. Here the destructive action sits last, after a separator, as in the demo.
 * @summary Labelled menu of actions on one object, with a destructive item (red, with ×).
 */
export const Actions = meta.story({
  tags: ['canonical'],
  args: { label: 'Actions', listLabel: 'Task actions' },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>Pause</MenuItem>
      <MenuItem shortcut="D">Duplicate</MenuItem>
      <MenuItem>Copy link</MenuItem>
      <MenuSeparator />
      <MenuItem danger>Delete task</MenuItem>
    </Menu>
  ),
});

/**
 * A quiet `…` menu for secondary actions in a dense row or toolbar, where a labelled button would
 * be too loud. Here an unavailable action is shown disabled, with the reason in its label, as in the demo.
 * @summary Quiet `…` menu (ghost, icon only) for actions in a row or toolbar.
 */
export const MoreActions = meta.story({
  tags: ['canonical'],
  args: { label: 'More actions', variant: 'ghost', glyph: '…', iconOnly: true },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>Export log</MenuItem>
      <MenuItem disabled>Move (no permission)</MenuItem>
    </Menu>
  ),
});

/**
 * Opens with the keyboard: ArrowDown on the trigger opens the list on its first item, arrows move,
 * Escape closes it and puts focus back on the trigger. The script provides all of it.
 * @summary Keyboard contract: ArrowDown opens on the first item, arrows move, Escape closes.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { label: 'Actions', listLabel: 'Task actions', onOpenChange: fn() },
  render: Actions.input.render,
  play: async ({ canvas, args, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Actions' });

    await step('ArrowDown on the trigger opens the menu on its first item', async () => {
      trigger.focus();
      await userEvent.keyboard('{ArrowDown}');
      // the list fades in (mg-pop); wait for the end of the opening animation
      await waitFor(() => expect(canvas.getByRole('menu', { name: 'Task actions' })).toBeVisible());
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(canvas.getByRole('menuitem', { name: 'Pause' })).toHaveFocus();
    });

    await step('arrows move between items, End jumps to the last', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(canvas.getByRole('menuitem', { name: /Duplicate/ })).toHaveFocus();
      await userEvent.keyboard('{End}');
      await expect(canvas.getByRole('menuitem', { name: /Delete task/ })).toHaveFocus();
    });

    await step('onOpenChange reports the state the script set', async () => {
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    });

    await step('Escape closes it and returns focus to the trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(canvas.queryByRole('menu')).not.toBeInTheDocument();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveFocus();
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    });
  },
});

// Test harness only: the parent keeps the open state, so it re-renders the menu while it is open.
function OpenStateHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Menu label="Actions" listLabel="Task actions" onOpenChange={setOpen}>
        <MenuItem>Pause</MenuItem>
        <MenuItem>Duplicate</MenuItem>
      </Menu>
      <p>Menu is {open ? 'open' : 'closed'}</p>
    </>
  );
}

/**
 * Proves the React/script contract: a parent that re-renders on `onOpenChange` leaves the menu
 * open, because React writes `hidden` and `aria-expanded` only on the first render.
 * @summary Contract test: parent re-renders while the menu is open leave it open.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <OpenStateHarness />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Actions' });
    await userEvent.click(trigger);
    await expect(canvas.getByText('Menu is open')).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByRole('menu', { name: 'Task actions' })).toBeVisible());
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByText('Menu is closed')).toBeInTheDocument();
  },
});

/**
 * A menu at the right edge of a row or window: the list lines up with the trigger's right edge.
 * @summary List aligned to the trigger's right edge, for menus at the end of a row.
 */
export const AlignEnd = meta.story({
  tags: ['!manifest'],
  args: { label: 'Actions', align: 'end' },
  decorators: [(Story) => <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Story /></div>],
  render: Actions.input.render,
});

/**
 * A trigger whose glyph already says what it opens, as the composer's `+ Attach`, drops the
 * trailing chevron with `chevron={false}`.
 * @summary Trigger without the chevron (`chevron={false}`), for a `+ Attach` style button.
 */
export const WithoutChevron = meta.story({
  tags: ['!manifest'],
  args: { label: 'Attach', variant: 'ghost', size: 'sm', glyph: '+', chevron: false },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>File…</MenuItem>
      <MenuItem>Run log</MenuItem>
    </Menu>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Attach' })).toBeVisible();
    await expect(canvasElement.querySelector('.mg-chevron')).toBeNull();
  },
});

/**
 * A menu in a dialog footer or a composer at the bottom of the screen opens upward.
 * @summary Opens upward, for menus in a footer or composer.
 */
export const OpensUp = meta.story({
  tags: ['!manifest'],
  args: { label: 'Actions', side: 'up' },
  decorators: [(Story) => <div style={{ paddingTop: 200 }}><Story /></div>],
  render: Actions.input.render,
});

/**
 * The list shown in place without a trigger: for documenting the states of items, or a list of
 * actions inside a panel.
 * @summary Always-open list without a trigger, for a panel or for showing item states.
 */
export const Static = meta.story({
  tags: ['canonical', '!manifest'],
  args: { label: 'Menu states', static: true },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>Rest</MenuItem>
      <MenuItem shortcut="H">Hover</MenuItem>
      <MenuItem disabled>Disabled</MenuItem>
      <MenuSeparator />
      <MenuItem danger>Delete</MenuItem>
    </Menu>
  ),
});
