import { useId, useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import appDark from '../../../docs/screenshots/app-dark.png';
import { AsciiArt, AsciiTone } from '../AsciiArt/AsciiArt.js';
import { AsciiFigure } from '../AsciiFigure/AsciiFigure.js';
import { Button } from '../Button/Button.js';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { Field } from '../Field/Field.js';
import { Fieldset } from '../Fieldset/Fieldset.js';
import { Figure, Frame } from '../Figure/Figure.js';
import { Input } from '../Input/Input.js';
import { Menu, MenuItem } from '../Menu/Menu.js';
import { Radio } from '../Radio/Radio.js';
import { Select } from '../Select/Select.js';
import { Stepper } from '../Stepper/Stepper.js';
import { Dialog } from './Dialog.js';

const MENU_FORM = 'Menu in the Settings footer is the button form of a menu (the Menu component); the demo shows the <details> form';

const meta = preview.meta({
  component: Dialog,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'dialog',
      reactOnly: {
        'attr:aria-haspopup': MENU_FORM,
        'attr:aria-expanded': MENU_FORM,
        'attr:aria-controls': MENU_FORM,
      },
    },
  },
});

/**
 * Confirm a destructive action. The title asks the question, the description says what stops and
 * what is kept; Cancel gets focus first (`data-mg-autofocus`), and the danger button names the
 * action. The submit buttons close the dialog and their `value` arrives in `onOpenChange`.
 * @summary Confirm a destructive action: question, what is kept, Cancel focused first, danger verb.
 */
export const Confirm = meta.story({
  tags: ['canonical'],
  args: {
    title: 'Abort run GŻ-412?',
    description: 'The migration stops at 47 of 59 tables. The database backup is kept.',
  },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="danger" onClick={() => setOpen(true)}>
          Abort run…
        </Button>
        <Dialog
          {...args}
          open={open}
          onOpenChange={(next, value) => {
            setOpen(next);
            if (value === 'confirm') console.info('abort GŻ-412');
          }}
          footer={
            <>
              <Button type="submit" value="cancel" data-mg-autofocus>
                Cancel
              </Button>
              <Button variant="danger" type="submit" value="confirm">
                Abort run
              </Button>
            </>
          }
        >
          {/* mg-dialog__figure: the dialog's own figure size, which Dialog has no prop for yet */}
          <AsciiFigure plate caption="State after abort" className="mg-dialog__figure" aria-hidden="true">
            <AsciiArt>
              <AsciiTone tone="mid">{'tables '}</AsciiTone>
              <AsciiTone tone="near">███████████████████▌</AsciiTone>
              <AsciiTone tone="ink">│</AsciiTone>
              <AsciiTone tone="far">····</AsciiTone>
              <AsciiTone tone="mid">{'  47/59'}</AsciiTone>
              {'\n'}
              <AsciiTone tone="mid">{'copy   '}</AsciiTone>
              <AsciiTone tone="near">████████████████████████</AsciiTone>
              <AsciiTone tone="mid">{'  2.1 GB ✓'}</AsciiTone>
            </AsciiArt>
          </AsciiFigure>
        </Dialog>
      </>
    );
  },
});

/**
 * A short form in a wider dialog (`size="md"`). The footer sits after the scrolling body, so it
 * stays in view and can hold a menu that opens upward past the dialog's edge.
 * @summary Settings form (`size="md"`) with a footer menu; the footer stays in view while the body scrolls.
 */
