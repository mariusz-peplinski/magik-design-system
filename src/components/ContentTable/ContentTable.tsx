'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { TableRolesContext } from '../Table/Table.js';

export interface ContentTableProps extends ComponentPropsWithoutRef<'table'> {
  /** What the table lists, for screen readers only (a `<caption>` with `mg-sr`). */
  caption?: ReactNode;
  /**
   * Set the cells in the reading size, 16/27 (`mg-table--reading`), for pages in reading mode
   * (`mg-reading` on the root, or inside `Reading`: sites and documents). Headers and labels stay
   * small.
   * @default false
   */
  reading?: boolean;
  /**
   * Give every part its ARIA role (`table`, `rowgroup`, `row`, `columnheader`, `rowheader`,
   * `cell`), so the table keeps its semantics when narrow rows are shown as blocks: some browsers
   * drop them otherwise. The parts are `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell` and
   * `TableCell`, which read it from here.
   * @default true
   */
  roles?: boolean;
  /** `TableHead` and `TableBody`, built from the Table parts. */
  children?: ReactNode;
}

/**
 * A table for reading, not for scanning rows (`mg-table--wrap`): text wraps, rows grow and cells sit
 * at the top. Row headers (`TableHeaderCell scope="row"`) are in ink; add `variant="mono"` for
 * dates and IDs. Inside a wrapper narrower than 560px every row stacks, each cell under its column
 * name from its `label`; the header row is then hidden from sight only, so screen readers still
 * get it. Column alignment (`align="right"`, `align="center"`) is kept, right-aligned columns get
 * tabular figures; in a stacked row an `align` attribute gives way and an inline `text-align`
 * keeps its side. A two-line cell puts a title over a muted line (`sub` on the cell).
 *
 * Built from the same parts as `Table`: `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell`,
 * `TableCell`. Props and `ref` go to the `<table>`.
 *
 * @summary Reading table (changelog, plans, references): text wraps, rows stack under column labels below 560px.
 * @useWhen Text people read: a changelog, a price list, references, a comparison in a document.
 * @avoidWhen Many rows to scan, select and open: a reading table is not for scanning rows (use `Table`).
 * @alternative Table: many records to scan, select and open.
 * @alternative KeyValueList: the facts of one thing.
 * @should Give every `TableCell` a `label` with its column name: a stacked row shows it above the value.
 * @should Keep `roles` on: some browsers drop table semantics from rows shown as blocks.
 * @should Use `reading` in reading mode (`mg-reading` on the root, or inside `Reading`): sites and documents.
 * @see docs/components.md#content-table
 * @import import { ContentTable } from 'magik-design-system/react';
 */
export const ContentTable = forwardRef<HTMLTableElement, ContentTableProps>(function ContentTable(props, ref) {
  const { caption, reading = false, roles = true, className, children, ...rest } = props;
  return (
    <div className="mg-table-wrap">
      <table
        {...rest}
        ref={ref}
        role={roles ? 'table' : rest.role}
        className={cx('mg-table', 'mg-table--wrap', reading && 'mg-table--reading', className)}
      >
        {caption !== undefined && <caption className="mg-sr">{caption}</caption>}
        <TableRolesContext.Provider value={roles}>{children}</TableRolesContext.Provider>
      </table>
    </div>
  );
});
