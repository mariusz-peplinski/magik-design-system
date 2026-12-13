'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';
/**
 * A native drop-down, filled like `Input`, with a CSS chevron drawn by its wrapper. It is a
 * real `<select>`: the keyboard, `value` and `onChange` (controlled) or `defaultValue`
 * (uncontrolled) work as usual. Inside a `Field` it takes the field's id, hint and error by
 * itself; without one, give it `aria-label`.
 *
 * The wrapper is a `<div>`, or a `<span>` at `size="xs"`, so it can sit inside a chip.
 *
 * @summary Native drop-down with the CSS chevron; wrap it in Field, or give it aria-label inside a chip.
 * @useWhen A person picks one value from a short fixed list: an executor, a sort order, a model.
 * @alternative Radio (in a Fieldset): a few choices that should all stay visible.
 * @alternative SegmentedControl: switching between a few views.
 * @alternative Menu: actions, not a value.
 * @should Use `size="xs"` only inside a chip.
 * @see docs/components.md#select-and-textarea
 * @see docs/components.md#chip
 * @import import { Select } from 'magik-design-system/react';
 */
export const Select = forwardRef(function Select(props, ref) {
    const { size = 'md', className, style, children, ...rest } = props;
    const field = useFieldControl(rest);
    const Wrapper = size === 'xs' ? 'span' : 'div';
    return (_jsx(Wrapper, { className: cx('mg-select', size !== 'md' && `mg-select--${size}`, className), style: style, children: _jsx("select", { ...rest, ref: ref, className: cx('mg-input', size !== 'md' && `mg-input--${size}`), id: field.id, "aria-describedby": field['aria-describedby'], "aria-invalid": field['aria-invalid'], children: children }) }));
});