export const Settings = meta.story({
  tags: ['canonical'],
  args: {
    title: 'Run settings · GŻ-412',
    description: 'Applies to the next run. The running migration keeps its settings.',
    size: 'md',
  },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Run settings…</Button>
        <Dialog
          {...args}
          // the description is helper text here, not the dialog's description
          aria-describedby={undefined}
          open={open}
          onOpenChange={setOpen}
          footer={
            <>
              <Menu label="More" listLabel="More settings" variant="ghost" size="md" style={{ marginRight: 'auto' }}>
                <MenuItem>Reset to defaults</MenuItem>
                <MenuItem>Copy as JSON</MenuItem>
                <MenuItem>Save as preset…</MenuItem>
              </Menu>
              <Button type="submit" value="cancel" data-mg-autofocus>
                Cancel
              </Button>
              <Button variant="primary" type="submit" value="save">
                Save
              </Button>
            </>
          }
        >
          <Field label="Executor">
            <Select>
              <option>agent · sójka-2</option>
              <option>agent · puchacz</option>
            </Select>
          </Field>
          <Field label="Batch size">
            <Stepper label="Batch size" decrementLabel="Smaller batch" incrementLabel="Larger batch" defaultValue={500} min={100} max={5000} step={100} />
          </Field>
          <Fieldset legend="When the run fails">
            <Radio name="dlg-fail" defaultChecked>
              Stop and keep the backup
            </Radio>
            <Radio name="dlg-fail">Retry once</Radio>
          </Fieldset>
          <Checkbox defaultChecked>E-mail Zofia Żak when it finishes</Checkbox>
        </Dialog>
      </>
    );
  },
});

/**
 * A request runs after the person confirms: `busy` holds the dialog open (Escape, the backdrop and
 * submit buttons do nothing) until the code closes it by setting `open` to false. The field to
 * edit gets focus with `data-mg-autofocus`.
 * @summary Busy while saving: `busy` blocks every user close; setting `open` to false still closes it.
 */
export const Busy = meta.story({
  tags: ['canonical'],
  args: { title: 'Rename run GŻ-412' },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const rename = () => {
      setBusy(true);
      // the request; on success the code closes the dialog
      setTimeout(() => {
        setBusy(false);
        setOpen(false);
      }, 1500);
    };
    return (
      <>
        <Button onClick={() => setOpen(true)}>Rename run…</Button>
        <Dialog
          {...args}
          open={open}
          busy={busy}
          onOpenChange={setOpen}
          footer={
            <>
              <Button type="submit" value="cancel">
                Cancel
              </Button>
              <Button variant="primary" onClick={rename}>
                {busy ? 'Renaming…' : 'Rename'}
              </Button>
            </>
          }
        >
          <Field label="Name">
            <Input defaultValue="faktury → Postgres 17" data-mg-autofocus />
          </Field>
        </Dialog>
      </>
    );
  },
});

/**
 * A dialog opened without React state: a button with `data-mg-open` set to the dialog's `id` opens
 * it, and its Close button submits. Pass the bare id (no `#`): js/magik.js escapes it, so ids from
 * `useId()` work too. `onOpenChange` still reports both changes.
 * @summary Opened by a `data-mg-open` button (bare id), no state; an `xl` dialog with a screenshot.
 */
export const OpenedByButton = meta.story({
  tags: ['canonical'],
  args: { title: 'app-dark.png', size: 'xl' },
  render: function Render(args) {
    const id = useId();
    return (
      <>
        <Button variant="ghost" data-mg-open={id}>
          Open screenshot…
        </Button>
        <Dialog
          {...args}
          id={id}
          footer={
            <Button type="submit" value="close">
              Close
            </Button>
          }
        >
          <Figure caption="1440 × 900 · dark theme">
            <Frame>
              <img src={appDark} alt="The layered window in the dark theme: sidebar, run list and run detail." width={1440} height={900} loading="lazy" />
            </Frame>
          </Figure>
        </Dialog>
      </>
    );
  },
});

/**
 * The panel drawn in place, for documentation: no `<dialog>`, no modal behaviour. The footer is a
 * sibling of the body, so it stays put while the body scrolls.
 * @summary Static preview (`static`) for documentation pages; never for a real dialog.
 */
export const Static = meta.story({
  tags: ['!manifest'],
  args: {
    static: true,
    size: 'lg',
    title: 'Static preview · lg',
    description: 'The same panel drawn in place, for documentation. The footer is a sibling of the body, so it stays put while the body scrolls.',
    footer: (
      <>
        <Button>Cancel</Button>
        <Button variant="primary">Save</Button>
      </>
    ),
  },
});

// ---------------------------------------------------------------- contract tests (not in the docs)

// magik:open events per dialog, counted from before the story mounts
let opens = 0;
const countOpens = () => {
  opens = 0;
  const on = () => opens++;
  document.addEventListener('magik:open', on);
  return () => document.removeEventListener('magik:open', on);
};
const fade = () => new Promise((r) => setTimeout(r, 400)); // longer than the 320ms close fallback
const dialogIn = (root: HTMLElement) => root.querySelector('dialog')!;

