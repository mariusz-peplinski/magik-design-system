'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * One choice of a group: a diamond drawn in CSS (no glyph) over a real, invisible
 * `<input type="radio">`, with its label. Radios with the same `name` form a group: the arrow
 * keys move the choice inside it. Use `checked` + `onChange` (controlled) or `defaultChecked`
 * (uncontrolled), as on any radio.
 *
 * @summary Native radio with a CSS-drawn diamond and its label; group them in a Fieldset with one name.
 * @useWhen A person picks exactly one of a few choices that should all stay visible.
 * @alternative Select: a longer list, or a choice that does not need to stay visible.
 * @alternative Checkbox: choices that can be combined.
 * @alternative Swatches: one of the palette colours.
 * @must Group radios in a Fieldset with a legend, and give the radios of a group the same `name`.
 * @see docs/components.md#radio
 * @import import { Radio } from 'magik-design-system/react';
 */
export const Radio = forwardRef(function Radio(props, ref) {
    const { className, style, children, ...rest } = props;
    return (_jsxs("label", { className: cx('mg-radio', className), style: style, children: [_jsx("input", { ...rest, ref: ref, type: "radio" }), _jsx("span", { className: "mg-radio__box", "aria-hidden": "true" }), children] }));
});
