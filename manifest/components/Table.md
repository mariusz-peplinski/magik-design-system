<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Table/Table.tsx or its stories. -->
# Table

Data table (44px rows); `interactive` + `select` give a current row that js/magik.js moves with click and ↑ ↓ j k.

`import { Table } from 'magik-design-system/react';` · group: Data · Storybook id: `components-table`

A data table with 44px rows, a 38px head and lines only between rows, in its scrolling wrapper (`div.mg-table-wrap`, which is also the container the narrow layouts measure).

## Use when

- Scanning many records of the same kind and opening one: runs, tasks, invoices.

## Avoid when

- Text people read, where cells wrap and rows grow: that is a `ContentTable`.

## Alternatives

- **ContentTable**: a table for reading, where text wraps and rows grow.
- **KeyValueList**: the facts of one record.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`) for `select`: it moves the current row and supplies the keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| caption | `ReactNode` |  | What the rows are and what choosing one does ("Runs in Pracownia Źdźbło. |
| columnWidths | `readonly TableColumnWidth[]` |  | Widths of the columns, in order, as a `<colgroup>`. |
| interactive | `boolean` | `false` | Rows react to the pointer: hover, and the `^` in the first cell that stands in accent on the current row (`mg-table--interactive`). |
| fixed | `boolean` | `false` | Fixed layout (`mg-table--fixed`): columns keep the widths of `columnWidths` whatever the content, and long text is cut with an ellipsis. |
| cards | `boolean` | `false` | Turn rows into cards when the table's wrapper is narrower than 640px (`mg-table--cards`). |
| select | `boolean` | `false` | Let js/magik.js move the current row (`data-mg-select`): a click on a row, or ↑ ↓ j k from a row, makes it current and fires `magik:select` (see `onRowSelect`). |
| onRowSelect | `(detail: TableRowSelectDetail, event: CustomEvent<TableRowSelectDetail>) => void` |  | Called when js/magik.js makes another row current (the `magik:select` event of this table). |
| children | `ReactNode` |  | `TableHead` and `TableBody`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Interactive

Runs to scan and open: current row moved by click and ↑ ↓ j k; cards when narrow.

```tsx
const Interactive = () => <Table
  caption="Runs in Pracownia Źdźbło. Choose a row to see its details."
  interactive
  fixed
  cards
  select
  columnWidths={[96, undefined, 150, 112]}
>
  <TableHead>
    <TableRow>
      <TableHeaderCell>ID</TableHeaderCell>
      <TableHeaderCell>Task</TableHeaderCell>
      <TableHeaderCell>Executor</TableHeaderCell>
      <TableHeaderCell>When</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow defaultCurrent data-id="GŻ-412">
      <TableCell variant="id">GŻ-412</TableCell>
      <TableCell card="title"><TableRowButton>Migrate database to Postgres 17</TableRowButton></TableCell>
      <TableCell card="meta">agent · sójka-2</TableCell>
      <TableCell variant="meta" card="meta">12 min ago</TableCell>
    </TableRow>
    <TableRow data-id="GŻ-411">
      <TableCell variant="id">GŻ-411</TableCell>
      <TableCell card="title"><TableRowButton>Review PR: “diacritics in search”</TableRowButton></TableCell>
      <TableCell card="meta">Zofia Żak</TableCell>
      <TableCell variant="meta" card="meta">1 h ago</TableCell>
    </TableRow>
    <TableRow data-id="GŻ-409">
      <TableCell variant="id">GŻ-409</TableCell>
      <TableCell card="title"><TableRowButton>Night invoice export</TableRowButton></TableCell>
      <TableCell card="meta">agent · puchacz</TableCell>
      <TableCell variant="meta" card="meta">today, 03:12</TableCell>
    </TableRow>
  </TableBody>
</Table>;
```

### Figures

Read-only table of figures: right-aligned numbers, no selection.

```tsx
const Figures = () => <Table caption="Invoices exported per month">
  <TableHead>
    <TableRow>
      <TableHeaderCell>Month</TableHeaderCell>
      <TableHeaderCell variant="num">Invoices</TableHeaderCell>
      <TableHeaderCell variant="num">Failed</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell>October</TableCell>
      <TableCell variant="num">1 204</TableCell>
      <TableCell variant="num">3</TableCell>
    </TableRow>
    <TableRow>
      <TableCell>November</TableCell>
      <TableCell variant="num">1 377</TableCell>
      <TableCell variant="num">0</TableCell>
    </TableRow>
  </TableBody>