/** @summary The Confirm dialog, open, for the accessibility check. */
export const ConfirmOpen = meta.story({
  ...Confirm.input,
  tags: ['!manifest', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole('button', { name: 'Abort run…' }).click();
    await waitFor(() => expect(dialogIn(canvasElement)).toHaveAttribute('open'));
    await expect(canvas.getByRole('dialog', { name: 'Abort run GŻ-412?' })).toHaveAccessibleDescription(/47 of 59 tables/);
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  },
});

/** @summary The Settings dialog, open, for the accessibility check. */
export const SettingsOpen = meta.story({
  ...Settings.input,
  tags: ['!manifest', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole('button', { name: 'Run settings…' }).click();
    await waitFor(() => expect(dialogIn(canvasElement)).toHaveAttribute('open'));
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  },
});

// Test harness: controls are plain elements with mg-btn classes (see docs/dev/conventions.md).
function ContractHarness({ onOpenChange }: { onOpenChange: (open: boolean, value: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setOpen(true)}>
        Open
      </button>
      <Dialog
        title="Contract"
        open={open}
        onOpenChange={(next, value) => {
          onOpenChange(next, value);
          setOpen(next);
        }}
        footer={
          <>
            <button type="button" className="mg-btn mg-btn--ghost" data-mg-close="">
              Dismiss
            </button>
            <button type="button" className="mg-btn mg-btn--ghost" onClick={() => setOpen(false)}>
              Close by prop
            </button>
            <button type="submit" className="mg-btn mg-btn--primary" value="confirm" data-mg-autofocus>
              Confirm
            </button>
          </>
        }
      />
      <p>State: {open ? 'open' : 'closed'}</p>
    </>
  );
}

/**
 * Proves the open/close contract with js/magik.js: open by prop, focus on `data-mg-autofocus`,
 * every user close reported with its `returnValue`, focus back on the opener, no double open under
 * StrictMode, and a close by prop not reported back.
 * @summary Contract test: open by prop; close by data-mg-close, submit, cancel (Escape), backdrop, prop.
 */
export const OpenCloseContract = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { title: 'Contract', onOpenChange: fn() },
  beforeEach: countOpens,
  render: (args) => <ContractHarness onOpenChange={args.onOpenChange!} />,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const opener = canvas.getByRole('button', { name: 'Open' });
    const dialog = dialogIn(canvasElement);
    const spy = args.onOpenChange as ReturnType<typeof fn>;
    const openIt = async () => {
      await userEvent.click(opener);
      await waitFor(() => expect(dialog).toHaveAttribute('open'));
      await expect(dialog.matches(':modal')).toBe(true);
      await waitFor(() => expect(canvas.getByRole('button', { name: 'Confirm' })).toHaveFocus());
    };
    const closed = async () => {
      await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
      await waitFor(() => expect(opener).toHaveFocus());
      // the native close event (which reports the change) fires a task after the attribute goes
      await waitFor(() => expect(canvas.getByText('State: closed')).toBeInTheDocument());
    };

    await step('the prop opens it as a modal; focus goes to data-mg-autofocus; reported nothing', async () => {
      await openIt();
      await expect(dialog).toHaveAccessibleName('Contract');
      await expect(spy).not.toHaveBeenCalled();
    });
    await step('data-mg-close closes it with the fade and focus returns to the opener', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
      await expect(dialog).toHaveAttribute('data-mg-closing');
      await closed();
      await expect(spy).toHaveBeenLastCalledWith(false, '');
    });
    await step('a submit button closes it with its value as returnValue', async () => {
      await openIt();
      await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }));
      await closed();
      await expect(spy).toHaveBeenLastCalledWith(false, 'confirm');
    });
    await step('the cancel event (what Escape fires) closes it with "cancel"', async () => {
      await openIt();
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      await closed();
      await expect(spy).toHaveBeenLastCalledWith(false, 'cancel');
    });
    await step('a press and release on the backdrop closes it', async () => {
      await openIt();
      await userEvent.pointer({ keys: '[MouseLeft]', target: dialog, coords: { clientX: 2, clientY: 2 } });
      await closed();
      await expect(spy).toHaveBeenLastCalledWith(false, 'cancel');
    });
    await step('setting open to false closes it and is not reported back', async () => {
      await openIt();
      const calls = spy.mock.calls.length;
      await userEvent.click(canvas.getByRole('button', { name: 'Close by prop' }));
      await closed();
      await expect(spy).toHaveBeenCalledTimes(calls);
    });
    await step('StrictMode ran the effects twice, yet each open opened once', async () => {
      await expect(opens).toBe(5);
    });
  },
});

