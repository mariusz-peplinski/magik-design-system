'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A list of facts about one thing: each key on the left, its value on the right, joined by a
 * dotted leader. Renders `dl.mg-kv` with one `div` per pair. Long values are cut with an ellipsis
 * unless the list has `wrap`.
 *
 * @summary Key–value facts (executor, time, progress) with dotted leaders; values cut or, with `wrap`, wrapped.
 * @useWhen Showing a handful of named facts about one object, in a panel, card or drawer.
 * @alternative ContentTable: several objects compared on the same facts.
 * @should Set a value that is measured (time, percent, size) with `mono` on its item.
 * @should Use `wrap` for values that are addresses, lists or sentences.
 * @see docs/components.md#keyvalue-list
 * @import import { KeyValueList } from 'magik-design-system/react';
 */
export const KeyValueList = forwardRef(function KeyValueList(props, ref) {
    const { wrap = false, className, children, ...rest } = props;
    return (_jsx("dl", { ...rest, ref: ref, className: cx('mg-kv', wrap && 'mg-kv--wrap', className), children: children }));
});
/**
 * One pair of a `KeyValueList`: a `div` holding the key (`dt`) and the value (`dd`).
 *
 * @summary One key and its value in a KeyValueList; `mono` for measured values.
 * @useWhen Each fact of a KeyValueList: a key and its value.
 * @see docs/components.md#keyvalue-list
 * @import import { KeyValueItem } from 'magik-design-system/react';
 */
export const KeyValueItem = forwardRef(function KeyValueItem(props, ref) {
    const { label, mono = false, children, ...rest } = props;
    return (_jsxs("div", { ...rest, ref: ref, children: [_jsx("dt", { children: label }), _jsx("dd", { className: mono ? 'mg-mono' : undefined, children: children })] }));
});
