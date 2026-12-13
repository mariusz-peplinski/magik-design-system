import { useId, useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { Count } from '../Count/Count.js';
import { Fieldset } from '../Fieldset/Fieldset.js';
import { Sidebar, SidebarLink, SidebarNav } from '../Sidebar/Sidebar.js';
import { Drawer } from './Drawer.js';

const meta = preview.meta({
  component: Drawer,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'drawer',
      reactOnly: {
        'class:mg-indicator': 'the shared hover/current box js/magik.js inserts at init into the SidebarNav',
      },
    },
  },
});

/**
 * The sidebar of a narrow layout, behind a "Menu" button: the drawer slides in from the left over
 * the scrim, focus moves into it, and Escape, the scrim or `×` close it and return focus to the
 * button.
 * @summary Sidebar navigation in a drawer from the left, for a layout too narrow for the sidebar.
 */
export const Navigation = meta.story({
  tags: ['canonical'],
  args: { title: 'Pracownia Źdźbło' },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
          Menu
        </Button>
        <Drawer {...args} open={open} onOpenChange={setOpen}>
          <Sidebar label="Workspace">
            <SidebarNav label="Workspace sections">
              <SidebarLink href="#drawer">
                Inbox <Count hiddenLabel="new">3</Count>
              </SidebarLink>
              <SidebarLink href="#drawer" aria-current="page">
                Runs
              </SidebarLink>
              <SidebarLink href="#drawer">Agents</SidebarLink>
              <SidebarLink>Archive</SidebarLink>
            </SidebarNav>
          </Sidebar>
        </Drawer>
      </>
    );
  },
});

/**
 * Filters at the right edge (`side="end"`), opened by a button with `data-mg-open` set to the
 * drawer's id, with no React state. The filters apply as they change; `×` closes it.
 * @summary Filters in a drawer from the right, opened by a `data-mg-open` button without state.
 */
export const Filters = meta.story({
  tags: ['canonical'],
  args: { title: 'Filters', side: 'end' },
  render: function Render(args) {
    const id = useId();
    return (
      <>
        <Button variant="ghost" data-mg-open={id}>
          Filters
        </Button>
        <Drawer {...args} id={id}>
          <Fieldset legend="Status">
            <Checkbox defaultChecked>Running</Checkbox>
            <Checkbox>Failed</Checkbox>
            <Checkbox>Done</Checkbox>
          </Fieldset>
        </Drawer>
      </>
    );
  },
});

/**
 * The panel drawn in place, for documentation: no `<dialog>`, no modal behaviour. The head stays;
 * the body scrolls.
 * @summary Static preview (`static`) for documentation pages; never for a real drawer.
 */
export const Static = meta.story({
  tags: ['!manifest'],
  args: { title: 'Static preview', static: true, children: 'The panel drawn in place. The head stays; the body scrolls.' },
});

// ---------------------------------------------------------------- contract tests (not in the docs)

let opens = 0;
const countOpens = () => {
  opens = 0;
  const on = () => opens++;
  document.addEventListener('magik:open', on);
  return () => document.removeEventListener('magik:open', on);
};

/** @summary The Navigation drawer, open, for the accessibility check. */
export const NavigationOpen = meta.story({
  ...Navigation.input,
  tags: ['!manifest', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole('button', { name: 'Menu' }).click();
    await waitFor(() => expect(canvasElement.querySelector('dialog')).toHaveAttribute('open'));
  },
});

function Harness({ onOpenChange }: { onOpenChange: (open: boolean, value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setOpen(true)}>
        Open
      </button>
      <Drawer
        title="Filters"
        side="end"
        open={open}
        busy={busy}
        onOpenChange={(next, value) => {
          onOpenChange(next, value);
          setOpen(next);
        }}
      >
        {/* a bare text field: the test needs a focus target, and an Input would join every snippet's import line */}
        <input type="text" aria-label="Search filters" />
        <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setBusy((b) => !b)}>
          Toggle busy
        </button>
      </Drawer>
    </>
  );
}

/**
 * Proves the drawer's keyboard and close contract: opened by prop it moves focus to the first
 * text field, Tab stays inside, `×` and the cancel event (Escape) close it and are reported, focus
 * returns to the opener, `busy` holds it open, and StrictMode opens it once.
 * @summary Contract test: focus in and back, Tab inside, × and Escape close it, busy holds it.
 */
export const KeyboardAndClose = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { title: 'Filters', onOpenChange: fn() },
  beforeEach: countOpens,
  render: (args) => <Harness onOpenChange={args.onOpenChange!} />,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const drawer = canvasElement.querySelector('dialog')!;
    const opener = canvas.getByRole('button', { name: 'Open' });
    const openIt = async () => {
      await userEvent.click(opener);
      await waitFor(() => expect(drawer).toHaveAttribute('open'));
      await waitFor(() => expect(canvas.getByRole('textbox', { name: 'Search filters' })).toHaveFocus());
    };
    await step('opens as a modal, named by its title; focus on the first text field', async () => {
      await openIt();
      await expect(drawer.matches(':modal')).toBe(true);
      await expect(canvas.getByRole('dialog', { name: 'Filters' })).toBe(drawer);
    });
    await step('Tab moves through the controls inside', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Toggle busy' })).toHaveFocus();
    });
    await step('× closes it; reported; focus back on the opener', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, ''));
      await expect(drawer).not.toHaveAttribute('open');
      await expect(opener).toHaveFocus();
    });
    await step('busy: cancel (Escape) and × do nothing', async () => {
      await openIt();
      await userEvent.click(canvas.getByRole('button', { name: 'Toggle busy' }));
      drawer.dispatchEvent(new Event('cancel', { cancelable: true }));
      await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
      await new Promise((r) => setTimeout(r, 400));
      await expect(drawer).toHaveAttribute('open');
      await userEvent.click(canvas.getByRole('button', { name: 'Toggle busy' }));
    });
    await step('the cancel event (what Escape fires) closes it', async () => {
      drawer.dispatchEvent(new Event('cancel', { cancelable: true }));
      await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'cancel'));
      await expect(opener).toHaveFocus();
    });
    await step('each open opened once under StrictMode', async () => {
      await expect(opens).toBe(2);
    });
  },
});
