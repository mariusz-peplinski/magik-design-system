'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { Button } from '../Button/Button.js';
/**
 * A pager: ← and → buttons around the range shown, in Mono ("1–6 of 48"). The arrows are disabled
 * on the first and the last page.
 *
 * @summary ← / → icon buttons around a Mono range ("1–6 of 48"); arrows disable at the ends.
 * @useWhen A table or list is split into pages and the person steps through them.
 * @see docs/components.md#pager
 * @import import { Pager } from 'magik-design-system/react';
 */
export const Pager = forwardRef(function Pager(props, ref) {
    const { page, pageSize, total, onPageChange, previousLabel = 'Previous page', nextLabel = 'Next page', className, children, ...rest } = props;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const last = Math.min(total, page * pageSize);
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-pager', className), children: [_jsx(Button, { size: "sm", iconOnly: true, glyph: "\u2190", "aria-label": previousLabel, disabled: page <= 1, onClick: () => onPageChange?.(page - 1) }), _jsx("span", { className: "mg-pager__label", children: children ?? `${first}–${last} of ${total}` }), _jsx(Button, { size: "sm", iconOnly: true, glyph: "\u2192", "aria-label": nextLabel, disabled: page >= pages, onClick: () => onPageChange?.(page + 1) })] }));
});
