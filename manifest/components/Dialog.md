<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Dialog/Dialog.tsx or its stories. -->
# Dialog

Modal dialog (native `<dialog>`): title, description, scrolling body, footer; opened and closed through `open`.

`import { Dialog } from 'magik-design-system/react';` · group: Overlays · Storybook id: `components-dialog`

A native modal `<dialog class="mg-dialog">` with a title, an optional description, a body and a footer.

## Use when

- A decision or a short form must be finished before going on: confirm a destructive action, edit settings, rename.

## Avoid when

- The content is navigation or a list of filters at the side of a narrow layout: use Drawer.

## Alternatives

- **Drawer**: an off-canvas panel (sidebar, filters) for narrow layouts.
- **CommandPalette**: a searchable list of commands.
- **Menu**: a few actions on one object, without a form.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it supplies the fade, the focus rules and the backdrop click.
- MUST: Put `data-mg-autofocus` on the control that should get focus; React's `autoFocus` writes no attribute the dialog can see.
- MUST: Set `busy` while a request is in flight, so Escape, the backdrop and submit buttons cannot close it.
- MUST: Update your `open` state in `onOpenChange`: the dialog closes itself on Escape, the backdrop and submit.
- MUST NOT: Render it with the HTML `open` attribute: that opens it without the backdrop, focus trap or fade.
- SHOULD NOT: Put a menu or popover in a scrolling body; put it in the footer, or use `overflow` on a short dialog.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| title (required) | `ReactNode` |  | The title (`mg-dialog__title`), a question or the name of the task ("Abort run GŻ-412?"). |
| description | `ReactNode` |  | One or two sentences under the title (`mg-dialog__text`): what happens and what is kept. |
| footer | `ReactNode` |  | The buttons (`mg-dialog__footer`), placed after the scrolling body so they stay in view and may hold a `Menu`. |
| open | `boolean` |  | Whether the dialog is open. |
| onOpenChange | `OpenChangeHandler` |  | Called when the dialog opens or closes by anything other than the `open` prop: Escape, the backdrop, `data-mg-close`, a submit button (with its `value` as `returnValue`), an opener with `data-mg-open`, a `hotkey`. |
| size | `'default'\|'md'\|'lg'\|'xl'` | `'default'` | Width: `default` 460px, `md` 560px, `lg` 720px, `xl` 960px. |
| overflow | `boolean` | `false` | Turn the body's scroll off (`mg-dialog--overflow`), for a short dialog with a menu or popover in its body. |
| busy | `boolean` | `false` | A request is in flight (`data-mg-busy`): Escape, the backdrop, `data-mg-close` and submit buttons do not close it. |
| backdrop | `'close'\|'static'` | `'close'` | `static` keeps the dialog open on a click on the backdrop (`data-mg-backdrop="static"`). |
| scroll | `'reveal'\|'start'` | `'reveal'` | `start` opens the body at its top even when the focused field is further down (`data-mg-scroll="start"`); by default it scrolls just far enough to show that field. |
| hotkey | `string` |  | A shortcut that opens and closes it (`data-mg-hotkey`), such as `"mod+k"` (Ctrl or ⌘). |
| static | `boolean` | `false` | Draw the panel in place, not as a modal (`mg-dialog--static`, `role="presentation"`), for documentation. |
| titleAs | `'h1'\|'h2'\|'h3'\|'h4'\|'p'` | `'h2' ('p' when static)` | The element of the title. |
| children | `ReactNode` |  | The body (`mg-dialog__body`), under the title and description: fields, a figure, a list. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Confirm

Confirm a destructive action: question, what is kept, Cancel focused first, danger verb.

```tsx
const Confirm = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Abort run…
      </Button>
      <Dialog
        title="Abort run GŻ-412?" description="The migration stops at 47 of 59 tables. The database backup is kept."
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
};
```

### Settings

Settings form (`size="md"`) with a footer menu; the footer stays in view while the body scrolls.

```tsx
const Settings = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Run settings…</Button>
      <Dialog
        title="Run settings · GŻ-412" description="Applies to the next run. The running migration keeps its settings." size="md"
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
};
```

### Busy

Busy while saving: `busy` blocks every user close; setting `open` to false still closes it.

```tsx
const Busy = () => {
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
        title="Rename run GŻ-412"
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
};
```

## More stories

- Opened By Button: Opened by a `data-mg-open` button (bare id), no state; an `xl` dialog with a screenshot.
- Static: Static preview (`static`) for documentation pages; never for a real dialog. (variant, no snippet)
- Confirm Open: The Confirm dialog, open, for the accessibility check. (variant, no snippet)
- Settings Open: The Settings dialog, open, for the accessibility check. (variant, no snippet)
- Open Close Contract: Contract test: open by prop; close by data-mg-close, submit, cancel (Escape), backdrop, prop. (variant, no snippet)
- Busy Contract: Contract test: busy blocks every user close; mounted open, it opens once under StrictMode. (variant, no snippet)
- Unmount While Open: Contract test: unmounting an open dialog restores the page and the focus. (variant, no snippet)
- Opener Contract: Contract test: data-mg-open with a bare id (React ids) opens it; `#` + a React 18 id does not. (variant, no snippet)
- Survives Rerender: Contract test: re-renders of an open dialog keep it open and keep focus. (variant, no snippet)
- Without Script: Contract test: without window.Magik, open uses showModal() and close() directly. (variant, no snippet)

## Classes

Renders `mg-ascii`, `mg-ascii--plate`, `mg-ascii__art`, `mg-ascii__cap`, `mg-ascii__far`, `mg-ascii__ink`, `mg-ascii__mid`, `mg-ascii__near`, `mg-btn`, `mg-btn--danger`, `mg-btn--ghost`, `mg-btn--primary`, `mg-btn--secondary`, `mg-btn__glyph`, `mg-check`, `mg-check__box`, `mg-chevron`, `mg-dialog`, `mg-dialog--md`, `mg-dialog--xl`, `mg-dialog__body`, `mg-dialog__figure`, `mg-dialog__footer`, `mg-dialog__text`, `mg-dialog__title`, `mg-field`, `mg-fieldset`, `mg-figure`, `mg-figure__cap`, `mg-frame`, `mg-input`, `mg-label`, `mg-menu`, `mg-menu__item`, `mg-menu__list`, `mg-radio`, `mg-radio__box`, `mg-select`, `mg-stepper`, `mg-stepper__btn`, `mg-stepper__value`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#dialog
- docs/install.md#dialogs-controlled-by-a-framework
