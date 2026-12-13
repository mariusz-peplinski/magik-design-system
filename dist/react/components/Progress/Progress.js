'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A progress line: a label and a value in Mono above a 4px track (`role="progressbar"`) whose fill
 * shows the share done. Without a `value` it runs as indeterminate. For a textual bar of
 * characters, see the character bar.
 *
 * @summary 4px progress line with a label and a Mono value; `tone` warn/danger near a limit; no value = indeterminate.
 * @useWhen Showing how far known work has got (a migration at 64%) or how full a resource is (disk, rate limit).
 * @useWhen Work whose length is unknown but which should show as a bar: leave `value` out.
 * @alternative Spinner: activity of unknown length, as one character next to a word.
 * @alternative CharacterBar: a textual bar of characters, for ASCII-styled panels and segments.
 * @see docs/components.md#progress
 * @import import { Progress } from 'magik-design-system/react';
 */
export const Progress = forwardRef(function Progress(props, ref) {
    const { label, value, max = 100, tone = 'neutral', valueText, className, ...rest } = props;
    const indeterminate = value === undefined;
    const share = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
    const shown = valueText ?? (indeterminate ? '…' : `${Math.round(share)}%`);
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-progress', tone !== 'neutral' && `mg-progress--${tone}`, indeterminate && 'mg-progress--indeterminate', className), children: [_jsxs("div", { className: "mg-progress__head", children: [_jsx("span", { children: label }), _jsx("span", { className: "mg-progress__value", children: shown })] }), _jsx("div", { className: "mg-progress__track", role: "progressbar", "aria-label": label, "aria-valuemin": indeterminate ? undefined : 0, "aria-valuemax": indeterminate ? undefined : max, "aria-valuenow": indeterminate ? undefined : Math.min(max, Math.max(0, value)), children: _jsx("span", { className: "mg-progress__fill", style: indeterminate ? undefined : { '--mg-progress': `${share}%` } }) })] }));
});