function BusyHarness() {
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState(true);
  return (
    <>
      <p>State: {open ? 'open' : 'closed'}</p>
      <Dialog
        title="Saving"
        open={open}
        busy={busy}
        onOpenChange={setOpen}
        footer={
          <>
            <button type="button" className="mg-btn mg-btn--ghost" data-mg-close="">
              Dismiss
            </button>
            <button type="submit" className="mg-btn mg-btn--secondary" value="cancel">
              Cancel
            </button>
            <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setBusy((b) => !b)}>
              Toggle busy
            </button>
            <button type="button" className="mg-btn mg-btn--primary" onClick={() => setOpen(false)}>
              Done
            </button>
          </>
        }
      />
    </>
  );
}

/**
 * Proves `busy`: while it is set, the cancel event (Escape), the backdrop, `data-mg-close` and
 * submit buttons leave the dialog open, and re-renders that toggle it do not close it; setting
 * `open` to false still closes it. Also mounts already open: StrictMode opens it once.
 * @summary Contract test: busy blocks every user close; mounted open, it opens once under StrictMode.
 */
export const BusyContract = meta.story({
  tags: ['!manifest', '!autodocs'],
  beforeEach: countOpens,
  render: () => <BusyHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const dialog = dialogIn(canvasElement);
    await step('mounted with open: opened once although StrictMode ran the effect twice', async () => {
      await waitFor(() => expect(dialog).toHaveAttribute('open'));
      await expect(dialog).toHaveAttribute('data-mg-busy');
      await expect(opens).toBe(1);
    });
    await step('cancel (Escape), backdrop, data-mg-close and submit do nothing while busy', async () => {
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      await userEvent.pointer({ keys: '[MouseLeft]', target: dialog, coords: { clientX: 2, clientY: 2 } });
      await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
      await fade();
      await expect(dialog).toHaveAttribute('open');
      await expect(dialog).not.toHaveAttribute('data-mg-closing');
    });
    await step('re-renders that clear and set busy keep it open', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Toggle busy' }));
      await expect(dialog).not.toHaveAttribute('data-mg-busy');
      await userEvent.click(canvas.getByRole('button', { name: 'Toggle busy' }));
      await expect(dialog).toHaveAttribute('data-mg-busy');
      await fade();
      await expect(dialog).toHaveAttribute('open');
      await expect(opens).toBe(1);
    });
    await step('open={false} closes it even while busy', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
      await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
      await waitFor(() => expect(canvas.getByText('State: closed')).toBeInTheDocument());
    });
  },
});

function UnmountHarness() {
  const [mounted, setMounted] = useState(true);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setOpen(true)}>
        Open
      </button>
      {mounted && (
        <Dialog
          title="Unmount"
          open={open}
          onOpenChange={setOpen}
          footer={
            <button type="button" className="mg-btn mg-btn--primary" onClick={() => setMounted(false)}>
              Remove the dialog
            </button>
          }
        />
      )}
    </>
  );
}

/**
 * Proves that a dialog unmounted while open leaves nothing behind: no open dialog, no modal (the
 * page is not inert), focus back on the opener.
 * @summary Contract test: unmounting an open dialog restores the page and the focus.
 */
export const UnmountWhileOpen = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <UnmountHarness />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const opener = canvas.getByRole('button', { name: 'Open' });
    await userEvent.click(opener);
    await waitFor(() => expect(dialogIn(canvasElement)).toHaveAttribute('open'));
    await userEvent.click(canvas.getByRole('button', { name: 'Remove the dialog' }));
    await expect(canvasElement.querySelector('dialog')).toBeNull();
    await expect(document.querySelector('dialog[open], :modal')).toBeNull();
    await expect(opener).toHaveFocus();
    await expect(opener.closest('[inert]')).toBeNull();
  },
});

