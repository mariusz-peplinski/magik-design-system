'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useLayoutEffect, useRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
// a layout effect in the browser (no flash of the wrong mark), a plain effect on the server
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
/**
 * A checkbox: a square drawn in CSS over a real, invisible `<input type="checkbox">`, with its
 * label. Checked is inverse ink, mixed is a dash, disabled is dashed. The input is native, so
 * the keyboard (Space), forms and `checked` + `onChange` (controlled) or `defaultChecked`
 * (uncontrolled) work as usual.
 *
 * @summary Native checkbox with a CSS-drawn square box and its label; `indeterminate` for a partial select-all.
 * @useWhen A person turns an option on or off that takes effect when the form is saved, or picks several items of a list.
 * @alternative Switch: a setting that takes effect at once.
 * @alternative Radio: exactly one choice of a few.
 * @alternative Fieldset: groups several checkboxes under one legend.
 * @see docs/components.md#checkbox
 * @import import { Checkbox } from 'magik-design-system/react';
 */
export const Checkbox = forwardRef(function Checkbox(props, ref) {
    const { indeterminate = false, className, style, children, ...rest } = props;
    const inputRef = useRef(null);
    const mergedRef = useMergedRefs(ref, inputRef);
    // a property, not an attribute: set it after every render, so it survives clicks the parent
    // answers with a re-render
    useIsoLayoutEffect(() => {
        if (inputRef.current)
            inputRef.current.indeterminate = indeterminate;
    });
    return (_jsxs("label", { className: cx('mg-check', className), style: style, children: [_jsx("input", { ...rest, ref: mergedRef, type: "checkbox" }), _jsx("span", { className: "mg-check__box", "aria-hidden": "true" }), children] }));
});
