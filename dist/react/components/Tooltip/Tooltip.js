'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, forwardRef, isValidElement, useId, } from 'react';
import { cx } from '../../internal/cx.js';
import { Kbd } from '../Kbd/Kbd.js';
/**
 * A short label in inverse ink that CSS shows above its trigger on hover and on keyboard focus
 * (`mg-tooltip`). The trigger points at the bubble with `aria-describedby`. js/magik.js hides it
 * on Escape and flips it to the other side or edge when it would leave the window; it writes
 * `data-mg-dismissed`, `data-mg-side` and `data-mg-align` itself, so the tooltip has no open state
 * to control or report.
 *
 * @summary Inverse-ink hint on hover and focus for a control, usually an icon button; Escape hides it.
 * @useWhen An icon-only button or a terse control needs its name or shortcut shown on hover and focus.
 * @alternative Field (its `hint`): help that must always be visible under a field.
 * @must Wrap one focusable trigger, so keyboard users see the bubble on focus.
 * @shouldNot Put anything a person needs to act on in the bubble: it cannot be hovered or clicked.
 * @see docs/components.md#tooltip
 * @import import { Tooltip } from 'magik-design-system/react';
 */
export const Tooltip = forwardRef(function Tooltip(props, ref) {
    const { label, shortcut, side = 'top', align = 'start', className, children, ...rest } = props;
    const bubbleId = useId();
    const trigger = isValidElement(children)
        ? cloneElement(children, {
            'aria-describedby': cx(children.props['aria-describedby'], bubbleId),
        })
        : children;
    return (_jsxs("span", { ...rest, ref: ref, className: cx('mg-tooltip', className), "data-mg-side": side === 'bottom' ? 'bottom' : undefined, "data-mg-align": align === 'end' ? 'end' : undefined, children: [trigger, _jsxs("span", { className: "mg-tooltip__bubble", role: "tooltip", id: bubbleId, children: [label, shortcut?.map((key, i) => (_jsx(Kbd, { children: key }, `${key}-${i}`)))] })] }));
});
