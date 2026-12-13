'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
const ALERT_GLYPH = { info: 'i', ok: '✓', warn: '!', error: '×' };
const ALERT_LABEL = { info: 'Info', ok: 'Done', warn: 'Warning', error: 'Error' };
/**
 * An alert: a row with a glyph in an outlined square, a key word, the message and optional
 * actions, divided from the next by lines. Stack several in an `AlertList`. The glyph and the key
 * word carry the meaning, so it reads without colour.
 *
 * @summary Message row: glyph in a square, key word, message, optional actions; role="alert" only for urgent errors.
 * @useWhen Telling the person about something that happened or needs them, in place: a failed export, a rate limit, a new version.
 * @avoidWhen Confirming an action that just succeeded and needs nothing more: use a toast.
 * @alternative toast: a short confirmation that leaves by itself, bottom right.
 * @alternative Status: the state of one run or task, inline.
 * @must Use `role="status"` for information and `role="alert"` only for errors that need attention now.
 * @should Keep actions to small buttons at the end of the row.
 * @see docs/components.md#alerts
 * @import import { Alert } from 'magik-design-system/react';
 */
export const Alert = forwardRef(function Alert(props, ref) {
    const { tone = 'info', label, actions, role = tone === 'error' ? 'alert' : 'status', className, children, ...rest } = props;
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-alert', `mg-alert--${tone}`, className), role: role, children: [_jsx("span", { className: "mg-alert__glyph", "aria-hidden": "true", children: ALERT_GLYPH[tone] }), _jsxs("p", { className: "mg-alert__body", children: [_jsx("span", { className: "mg-alert__key", children: label ?? ALERT_LABEL[tone] }), children] }), actions !== undefined && _jsx("div", { className: "mg-alert__actions", children: actions })] }));
});
/**
 * A stack of `Alert` rows, divided by lines.
 *
 * @summary Stack of Alert rows, divided by lines.
 * @useWhen Several alerts show at once: one stack, divided by lines.
 * @see docs/components.md#alerts
 * @import import { AlertList } from 'magik-design-system/react';
 */
export const AlertList = forwardRef(function AlertList(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsx("div", { ...rest, ref: ref, className: cx('mg-alerts', className), children: children }));
});
