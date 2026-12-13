'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, forwardRef, useContext, useId } from 'react';
import { cx } from '../../internal/cx.js';
const FieldContext = createContext(null);
/**
 * Internal (not exported from the package): the `id`, `aria-describedby` and `aria-invalid` a
 * control takes inside a `Field`. The control's own props win; describedby ids are joined.
 * Outside a Field it returns the props unchanged.
 */
export function useFieldControl(props) {
    const field = useContext(FieldContext);
    if (!field)
        return { id: props.id, 'aria-describedby': props['aria-describedby'], 'aria-invalid': props['aria-invalid'] };
    const describedBy = [field.describedBy, props['aria-describedby']].filter(Boolean).join(' ');
    return {
        id: props.id ?? field.id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': props['aria-invalid'] ?? (field.invalid ? true : undefined),
    };
}
/**
 * A form field: a label, one control and an optional hint or error, stacked. It wires the label
 * to the control (`for` and `id`) and the hint and error to it (`aria-describedby`), and marks
 * the control invalid while there is an error. Inputs are filled with a stronger bottom edge;
 * errors add a red edge and a red hint with `×`; disabled is dashed.
 *
 * @summary Label + control + hint or error, wired for screen readers; wrap every Input, Textarea or Select in one.
 * @useWhen A form control needs a visible label, and maybe a hint or an error.
 * @avoidWhen The control has no visible label by design (a search field, a select inside a chip): give the control `aria-label` instead.
 * @alternative Fieldset: a group of checkboxes or radios under one legend.
 * @must Show an error as `error` (red hint with `×` and a word, plus `aria-invalid`), never as colour alone.
 * @see docs/components.md#inputs-and-field-states
 * @see docs/guidelines.md#colour
 * @import import { Field } from 'magik-design-system/react';
 */
export const Field = forwardRef(function Field(props, ref) {
    const { label, hint, error, controlId, className, children, ...rest } = props;
    const generated = useId();
    const id = controlId ?? generated;
    const hintId = hint != null && hint !== false ? `${id}-hint` : undefined;
    const errorId = error != null && error !== false ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-field', className), children: [_jsx("label", { className: "mg-label", htmlFor: id, children: label }), _jsx(FieldContext.Provider, { value: { id, describedBy, invalid: errorId !== undefined }, children: children }), hintId && (_jsx("p", { className: "mg-hint", id: hintId, children: hint })), errorId && (_jsxs("p", { className: "mg-hint mg-hint--error", id: errorId, children: [_jsx("span", { className: "mg-mono", "aria-hidden": "true", children: "\u00D7" }), ' ', error] }))] }));
});
