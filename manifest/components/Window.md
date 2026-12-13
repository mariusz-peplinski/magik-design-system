<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Window/Window.tsx or its stories. -->
# Window

App shell: frame with sidebar, inset list panel (top row, list, foot), inset raised Detail; responds to its own width.

`import { Window } from 'magik-design-system/react';` · group: Patterns · Storybook id: `components-window`

The layered app window (`mg-window`): a frame with the sidebar, an inset panel with the list and an inset raised detail panel, set apart by tone and 1px lines.

## Use when

- An app screen shows a list of items and the selected item's detail, with navigation on the side.

## Alternatives

- **Layer**: the three planes for a layout of your own.
- **Drawer**: the sidebar of a narrow layout, off canvas.

## Rules

- MUST: Keep one primary button in the window, in `top`: primary is one per view.
- MUST NOT: Add shadows between the planes: depth is tone and a 1px line.
- SHOULD: Copy the structure of `demo/app.html` for a full screen.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| sidebar | `ReactNode` |  | The rail on the frame: the app's `Sidebar`, `--mg-rail` wide (216px by default). |
| top | `ReactNode` |  | The top row of the list panel (`mg-window__top`): breadcrumbs, a search trigger, the view's one primary button. |
| bar | `ReactNode` |  | A row above the list (`mg-window__bar`): view tabs, a filter select. |
| foot | `ReactNode` |  | The row under the list (`mg-window__foot`), in the small mute tone: a count, the keys that move through the list. |
| detail | `ReactNode` |  | The raised detail panel beside the list: a `Detail`. |
| children | `ReactNode` |  | The list (`mg-window__list`): usually a table of runs, tasks or files. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Runs

App screen: sidebar on the frame, list panel with top row and foot, raised detail of the selected run.

```tsx
const Runs = () => (
  <Window
    sidebar={<Sidebar label="Workspace">
      <SidebarWorkspace avatar="PŹ" chevron={false}>
        Pracownia Źdźbło
      </SidebarWorkspace>
      <SidebarNav label="Workspace sections">
        <SidebarLink href="#window">Tasks</SidebarLink>
        <SidebarLink href="#window" aria-current="page">
          Runs
        </SidebarLink>
        <SidebarLink href="#window">Agents</SidebarLink>
      </SidebarNav>
      <SidebarUser avatar="ZŻ">Zofia Żak</SidebarUser>
    </Sidebar>}
    top={<>
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#window">Pracownia Źdźbło</BreadcrumbItem>
        <BreadcrumbItem>Runs</BreadcrumbItem>
      </Breadcrumbs>
      <Button variant="primary" size="sm" glyph="+">
        New task
      </Button>
    </>}
    foot={<>
      <span>2 runs</span>
      <Keys aria-hidden="true">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd> select
      </Keys>
    </>}
    detail={<Detail
      aria-label="Run details"
      itemId="GŻ-412"
      title="Migrate database to Postgres 17"
      titleAs="h4"
      badges={
        <>
          <Status tone="run" size="lg">
            Running
          </Status>
          <Tag color="cyan">database</Tag>
        </>
      }
      actions={
        <>
          <Button size="sm">Pause</Button>
          <Button variant="danger" size="sm">
            Abort run
          </Button>
        </>
      }
      style={{ minHeight: 360 }}
    >
      <DetailGroup>
        <SectionRule sub level={5}>
          Parameters
        </SectionRule>
        <KeyValueList>
          <KeyValueItem label="Executor">agent · sójka-2</KeyValueItem>
          <KeyValueItem label="Progress" mono>
            64%
          </KeyValueItem>
        </KeyValueList>
      </DetailGroup>
    </Detail>}
  >
    <Table caption="Runs" interactive cards select>
      <TableHead>
        <TableRow>
          <TableHeaderCell>ID</TableHeaderCell>
          <TableHeaderCell>Task</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow defaultCurrent>
          <TableCell variant="id">GŻ-412</TableCell>
          <TableCell card="title">
            <TableRowButton>Migrate database to Postgres 17</TableRowButton>
          </TableCell>
          <TableCell card="end">
            <Status tone="run">Running</Status>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell variant="id">GŻ-409</TableCell>
          <TableCell card="title">
            <TableRowButton>Night invoice export</TableRowButton>
          </TableCell>
          <TableCell card="end">
            <Status tone="error">Error</Status>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </Window>
);
```

