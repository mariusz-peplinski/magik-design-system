'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A dotted leader: the dots between a key and its value in a flex row (`Executor . . . . agent`).
 * It takes the free space of the row and never widens it. The dots are drawn by CSS and the
 * element is decorative (`aria-hidden`), so the key and the value read as one line.
 *
 * @summary Dotted fill between a key and its value in a flex row (decorative).
 * @useWhen A few key–value pairs in a row layout of your own: a card footer, a receipt, a detail line.
 * @alternative KeyValueList: a list of keys and values, which draws the same dots.
 * @must Put it in a flex row between the key and the value (`display: flex; align-items: baseline`).
 * @see docs/components.md#dotted-leaders
 * @import import { Leader } from 'magik-design-system/react';
 */
export const Leader = forwardRef(function Leader(props, ref) {
    const { className, ...rest } = props;
    return _jsx("span", { ...rest, ref: ref, className: cx('mg-leader', className), "aria-hidden": "true" });
});
