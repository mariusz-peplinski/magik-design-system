'use client';
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';

/**
 * Whether the parts of a table carry explicit ARIA roles (`row`, `cell`, …). `ContentTable` turns
 * it on; internal, not exported from the package.
 */
export const TableRolesContext = createContext(false);

/** What `onRowSelect` gets: the row js/magik.js made current, and the one that was before. */
export interface TableRowSelectDetail {
  /** The row that is now current (`aria-current="true"`). */
  row: HTMLTableRowElement;
  /** The row that was current before, or `null`. */
  previous: HTMLTableRowElement | null;
}

/** A column width for `columnWidths`: a number is in pixels; `undefined` leaves the column free. */
export type TableColumnWidth = number | string | undefined;

export interface TableProps extends ComponentPropsWithoutRef<'table'> {
  /**
   * What the rows are and what choosing one does ("Runs in Pracownia Źdźbło. Choose a row to see
   * its details."). Rendered as a `<caption>` for screen readers only (`mg-sr`).
   */
  caption?: ReactNode;
  /**
   * Widths of the columns, in order, as a `<colgroup>`. A number is in pixels; `undefined` leaves a
   * column to take the rest (the title column). Use with `fixed`.
   */
  columnWidths?: readonly TableColumnWidth[];
  /**
   * Rows react to the pointer: hover, and the `^` in the first cell that stands in accent on the
   * current row (`mg-table--interactive`).
   * @default false
   */
  interactive?: boolean;
  /**
   * Fixed layout (`mg-table--fixed`): columns keep the widths of `columnWidths` whatever the
   * content, and long text is cut with an ellipsis.
   * @default false
   */
  fixed?: boolean;
  /**
   * Turn rows into cards when the table's wrapper is narrower than 640px (`mg-table--cards`). Mark
   * the cells with `card` so they find their place in the card.
   * @default false
   */
  cards?: boolean;
  /**
   * Let js/magik.js move the current row (`data-mg-select`): a click on a row, or ↑ ↓ j k from a
   * row, makes it current and fires `magik:select` (see `onRowSelect`). Use with `interactive`.
   * @default false
   */
  select?: boolean;
  /**
   * Called when js/magik.js makes another row current (the `magik:select` event of this table).
   * Read only: the script owns `aria-current` on the rows, so there is no `current` prop. Find your
   * record from the row, for example from a `data-*` attribute you put on `TableRow`.
   */
  onRowSelect?: (detail: TableRowSelectDetail, event: CustomEvent<TableRowSelectDetail>) => void;
  /** `TableHead` and `TableBody`. */
  children?: ReactNode;
}

/**
 * A data table with 44px rows, a 38px head and lines only between rows, in its scrolling wrapper
 * (`div.mg-table-wrap`, which is also the container the narrow layouts measure). Props and `ref`
 * go to the `<table>`.
 *
 * With `interactive` rows take hover and the `^` mark; the current row (`aria-current="true"`)
 * sits on the raised plane. With `select`, js/magik.js handles a click on a row and ↑ ↓ j k, moves
 * `aria-current` and focuses the row's `TableRowButton`; `onRowSelect` reports it. The current row
 * belongs to the script: set the first one with `defaultCurrent` on a `TableRow`, then follow it.
 * (An `aria-current` written from state that follows every `onRowSelect` agrees with the script
 * too; state that misses a move leaves the DOM and your state disagreeing.) With `cards`, rows turn
 * into cards below 640px.
 *
 * @summary Data table (44px rows); `interactive` + `select` give a current row that js/magik.js moves with click and ↑ ↓ j k.
 * @useWhen Scanning many records of the same kind and opening one: runs, tasks, invoices.
 * @avoidWhen Text people read, where cells wrap and rows grow: that is a `ContentTable`.
 * @alternative ContentTable: a table for reading, where text wraps and rows grow.
 * @alternative KeyValueList: the facts of one record.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`) for `select`: it moves the current row and supplies the keys.
 * @see docs/components.md#table
 * @see docs/components.md#content-table
 * @see docs/install.md
 * @import import { Table } from 'magik-design-system/react';
 */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(props, ref) {
  const {
    caption,
    columnWidths,
    interactive = false,
    fixed = false,
    cards = false,
    select = false,
    onRowSelect,
    className,
    children,
    ...rest
  } = props;
  const tableRef = useRef<HTMLTableElement>(null);
  const mergedRef = useMergedRefs(ref, tableRef);

  // magik:select bubbles; keep the latest callback without re-subscribing
  const callback = useRef(onRowSelect);
  useEffect(() => {
    callback.current = onRowSelect;
  });
  useEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    const listener = (event: CustomEvent<TableRowSelectDetail>) => {
      if (event.target !== table) return; // a nested select table
      callback.current?.({ row: event.detail.row, previous: event.detail.previous }, event);
    };
    table.addEventListener('magik:select', listener);
    return () => table.removeEventListener('magik:select', listener);
  }, []);

  return (
    <div className="mg-table-wrap">
      <table
        {...rest}
        ref={mergedRef}
        className={cx(
          'mg-table',
          interactive && 'mg-table--interactive',
          fixed && 'mg-table--fixed',
          cards && 'mg-table--cards',
          className,
        )}
        data-mg-select={select ? '' : undefined}
      >
        {caption !== undefined && <caption className="mg-sr">{caption}</caption>}
        {columnWidths && <TableColumns widths={columnWidths} />}
        {children}
      </table>
    </div>
  );
});

