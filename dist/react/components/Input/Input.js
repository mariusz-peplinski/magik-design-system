'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';
/**
 * A one-line text field: filled, with a stronger bottom edge. It is a native `<input>`, so
 * `value` and `onChange` (controlled) or `defaultValue` (uncontrolled) work as usual. Inside a
 * `Field` it takes the field's id, hint and error by itself; without one, give it `aria-label`.
 * `aria-invalid="true"` draws the red edge, `disabled` the dashed one.
 *
 * @summary One-line text field (native input); wrap it in Field for its label, hint and error.
 * @useWhen A person types a short value: a name, an address, a filter, a command.
 * @alternative Textarea: text of several lines.
 * @alternative Select: a choice from a fixed list.
 * @alternative Search: a search field with a key hint.
 * @alternative Stepper: a small whole number stepped up and down.
 * @should Use `mono` for commands, paths, IDs and JSON.
 * @see docs/components.md#inputs-and-field-states
 * @import import { Input } from 'magik-design-system/react';
 */
export const Input = forwardRef(function Input(props, ref) {
    const { size = 'md', mono = false, sample = false, type = 'text', className, ...rest } = props;
    const field = useFieldControl(rest);
    return (_jsx("input", { ...rest, ref: ref, type: type, className: cx('mg-input', size !== 'md' && `mg-input--${size}`, mono && 'mg-input--mono', sample && 'mg-input--sample', className), id: field.id, "aria-describedby": field['aria-describedby'], "aria-invalid": field['aria-invalid'] }));
});
