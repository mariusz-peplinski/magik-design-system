import preview from '../../../.storybook/preview';
import { TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../Table/Table.js';
import { ContentTable } from './ContentTable.js';

const meta = preview.meta({
  component: ContentTable,
  subcomponents: { TableHead, TableBody, TableRow, TableHeaderCell, TableCell },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'content-table' } },
});

/**
 * A changelog: each version is a row header in Mono, the cells are sentences that wrap. Each
 * cell's `label` is its column name, shown above it when the row stacks below 560px.
 * @summary Changelog-style reading table: mono row headers, wrapping sentences, labels for stacked rows.
 */
export const Changelog = meta.story({
  tags: ['canonical'],
  render: (args) => (
    <ContentTable {...args}>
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
    </ContentTable>
  ),
});

/**
 * On a site or document page (`.mg-reading`), cells take the reading size. A two-line cell puts a
 * title over a muted line with `sub`: a company over what it does.
 * @summary Reading-size table on a document page, with two-line cells (title over a muted line).
 */
export const Reading = meta.story({
  tags: ['canonical'],
  args: { reading: true },
  render: (args) => (
    <ContentTable {...args}>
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
    </ContentTable>
  ),
});

/**
 * Columns aligned as a Markdown table aligns them (`|:-:|`, `|--:|`): `align` on the header and on
 * each cell. Right-aligned columns get tabular figures.
 * @summary Centred and right-aligned columns (prices, counts) with `align`.
 */
export const Aligned = meta.story({
  tags: ['canonical'],
  args: { reading: true },
  render: (args) => (
    <ContentTable {...args}>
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
    </ContentTable>
  ),
});

/**
 * The changelog in a container narrower than 560px: every row stacks, each value under its
 * column name; the header row is hidden from sight but still read by screen readers.
 * @summary Rows stacked under their column labels in a narrow container.
 */
export const Stacked = meta.story({
  tags: ['!manifest'],
  decorators: [(Story) => <div style={{ maxWidth: 400 }}><Story /></div>],
  render: Changelog.input.render,
});
