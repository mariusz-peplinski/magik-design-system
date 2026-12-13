'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A native `<details class="mg-disclosure">` that folds away a log or a secondary detail. It works
 * without the script: the summary toggles it with a click, Enter or Space, and the CSS chevron
 * turns down when it is open.
 *
 * @summary Native details/summary that folds away a log or detail; a meta count or duration on the right.
 * @useWhen Secondary detail (tool calls, raw output, a long log) would crowd the view but must stay one click away.
 * @alternative Tabs: switching between sibling views of the same size.
 * @alternative Dialog: content that needs a decision before going on.
 * @see docs/components.md#disclosure
 * @import import { Disclosure } from 'magik-design-system/react';
 */
export const Disclosure = forwardRef(function Disclosure(props, ref) {
    const { summary, meta, open, defaultOpen = false, onOpenChange, onToggle, className, children, ...rest } = props;
    // the latest props, for the toggle handler
    const openRef = useRef(open);
    openRef.current = open;
    const changeRef = useRef(onOpenChange);
    changeRef.current = onOpenChange;
    // the state the element was last known to have; the first value is rendered once, uncontrolled
    const initial = useRef(open ?? defaultOpen).current;
    const lastRef = useRef(initial);
    const handleToggle = (e) => {
        onToggle?.(e);
        const el = e.currentTarget;
        const now = el.open;
        if (now === lastRef.current)
            return;
        lastRef.current = now;
        if (openRef.current === now)
            return; // the `open` prop asked for it
        changeRef.current?.(now);
        if (openRef.current === undefined)
            return;
        // controlled: once the parent has had its render, put back a change it did not take
        setTimeout(() => {
            const wanted = openRef.current;
            if (wanted !== undefined && el.open !== wanted) {
                lastRef.current = wanted;
                el.open = wanted;
            }
        }, 0);
    };
    return (_jsxs("details", { ...rest, ref: ref, className: cx('mg-disclosure', className), open: open ?? initial, onToggle: handleToggle, children: [_jsxs("summary", { className: "mg-disclosure__summary", children: [summary, meta !== undefined && _jsx("span", { className: "mg-disclosure__meta", children: meta })] }), _jsx("div", { className: "mg-disclosure__body", children: children })] }));
});