/** `<colgroup>` from a list of widths. Internal. */
function TableColumns({ widths }: { widths: readonly TableColumnWidth[] }) {
  return (
    <colgroup>
      {widths.map((width, i) => (
        <col key={i} style={width === undefined ? undefined : { width: typeof width === 'number' ? `${width}px` : width }} />
      ))}
    </colgroup>
  );
}

/**
 * The head of a table (`<thead>`), holding one `TableRow` of `TableHeaderCell`s.
 *
 * @summary Table head (`thead`): one row of column headers.
 * @useWhen The column headers of a Table.
 * @see docs/components.md#table
 * @import import { TableHead } from 'magik-design-system/react';
 */
export const TableHead = forwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'thead'>>(function TableHead(props, ref) {
  const roles = useContext(TableRolesContext);
  return <thead {...props} ref={ref} role={roles ? 'rowgroup' : props.role} />;
});

/**
 * The body of a table (`<tbody>`), holding its `TableRow`s.
 *
 * @summary Table body (`tbody`): the rows.
 * @useWhen The rows of a Table.
 * @see docs/components.md#table
 * @import import { TableBody } from 'magik-design-system/react';
 */
export const TableBody = forwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'tbody'>>(function TableBody(props, ref) {
  const roles = useContext(TableRolesContext);
  return <tbody {...props} ref={ref} role={roles ? 'rowgroup' : props.role} />;
});

export interface TableRowProps extends ComponentPropsWithoutRef<'tr'> {
  /**
   * The row starts as the current one (`aria-current="true"`, on the raised plane). Read once,
   * when the row mounts: in a `select` table js/magik.js moves the current row after that, and a
   * later change of this prop is ignored.
   * @default false
   */
  defaultCurrent?: boolean;
}

/**
 * One row (`<tr>`). In a `select` table a click anywhere on it makes it current; give its title
 * cell a `TableRowButton`, which the arrow keys move the focus to.
 *
 * @summary Table row; `defaultCurrent` marks the row that starts as current.
 * @useWhen Each record of a Table, and the one row of column headers in a TableHead.
 * @see docs/components.md#table
 * @import import { TableRow } from 'magik-design-system/react';
 */
export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(props, ref) {
  const { defaultCurrent = false, ...rest } = props;
  const roles = useContext(TableRolesContext);
  // owned by js/magik.js after the first render: a constant, never from later props
  const [initialCurrent] = useState(defaultCurrent);
  return (
    <tr
      {...rest}
      ref={ref}
      role={roles ? 'row' : rest.role}
      aria-current={initialCurrent ? 'true' : rest['aria-current']}
    />
  );
});

/** Type of a cell: `id` (small mono, muted), `meta` (small, muted), `mono` (dates, IDs), `num` (right-aligned figures). */
export type TableCellVariant = 'id' | 'meta' | 'mono' | 'num';
/** Place of a cell when rows turn into cards: `title` (first, full width), `meta` (small, muted), `end` (pushed right). */
export type TableCellCard = 'title' | 'meta' | 'end';

function twoLines(children: ReactNode, sub: ReactNode) {
  if (sub === undefined) return children;
  return (
    <>
      <span className="mg-table__title">{children}</span>
      <span className="mg-table__sub">{sub}</span>
    </>
  );
}

