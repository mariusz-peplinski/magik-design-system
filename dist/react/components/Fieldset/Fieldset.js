'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A native `<fieldset>` with a legend in the label style: groups radios (or checkboxes) under
 * one question, and screen readers announce the legend with each choice. `disabled` on it
 * disables every control inside.
 *
 * @summary Groups Radio (or Checkbox) controls under a legend that names the question.
 * @useWhen Radios that answer one question, or checkboxes that belong together.
 * @alternative Field: one control with its label, hint and error.
 * @must Group radios in a Fieldset with a legend.
 * @see docs/components.md#radio
 * @import import { Fieldset } from 'magik-design-system/react';
 */
export const Fieldset = forwardRef(function Fieldset(props, ref) {
    const { legend, className, children, ...rest } = props;
    return (_jsxs("fieldset", { ...rest, ref: ref, className: cx('mg-fieldset', className), children: [_jsx("legend", { className: "mg-label", children: legend }), children] }));
});
