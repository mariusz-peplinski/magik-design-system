<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Sidebar/Sidebar.tsx or its stories. -->
# Sidebar

App sidebar (workspace switch, section links, user) on the frame layer, `--mg-rail` wide.

`import { Sidebar } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-sidebar`

The app sidebar: the workspace switch at the top, the section links, the signed-in person at the bottom.

## Use when

- An app with several sections a person moves between all the time: inbox, tasks, runs, settings.

## Avoid when

- A site with a few pages: use Nav.

## Alternatives

- **Nav**: the top navigation of a site.
- **TabNav**: the sections of one object, as link tabs.

## Rules

- SHOULD: Place the sidebar on the frame layer (`Layer level={0}`), as `Window` does.
- SHOULD: Give the sidebar's column `var(--mg-rail)` in an app shell of your own; only `Window` reads it.
- SHOULD: Put the sidebar in a drawer on narrow screens.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The accessible name of the sidebar (`aria-label` on the `aside`), such as "Workspace". |
| children | `ReactNode` |  | `SidebarWorkspace`, `SidebarNav` and `SidebarUser`, in that order. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

App sidebar: workspace switch, section links with the current one marked, and the user.

```tsx
const Default = () => <Sidebar label="Workspace">
  <SidebarWorkspace avatar="PŹ">Pracownia Źdźbło</SidebarWorkspace>
  <SidebarNav label="Workspace sections">
    <SidebarLink href="#sidebar">
      Inbox <Count hiddenLabel="new">3</Count>
    </SidebarLink>
    <SidebarLink href="#sidebar">Tasks</SidebarLink>
    <SidebarLink href="#sidebar" aria-current="page">
      Runs
    </SidebarLink>
    <SidebarLink href="#sidebar">Agents</SidebarLink>
    <SidebarLink href="#sidebar">Log</SidebarLink>
    <SidebarLink>Archive</SidebarLink>
    <SidebarLink href="#sidebar">Settings</SidebarLink>
  </SidebarNav>
  <SidebarUser avatar="ZŻ">Zofia Żak</SidebarUser>
</Sidebar>;
```

### View Switch

View switches (buttons) driven by app state; `aria-current` follows the state.

```tsx
const ViewSwitch = () => {
  const [view, setView] = useState('runs');
  const item = (id: string, name: string) => (
    <SidebarLink aria-current={view === id ? 'true' : undefined} onClick={() => setView(id)}>
      {name}
    </SidebarLink>
  );
  return (
    <Sidebar label="Workspace">
      <SidebarNav label="Workspace sections">
        {item('tasks', 'Tasks')}
        {item('runs', 'Runs')}
        {item('archive', 'Archive')}
      </SidebarNav>
    </Sidebar>
  );
};
```

## More stories

- Keyboard Focus: Keyboard contract: the box follows focus and returns to the current item. (variant, no snippet)
- Survives Rerender: Contract test: the box follows React-owned `aria-current`; re-renders keep one box. (variant, no snippet)

## SidebarWorkspace

Workspace button at the top of a Sidebar: avatar, name, chevron.

`import { SidebarWorkspace } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| avatar | `string` |  | One or two initials in the square avatar ("PŹ"). |
| chevron | `boolean` | `true` | The trailing chevron of a button that opens a list of workspaces. |
| children | `ReactNode` |  | The workspace's name; cut with an ellipsis when it is too long. |

## SidebarNav

The section links of a Sidebar; the script's box follows hover and focus, then returns to the current item.

`import { SidebarNav } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The accessible name of the section links (`aria-label` on the `nav`), such as "Workspace sections". |
| children | `ReactNode` |  | `SidebarLink` elements. |

## SidebarLink

One section link (or view-switch button) of a SidebarNav; the current one has `aria-current`.

`import { SidebarLink } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The section's name, optionally followed by a `Count` ("Inbox 3"). |
| href | `string` |  | The section's address. |

## SidebarUser

The signed-in person at the bottom of a Sidebar: avatar and name.

`import { SidebarUser } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| avatar | `string` |  | One or two initials in the square avatar ("ZŻ"). |
| children | `ReactNode` |  | The person's name. |

## Classes

Renders `mg-avatar`, `mg-chevron`, `mg-count`, `mg-indicator`, `mg-layer-0`, `mg-sidebar`, `mg-sidebar__link`, `mg-sidebar__list`, `mg-sidebar__name`, `mg-sidebar__nav`, `mg-sidebar__user`, `mg-sidebar__workspace`, `mg-sr`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#sidebar