export interface TableHeaderCellProps extends Omit<ComponentPropsWithoutRef<'th'>, 'scope'> {
  /**
   * `col` for a column header in the head; `row` for the header of a row, its first cell (in
   * content tables, in ink).
   * @default 'col'
   */
  scope?: 'col' | 'row';
  /** `mono` for dates and IDs (`mg-table__mono`), `num` for right-aligned figures (`mg-table__num`). */
  variant?: 'mono' | 'num';
  /** A second, muted line under the text (`mg-table__sub`); the text becomes the title line. */
  sub?: ReactNode;
}

/**
 * A header cell (`<th>`) with its `scope`: a column header, or a row header.
 *
 * @summary Header cell: column header (`scope="col"`) or row header (`scope="row"`).
 * @useWhen A column header in a TableHead, or the header of a row (`scope="row"`).
 * @see docs/components.md#table
 * @see docs/components.md#content-table
 * @import import { TableHeaderCell } from 'magik-design-system/react';
 */
export const TableHeaderCell = forwardRef<HTMLTableCellElement, TableHeaderCellProps>(function TableHeaderCell(props, ref) {
  const { scope = 'col', variant, sub, className, children, ...rest } = props;
  const roles = useContext(TableRolesContext);
  return (
    <th
      {...rest}
      ref={ref}
      scope={scope}
      role={roles ? (scope === 'row' ? 'rowheader' : 'columnheader') : rest.role}
      className={cx(variant && `mg-table__${variant}`, className) || undefined}
    >
      {twoLines(children, sub)}
    </th>
  );
});

export interface TableCellProps extends ComponentPropsWithoutRef<'td'> {
  /** How the value is set: `id` (`mg-table__id`), `meta` (`mg-table__meta`), `mono` (`mg-table__mono`), `num` (`mg-table__num`). */
  variant?: TableCellVariant;
  /**
   * Where the cell goes when rows turn into cards (`cards` on the table): `title` first and full
   * width, `meta` small and muted, `end` pushed to the right (a status).
   */
  card?: TableCellCard;
  /**
   * The column name shown above the value when a content table stacks its rows below 560px
   * (`data-label`). Repeat the column header's text.
   */
  label?: string;
  /** A second, muted line under the value (`mg-table__sub`); the value becomes the title line. */
  sub?: ReactNode;
}

/**
 * A data cell (`<td>`).
 *
 * @summary Data cell: `variant` for IDs, meta, mono and figures; `card` for its place in card rows; `label` for stacked rows.
 * @useWhen Each value of a Table row.
 * @see docs/components.md#table
 * @see docs/components.md#content-table
 * @import import { TableCell } from 'magik-design-system/react';
 */
export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(props, ref) {
  const { variant, card, label, sub, className, children, ...rest } = props;
  const roles = useContext(TableRolesContext);
  return (
    <td
      {...rest}
      ref={ref}
      role={roles ? 'cell' : rest.role}
      data-label={label}
      className={cx(variant && `mg-table__${variant}`, card && `mg-table__cell--${card}`, className) || undefined}
    >
      {twoLines(children, sub)}
    </td>
  );
});

/**
 * The main action of a row, filling its title cell (`button.mg-table__rowbtn`): it opens the
 * record. In a `select` table the arrow keys move the focus to it, and the row shows the focus ring.
 *
 * @summary Row's main action button in its title cell; focused by ↑ ↓ j k in a select table.
 * @useWhen A row opens its record: the button in its title cell, which the arrow keys move to.
 * @see docs/components.md#table
 * @import import { TableRowButton } from 'magik-design-system/react';
 */
export const TableRowButton = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<'button'>>(function TableRowButton(props, ref) {
  const { className, type = 'button', ...rest } = props;
  return <button {...rest} ref={ref} type={type} className={cx('mg-table__rowbtn', className)} />;
});

/**
 * A measured figure inside a cell, in Mono (`span.mg-table__mono`): the percentage next to a bar.
 *
 * @summary Mono figure inside a table cell, such as a percentage.
 * @useWhen A measured figure next to other content in a cell, such as the percentage beside a bar.
 * @see docs/components.md#table
 * @import import { TableMono } from 'magik-design-system/react';
 */
export const TableMono = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<'span'>>(function TableMono(props, ref) {
  const { className, ...rest } = props;
  return <span {...rest} ref={ref} className={cx('mg-table__mono', className)} />;
});
