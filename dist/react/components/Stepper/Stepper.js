'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';
/**
 * Minus, a Mono number input, plus. The number is a native `<input type="number">` with its
 * `min`, `max` and `step`: `value` + `onChange` (controlled) or `defaultValue` (uncontrolled)
 * work as usual, and typing or the arrow keys change it. The buttons carry `data-mg-step`:
 * js/magik.js steps the input within `min`, `max` and `step`, then fires `input` and `change`,
 * so `onChange` runs once per click; do not step the value yourself as well. At `min` or `max`
 * a click does nothing. Without the script the buttons do nothing. Inside a `Field` the input
 * takes the field's id (the visible label points at it), hint and error by itself.
 *
 * @summary Number input with − and + buttons that js/magik.js steps within min/max/step, firing onChange.
 * @useWhen A small whole number a person nudges up or down: parallel agents, retries, a batch size, a timeout.
 * @alternative Range: a value picked by feel (a size, a zoom, a volume) rather than an exact number.
 * @alternative Input `type="number"`: a large number that is typed, not stepped.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it steps the value; without it the buttons do nothing.
 * @must Say the unit of a `prefix` or `suffix` in `inputLabel` too ("Timeout in seconds").
 * @should Use `size="xs"` inside chips.
 * @see docs/components.md#stepper
 * @import import { Stepper } from 'magik-design-system/react';
 */
export const Stepper = forwardRef(function Stepper(props, ref) {
    const { label, inputLabel, decrementLabel = 'Decrease', incrementLabel = 'Increase', size = 'md', narrow = false, prefix, suffix, disabled = false, className, style, ...rest } = props;
    const field = useFieldControl(rest);
    return (_jsxs("span", { className: cx('mg-stepper', size !== 'md' && `mg-stepper--${size}`, narrow && 'mg-stepper--narrow', className), style: style, role: "group", "aria-label": label, children: [_jsx("button", { className: "mg-stepper__btn", type: "button", "data-mg-step": disabled ? undefined : '-1', "aria-label": decrementLabel, disabled: disabled, children: "\u2212" }), prefix !== undefined && (_jsx("span", { className: "mg-stepper__unit", "aria-hidden": "true", children: prefix })), _jsx("input", { ...rest, ref: ref, className: "mg-stepper__value", type: "number", "aria-label": inputLabel ?? label, disabled: disabled, id: field.id, "aria-describedby": field['aria-describedby'], "aria-invalid": field['aria-invalid'] }), suffix !== undefined && (_jsx("span", { className: "mg-stepper__unit", "aria-hidden": "true", children: suffix })), _jsx("button", { className: "mg-stepper__btn", type: "button", "data-mg-step": disabled ? undefined : '1', "aria-label": incrementLabel, disabled: disabled, children: "+" })] }));
});
