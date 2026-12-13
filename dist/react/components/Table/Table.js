'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, forwardRef, useContext, useEffect, useRef, useState, } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
/**
 * Whether the parts of a table carry explicit ARIA roles (`row`, `cell`, …). `ContentTable` turns
 * it on; internal, not exported from the package.
 */
export const TableRolesContext = createContext(false);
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
export const Table = forwardRef(function Table(props, ref) {
    const { caption, columnWidths, interactive = false, fixed = false, cards = false, select = false, onRowSelect, className, children, ...rest } = props;
    const tableRef = useRef(null);
    const mergedRef = useMergedRefs(ref, tableRef);
    // magik:select bubbles; keep the latest callback without re-subscribing
    const callback = useRef(onRowSelect);
    useEffect(() => {
        callback.current = onRowSelect;
    });
    useEffect(() => {
        const table = tableRef.current;
        if (!table)
            return;
        const listener = (event) => {
            if (event.target !== table)
                return; // a nested select table
            callback.current?.({ row: event.detail.row, previous: event.detail.previous }, event);
        };
        table.addEventListener('magik:select', listener);
        return () => table.removeEventListener('magik:select', listener);
    }, []);
    return (_jsx("div", { className: "mg-table-wrap", children: _jsxs("table", { ...rest, ref: mergedRef, className: cx('mg-table', interactive && 'mg-table--interactive', fixed && 'mg-table--fixed', cards && 'mg-table--cards', className), "data-mg-select": select ? '' : undefined, children: [caption !== undefined && _jsx("caption", { className: "mg-sr", children: caption }), columnWidths && _jsx(TableColumns, { widths: columnWidths }), children] }) }));
});
/** `<colgroup>` from a list of widths. Internal. */
function TableColumns({ widths }) {
    return (_jsx("colgroup", { children: widths.map((width, i) => (_jsx("col", { style: width === undefined ? undefined : { width: typeof width === 'number' ? `${width}px` : width } }, i))) }));
}
/**
 * The head of a table (`<thead>`), holding one `TableRow` of `TableHeaderCell`s.
 *
 * @summary Table head (`thead`): one row of column headers.
 * @useWhen The column headers of a Table.
 * @see docs/components.md#table
 * @import import { TableHead } from 'magik-design-system/react';
 */
export const TableHead = forwardRef(function TableHead(props, ref) {
    const roles = useContext(TableRolesContext);
    return _jsx("thead", { ...props, ref: ref, role: roles ? 'rowgroup' : props.role });
});
/**
 * The body of a table (`<tbody>`), holding its `TableRow`s.
 *
 * @summary Table body (`tbody`): the rows.
 * @useWhen The rows of a Table.
 * @see docs/components.md#table
 * @import import { TableBody } from 'magik-design-system/react';
 */
export const TableBody = forwardRef(function TableBody(props, ref) {
    const roles = useContext(TableRolesContext);
    return _jsx("tbody", { ...props, ref: ref, role: roles ? 'rowgroup' : props.role });
});
/**
 * One row (`<tr>`). In a `select` table a click anywhere on it makes it current; give its title
 * cell a `TableRowButton`, which the arrow keys move the focus to.
 *
 * @summary Table row; `defaultCurrent` marks the row that starts as current.
 * @useWhen Each record of a Table, and the one row of column headers in a TableHead.
 * @see docs/components.md#table
 * @import import { TableRow } from 'magik-design-system/react';
 */
export const TableRow = forwardRef(function TableRow(props, ref) {
    const { defaultCurrent = false, ...rest } = props;
    const roles = useContext(TableRolesContext);
    // owned by js/magik.js after the first render: a constant, never from later props
    const [initialCurrent] = useState(defaultCurrent);
    return (_jsx("tr", { ...rest, ref: ref, role: roles ? 'row' : rest.role, "aria-current": initialCurrent ? 'true' : rest['aria-current'] }));
});
function twoLines(children, sub) {
    if (sub === undefined)
        return children;
    return (_jsxs(_Fragment, { children: [_jsx("span", { className: "mg-table__title", children: children }), _jsx("span", { className: "mg-table__sub", children: sub })] }));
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
export const TableHeaderCell = forwardRef(function TableHeaderCell(props, ref) {
    const { scope = 'col', variant, sub, className, children, ...rest } = props;
    const roles = useContext(TableRolesContext);
    return (_jsx("th", { ...rest, ref: ref, scope: scope, role: roles ? (scope === 'row' ? 'rowheader' : 'columnheader') : rest.role, className: cx(variant && `mg-table__${variant}`, className) || undefined, children: twoLines(children, sub) }));
});
/**
 * A data cell (`<td>`).
 *
 * @summary Data cell: `variant` for IDs, meta, mono and figures; `card` for its place in card rows; `label` for stacked rows.
 * @useWhen Each value of a Table row.
 * @see docs/components.md#table
 * @see docs/components.md#content-table
 * @import import { TableCell } from 'magik-design-system/react';
 */
export const TableCell = forwardRef(function TableCell(props, ref) {
    const { variant, card, label, sub, className, children, ...rest } = props;
    const roles = useContext(TableRolesContext);
    return (_jsx("td", { ...rest, ref: ref, role: roles ? 'cell' : rest.role, "data-label": label, className: cx(variant && `mg-table__${variant}`, card && `mg-table__cell--${card}`, className) || undefined, children: twoLines(children, sub) }));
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
export const TableRowButton = forwardRef(function TableRowButton(props, ref) {
    const { className, type = 'button', ...rest } = props;
    return _jsx("button", { ...rest, ref: ref, type: type, className: cx('mg-table__rowbtn', className) });
});
/**
 * A measured figure inside a cell, in Mono (`span.mg-table__mono`): the percentage next to a bar.
 *
 * @summary Mono figure inside a table cell, such as a percentage.
 * @useWhen A measured figure next to other content in a cell, such as the percentage beside a bar.
 * @see docs/components.md#table
 * @import import { TableMono } from 'magik-design-system/react';
 */
export const TableMono = forwardRef(function TableMono(props, ref) {
    const { className, ...rest } = props;
    return _jsx("span", { ...rest, ref: ref, className: cx('mg-table__mono', className) });
});