### Detail Panel

A Detail panel on its own: ID, title, badges, a group, a row, a note, actions.

```tsx
const DetailPanel = () => (
  <div style={{ maxWidth: 360 }}>
    <Detail
      itemId="GŻ-409"
      title="Night invoice export"
      tools={<Button variant="ghost" size="sm" iconOnly glyph="#" aria-label="Copy link" />}
      actions={<Button size="sm">Retry</Button>}
    >
      <DetailGroup>
        <DetailRow>Last run 02:00 · 4 min 12 s</DetailRow>
      </DetailGroup>
      <DetailNote>The run log is kept for 30 days.</DetailNote>
    </Detail>
  </div>
);
```

## More stories

- List Only: List-only window: no detail panel. (variant, no snippet)

## Detail

Raised detail panel of the selected item: ID, title, badges, field groups, actions at the foot.

`import { Detail } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| title (required) | `ReactNode` |  | The item's title (`mg-detail__title`); the panel's accessible name unless `aria-label` is given. |
| titleAs | `'h2'\|'h3'\|'h4'` | `'h2'` | The heading level of the title, from the page's outline. |
| itemId | `ReactNode` |  | The item's ID in Mono at the top (`mg-detail__id`): `"GŻ-412"`. |
| tools | `ReactNode` |  | Small icon buttons at the top right (`mg-detail__tools`): copy link, close. |
| badges | `ReactNode` |  | Status labels and tags under the title (`mg-detail__badges`). |
| actions | `ReactNode` |  | The item's actions at the foot of the panel (`mg-detail__actions`): small buttons, a danger one last. |
| children | `ReactNode` |  | `DetailGroup`s, `DetailRow`s and a `DetailNote`, between the badges and the actions. |

## DetailGroup

Group of fields in a Detail, under a sub-rule heading.

`import { DetailGroup } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## DetailRow

Small mute row in a Detail, with a sparkline or value at its end.

`import { DetailRow } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## DetailNote

Small mute note in a Detail.

`import { DetailNote } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## Classes

Renders `mg-avatar`, `mg-btn`, `mg-btn--danger`, `mg-btn--primary`, `mg-btn--secondary`, `mg-btn--sm`, `mg-btn__glyph`, `mg-crumbs`, `mg-detail`, `mg-detail__actions`, `mg-detail__badges`, `mg-detail__group`, `mg-detail__head`, `mg-detail__id`, `mg-detail__inner`, `mg-detail__title`, `mg-indicator`, `mg-kbd`, `mg-keys`, `mg-kv`, `mg-mono`, `mg-rule`, `mg-rule--sub`, `mg-sidebar`, `mg-sidebar__link`, `mg-sidebar__list`, `mg-sidebar__name`, `mg-sidebar__nav`, `mg-sidebar__user`, `mg-sidebar__workspace`, `mg-spinner`, `mg-sr`, `mg-status`, `mg-status--error`, `mg-status--lg`, `mg-status--run`, `mg-status__glyph`, `mg-table`, `mg-table--cards`, `mg-table--interactive`, `mg-table-wrap`, `mg-table__cell--end`, `mg-table__cell--title`, `mg-table__id`, `mg-table__rowbtn`, `mg-tag`, `mg-tag--cyan`, `mg-window`, `mg-window__body`, `mg-window__foot`, `mg-window__list`, `mg-window__main`, `mg-window__top`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#layered-window
- docs/guidelines.md#depth