</Table>;
```

### Follow Selection

Follow the current row with `onRowSelect` (master–detail) without owning `aria-current`.

```tsx
const FollowSelection = () => {
  const [current, setCurrent] = useState('GŻ-412');
  return (
    <>
      <Table
        caption="Runs. Choose a row to see its details."
        interactive
        select
        onRowSelect={({ row }) => setCurrent(row.dataset.id ?? '')}
      >
        <TableHead>
          <TableRow>
            <TableHeaderCell>ID</TableHeaderCell>
            <TableHeaderCell>Task</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow defaultCurrent data-id="GŻ-412">
            <TableCell variant="id">GŻ-412</TableCell>
            <TableCell card="title"><TableRowButton>Migrate database to Postgres 17</TableRowButton></TableCell>
          </TableRow>
          <TableRow data-id="GŻ-409">
            <TableCell variant="id">GŻ-409</TableCell>
            <TableCell card="title"><TableRowButton>Night invoice export</TableRowButton></TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <p>Details of {current}</p>
    </>
  );
};
```

## More stories

- Runs With Status: The documented run list with status labels, bars and percentages. (variant, no snippet)
- Cards: Rows as cards in a container narrower than 640px. (variant, no snippet)
- Keyboard Navigation: Keyboard contract: ↓ j / ↑ k move the current row, a click selects, onRowSelect reports. (variant, no snippet)
- Survives Rerender: Contract test: parent re-renders keep the row the script made current. (variant, no snippet)
- Controlled Follows Script: Contract test: aria-current from state that follows onRowSelect does not fight the script. (variant, no snippet)

## TableHead

Table head (`thead`): one row of column headers.

`import { TableHead } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## TableBody

Table body (`tbody`): the rows.

`import { TableBody } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## TableRow

Table row; `defaultCurrent` marks the row that starts as current.

`import { TableRow } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| defaultCurrent | `boolean` | `false` | The row starts as the current one (`aria-current="true"`, on the raised plane). |

## TableHeaderCell

Header cell: column header (`scope="col"`) or row header (`scope="row"`).

`import { TableHeaderCell } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| scope | `'col'\|'row'` | `'col'` | `col` for a column header in the head; `row` for the header of a row, its first cell (in content tables, in ink). |
| variant | `'mono'\|'num'` |  | `mono` for dates and IDs (`mg-table__mono`), `num` for right-aligned figures (`mg-table__num`). |
| sub | `ReactNode` |  | A second, muted line under the text (`mg-table__sub`); the text becomes the title line. |

## TableCell

Data cell: `variant` for IDs, meta, mono and figures; `card` for its place in card rows; `label` for stacked rows.

`import { TableCell } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| variant | `'id'\|'meta'\|'mono'\|'num'` |  | How the value is set: `id` (`mg-table__id`), `meta` (`mg-table__meta`), `mono` (`mg-table__mono`), `num` (`mg-table__num`). |
| card | `'title'\|'meta'\|'end'` |  | Where the cell goes when rows turn into cards (`cards` on the table): `title` first and full width, `meta` small and muted, `end` pushed to the right (a status). |
| label | `string` |  | The column name shown above the value when a content table stacks its rows below 560px (`data-label`). |
| sub | `ReactNode` |  | A second, muted line under the value (`mg-table__sub`); the value becomes the title line. |

## TableRowButton

Row's main action button in its title cell; focused by ↑ ↓ j k in a select table.

`import { TableRowButton } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## TableMono

Mono figure inside a table cell, such as a percentage.

`import { TableMono } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## Classes

Renders `mg-bar`, `mg-bar__empty`, `mg-bar__fill`, `mg-spinner`, `mg-sr`, `mg-status`, `mg-status--done`, `mg-status--error`, `mg-status--review`, `mg-status--run`, `mg-status__glyph`, `mg-table`, `mg-table--cards`, `mg-table--fixed`, `mg-table--interactive`, `mg-table-wrap`, `mg-table__cell--end`, `mg-table__cell--meta`, `mg-table__cell--title`, `mg-table__id`, `mg-table__meta`, `mg-table__mono`, `mg-table__rowbtn`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#table
- docs/components.md#content-table
- docs/install.md
