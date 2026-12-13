'use client';
import { jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A count: a small framed number in Mono that sits next to a tab or a nav item ("All 6",
 * "Inbox 3"). `plain` drops the frame. In the documented sidebar the unread count of the inbox
 * carries " new" for screen readers only: that is `hiddenLabel`.
 *
 * @summary Small framed number next to a tab, nav or sidebar item; `plain` without the frame.
 * @useWhen A tab, nav item or sidebar link shows how many items it holds or how many are new.
 * @alternative Tag: a category, not a number.
 * @alternative Status: the state of a run or task.
 * @see docs/components.md#tags-and-counts
 * @import import { Count } from 'magik-design-system/react';
 */
export const Count = forwardRef(function Count(props, ref) {
    const { plain = false, hiddenLabel, className, children, ...rest } = props;
    return (_jsxs("span", { ...rest, ref: ref, className: cx('mg-count', plain && 'mg-count--plain', className), children: [children, hiddenLabel !== undefined && _jsxs("span", { className: "mg-sr", children: [" ", hiddenLabel] })] }));
});