function OpenerHarness({ id, onOpenChange }: { id: string; onOpenChange: (open: boolean, value: string) => void }) {
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary" data-mg-open={id}>
        Bare id
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary" data-mg-open={`#${id}`}>
        Hash id
      </button>
      <Dialog
        id={id}
        title="Opened by a button"
        onOpenChange={onOpenChange}
        footer={
          <button type="button" className="mg-btn mg-btn--secondary" data-mg-close="done">
            Done
          </button>
        }
      />
    </>
  );
}

/**
 * Proves `data-mg-open` openers on an uncontrolled dialog with a React 18 style id (`:r7:`): the
 * bare id works (the script escapes it), `#:r7:` is not a valid selector and opens nothing. Both
 * changes are reported through `onOpenChange`.
 * @summary Contract test: data-mg-open with a bare id (React ids) opens it; `#` + a React 18 id does not.
 */
export const OpenerContract = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { title: 'Opened by a button', onOpenChange: fn() },
  render: (args) => <OpenerHarness id=":r7:" onOpenChange={args.onOpenChange!} />,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const dialog = dialogIn(canvasElement);
    await step('"#:r7:" is not a valid selector: nothing opens', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Hash id' }));
      await fade();
      await expect(dialog).not.toHaveAttribute('open');
    });
    await step('the bare id opens it, and onOpenChange reports it', async () => {
      const opener = canvas.getByRole('button', { name: 'Bare id' });
      await userEvent.click(opener);
      await waitFor(() => expect(dialog).toHaveAttribute('open'));
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(true, '');
      await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
      await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'done'));
      await expect(opener).toHaveFocus();
    });
  },
});

function RerenderHarness() {
  const [open, setOpen] = useState(false);
  const [renders, setRenders] = useState(0);
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setOpen(true)}>
        Open
      </button>
      <Dialog
        title={`Render ${renders}`}
        open={open}
        onOpenChange={setOpen}
        footer={
          <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setRenders((n) => n + 1)}>
            Re-render
          </button>
        }
      >
        <Input aria-label="Note" defaultValue="" data-mg-autofocus />
      </Dialog>
    </>
  );
}

/**
 * Proves that the parent re-rendering an open dialog (a changing title, a typed field) leaves it
 * open, focused and opened once.
 * @summary Contract test: re-renders of an open dialog keep it open and keep focus.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  beforeEach: countOpens,
  render: () => <RerenderHarness />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const dialog = dialogIn(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await waitFor(() => expect(dialog).toHaveAttribute('open'));
    const field = canvas.getByRole('textbox', { name: 'Note' });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.type(field, 'kept');
    for (let i = 0; i < 3; i++) await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
    await expect(canvas.getByRole('dialog', { name: 'Render 3' })).toBeInTheDocument();
    await fade();
    await expect(dialog).toHaveAttribute('open');
    await expect(field).toHaveValue('kept');
    await expect(opens).toBe(1);
  },
});

/**
 * Without js/magik.js (`window.Magik` removed for this story) the `open` prop still opens the
 * dialog with `showModal()` and closes it with `close()`. The script's document listeners stay in
 * this page, so only the component's own fallback is tested here.
 * @summary Contract test: without window.Magik, open uses showModal() and close() directly.
 */
export const WithoutScript = meta.story({
  tags: ['!manifest', '!autodocs'],
  beforeEach: () => {
    const saved = window.Magik;
    window.Magik = undefined;
    return () => {
      window.Magik = saved;
    };
  },
  render: () => <ContractHarness onOpenChange={() => {}} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const dialog = dialogIn(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await expect(dialog).toHaveAttribute('open');
    await expect(dialog.matches(':modal')).toBe(true);
    await userEvent.click(canvas.getByRole('button', { name: 'Close by prop' }));
    await expect(dialog).not.toHaveAttribute('open');
    await expect(dialog).not.toHaveAttribute('data-mg-closing');
  },
});
