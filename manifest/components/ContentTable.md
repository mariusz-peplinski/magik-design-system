<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/ContentTable/ContentTable.tsx or its stories. -->
# ContentTable

Reading table (changelog, plans, references): text wraps, rows stack under column labels below 560px.

`import { ContentTable } from 'magik-design-system/react';` · group: Data · Storybook id: `components-contenttable`

A table for reading, not for scanning rows (`mg-table--wrap`): text wraps, rows grow and cells sit at the top.

## Use when

- Text people read: a changelog, a price list, references, a comparison in a document.

## Avoid when

- Many rows to scan, select and open: a reading table is not for scanning rows (use `Table`).

## Alternatives

- **Table**: many records to scan, select and open.
- **KeyValueList**: the facts of one thing.

## Rules

- SHOULD: Give every `TableCell` a `label` with its column name: a stacked row shows it above the value.
- SHOULD: Keep `roles` on: some browsers drop table semantics from rows shown as blocks.
- SHOULD: Use `reading` in reading mode (`mg-reading` on the root, or inside `Reading`): sites and documents.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| caption | `ReactNode` |  | What the table lists, for screen readers only (a `<caption>` with `mg-sr`). |
| reading | `boolean` | `false` | Set the cells in the reading size, 16/27 (`mg-table--reading`), for pages in reading mode (`mg-reading` on the root, or inside `Reading`: sites and documents). |
| roles | `boolean` | `true` | Give every part its ARIA role (`table`, `rowgroup`, `row`, `columnheader`, `rowheader`, `cell`), so the table keeps its semantics when narrow rows are shown as blocks: some browsers drop them otherwise. |
| children | `ReactNode` |  | `TableHead` and `TableBody`, built from the Table parts. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Changelog

Changelog-style reading table: mono row headers, wrapping sentences, labels for stacked rows.

```tsx
const Changelog = () => <ContentTable>
  <TableHead>
    <TableRow>
      <TableHeaderCell>Version</TableHeaderCell>
      <TableHeaderCell>What changed</TableHeaderCell>
      <TableHeaderCell>Who should care</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableHeaderCell scope="row" variant="mono">0.9 · 6.12.2026</TableHeaderCell>
      <TableCell label="What changed">Search folds diacritics, so “zolw” finds “Żółw”. Old saved searches keep working; the index is rebuilt on first start.</TableCell>
      <TableCell label="Who should care">Anyone with Polish, Czech or German data.</TableCell>
    </TableRow>
    <TableRow>
      <TableHeaderCell scope="row" variant="mono">0.8 · 21.11.2026</TableHeaderCell>
      <TableCell label="What changed">The log keeps 18 months instead of 12.</TableCell>
      <TableCell label="Who should care">Admins planning disk space.</TableCell>
    </TableRow>
  </TableBody>
</ContentTable>;
```

### Reading

Reading-size table on a document page, with two-line cells (title over a muted line).

```tsx
const Reading = () => <ContentTable reading>
  <TableHead>
    <TableRow>
      <TableHeaderCell>Years</TableHeaderCell>
      <TableHeaderCell>Client</TableHeaderCell>
      <TableHeaderCell>Work</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableHeaderCell scope="row" variant="mono">2024–2026</TableHeaderCell>
      <TableCell label="Client" sub="Poland. Invoicing for small firms">Pracownia Źdźbło</TableCell>
      <TableCell label="Work">Moved twelve years of invoices to Postgres 17 without a night of downtime.</TableCell>
    </TableRow>
    <TableRow>
      <TableHeaderCell scope="row" variant="mono">2021–2024</TableHeaderCell>
      <TableCell label="Client" sub="Remote. Logs for agent runs">Gżegżółka</TableCell>
      <TableCell label="Work">Search that folds diacritics, and the run log people still read half a year later.</TableCell>
    </TableRow>
  </TableBody>
</ContentTable>;
```

### Aligned

Centred and right-aligned columns (prices, counts) with `align`.

```tsx
const Aligned = () => <ContentTable reading>
  <TableHead>
    <TableRow>
      <TableHeaderCell>Plan</TableHeaderCell>
      <TableHeaderCell align="center">Seats</TableHeaderCell>
      <TableHeaderCell align="right">Price a month</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableHeaderCell scope="row">Solo</TableHeaderCell>
      <TableCell label="Seats" align="center">1</TableCell>
      <TableCell label="Price a month" align="right">29 zł</TableCell>
    </TableRow>
    <TableRow>
      <TableHeaderCell scope="row">Studio</TableHeaderCell>
      <TableCell label="Seats" align="center">5</TableCell>
      <TableCell label="Price a month" align="right">119 zł</TableCell>
    </TableRow>
    <TableRow>
      <TableHeaderCell scope="row">Redakcja</TableHeaderCell>
      <TableCell label="Seats" align="center">20</TableCell>
      <TableCell label="Price a month" align="right">1 240 zł</TableCell>
    </TableRow>
  </TableBody>
</ContentTable>;
```

## More stories

- Stacked: Rows stacked under their column labels in a narrow container. (variant, no snippet)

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

## Classes

Renders `mg-table`, `mg-table--reading`, `mg-table--wrap`, `mg-table-wrap`, `mg-table__mono`, `mg-table__sub`, `mg-table__title`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#content-table
