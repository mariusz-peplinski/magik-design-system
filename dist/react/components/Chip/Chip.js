'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A 34px framed item in a row of choices: a tag square in a palette colour, a label, an
 * optional Mono meta value, and either inline controls at the extra-small size or a remove `×`.
 * With `pressed` it renders a toggle button instead, as in a row of filters.
 *
 * Disabled is grey, never dashed. On a chip with controls, `disabled` sets `aria-disabled`, and
 * only the inert parts show the not-allowed cursor; controls that still work keep theirs.
 *
 * @summary Framed item with a palette tag square, label and meta; with controls or a remove ×, or a toggle with `pressed`.
 * @useWhen A row of attached items (files, tables, context) that can be removed or tuned in place.
 * @useWhen A row of filters that toggle on and off (`pressed`).
 * @alternative Tag: a static label in a palette colour, not a control.
 * @alternative Checkbox: an option in a form, not a row of filters.
 * @should Put controls inside a chip at the extra-small size: `Select size="xs"`, `Stepper size="xs"`, `Button size="xs"`.
 * @see docs/components.md#chip
 * @import import { Chip } from 'magik-design-system/react';
 */
export const Chip = forwardRef(function Chip(props, ref) {
    const { label, meta, color, size = 'md', disabled = false, className, ...rest } = props;
    const classes = cx('mg-chip', size !== 'md' && `mg-chip--${size}`, color && `mg-chip--${color}`, className);
    const parts = (_jsxs(_Fragment, { children: [_jsx("span", { className: "mg-chip__tag", "aria-hidden": "true" }), _jsx("span", { className: "mg-chip__label", children: label }), meta != null && meta !== false && _jsx("span", { className: "mg-chip__meta", children: meta })] }));
    if (rest.pressed !== undefined) {
        const { pressed, type = 'button', ...button } = rest;
        return (_jsx("button", { ...button, ref: ref, type: type, className: classes, "aria-pressed": pressed, disabled: disabled, children: parts }));
    }
    const { pressed: _pressed, onRemove, removeLabel, children, ...span } = rest;
    return (_jsxs("span", { ...span, ref: ref, className: classes, "aria-disabled": disabled ? true : span['aria-disabled'], children: [parts, children, onRemove && (_jsx("button", { className: "mg-chip__remove", type: "button", "aria-label": removeLabel ?? (typeof label === 'string' ? `Remove ${label}` : 'Remove'), onClick: onRemove, children: "\u00D7" }))] }));
});
