'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';
/**
 * A text field of several lines, filled like `Input`, at least 96px tall and resizable
 * vertically. It is a native `<textarea>`: `value` and `onChange` or `defaultValue` work as
 * usual. Inside a `Field` it takes the field's id, hint and error by itself; without one, give
 * it `aria-label`.
 *
 * @summary Multi-line text field (native textarea); wrap it in Field for its label.
 * @useWhen A person writes more than a line: a note, a description, parameters as JSON.
 * @alternative Input: a one-line value.
 * @alternative Composer: the message box of a chat.
 * @should Use `mono` for JSON and other code.
 * @see docs/components.md#select-and-textarea
 * @see docs/components.md#inputs-and-field-states
 * @import import { Textarea } from 'magik-design-system/react';
 */
export const Textarea = forwardRef(function Textarea(props, ref) {
    const { mono = false, sample = false, className, ...rest } = props;
    const field = useFieldControl(rest);
    return (_jsx("textarea", { ...rest, ref: ref, className: cx('mg-input', 'mg-input--textarea', mono && 'mg-input--mono', sample && 'mg-input--sample', className), id: field.id, "aria-describedby": field['aria-describedby'], "aria-invalid": field['aria-invalid'] }));
});
