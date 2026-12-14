<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Drawer/Drawer.tsx or its stories. -->
# Drawer

Off-canvas modal panel (sidebar, filters) for narrow layouts, from the left or right; opened and closed through `open`.

`import { Drawer } from 'magik-design-system/react';` · group: Overlays · Storybook id: `components-drawer`

An off-canvas panel for narrow layouts (`<dialog class="mg-drawer">`) on the frame layer, sliding in from the left over the scrim, or from the right with `side="end"`.

## Use when

- The layout drops the sidebar at a narrow width: put the sidebar in a drawer.
- Filters or a detail panel need the side of a narrow screen.

## Alternatives

- **Dialog**: a decision or a short form in the middle of the screen.
- **Sidebar**: the same navigation in place, at full width.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it opens it as a modal, slides it and returns focus.
- MUST: Update your `open` state in `onOpenChange`: the drawer closes itself on Escape, the scrim and the `×` button.
- MUST NOT: Render it with the HTML `open` attribute: that opens it without the scrim, focus trap or slide.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| title (required) | `ReactNode` |  | The title in the head (`mg-drawer__title`): the workspace name, "Filters". |
| side | `'start'\|'end'` | `'start'` | The edge it slides in from: `start` (left) or `end` (right, `mg-drawer--end`). |
| closeLabel | `string` | `'Close'` | The accessible name of the `×` button in the head, which closes the drawer (`data-mg-close`). |
| open | `boolean` |  | Whether the drawer is open. |
| onOpenChange | `OpenChangeHandler` |  | Called when the drawer opens or closes by anything other than the `open` prop: the `×` button, Escape, a click on the scrim, a submit button, an opener with `data-mg-open`. |
| busy | `boolean` | `false` | A request is in flight (`data-mg-busy`): the `×` button, Escape and the scrim do not close it. |
| backdrop | `'close'\|'static'` | `'close'` | `static` keeps the drawer open on a click on the scrim (`data-mg-backdrop="static"`). |
| scroll | `'reveal'\|'start'` | `'reveal'` | `start` opens the body at its top even when the focused control is further down (`data-mg-scroll="start"`). |
| hotkey | `string` |  | A shortcut that opens and closes it (`data-mg-hotkey`), such as `"mod+b"`. |
| static | `boolean` | `false` | Draw the panel in place (`mg-drawer--static`, `role="presentation"`), for documentation. |
| titleAs | `'h1'\|'h2'\|'h3'\|'p'` | `'h2' ('p' when static)` | The element of the title. |
| children | `ReactNode` |  | The body (`mg-drawer__body`), which scrolls: a sidebar, a list of filters, a detail panel. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Navigation

Sidebar navigation in a drawer from the left, for a layout too narrow for the sidebar.

```tsx
const Navigation = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Menu
      </Button>
      <Drawer title="Pracownia Źdźbło" open={open} onOpenChange={setOpen}>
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
};
```

### Filters

Filters in a drawer from the right, opened by a `data-mg-open` button without state.

```tsx
const Filters = () => {
  const id = useId();
  return (
    <>
      <Button variant="ghost" data-mg-open={id}>
        Filters
      </Button>
      <Drawer title="Filters" side="end" id={id}>
        <Fieldset legend="Status">
          <Checkbox defaultChecked>Running</Checkbox>
          <Checkbox>Failed</Checkbox>
          <Checkbox>Done</Checkbox>
        </Fieldset>
      </Drawer>
    </>
  );
};
```

## More stories

- Static: Static preview (`static`) for documentation pages; never for a real drawer. (variant, no snippet)
- Navigation Open: The Navigation drawer, open, for the accessibility check. (variant, no snippet)
- Keyboard And Close: Contract test: focus in and back, Tab inside, × and Escape close it, busy holds it. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--icon`, `mg-btn--secondary`, `mg-btn--sm`, `mg-btn__glyph`, `mg-check`, `mg-check__box`, `mg-count`, `mg-drawer`, `mg-drawer--end`, `mg-drawer__body`, `mg-drawer__head`, `mg-drawer__title`, `mg-fieldset`, `mg-indicator`, `mg-label`, `mg-sidebar`, `mg-sidebar__link`, `mg-sidebar__list`, `mg-sidebar__nav`, `mg-sr`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#drawer
- docs/install.md#dialogs-controlled-by-a-framework
