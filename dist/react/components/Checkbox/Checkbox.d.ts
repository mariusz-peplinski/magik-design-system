import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'children'> {
    /**
     * Show the mixed state (a dash), as on a "select all" whose items are partly chosen. HTML has
     * no attribute for it, so the component sets the `indeterminate` property after every render.
     * A click clears it in the browser; keep it in your state and clear or set it in `onChange`.
     * @default false
     */
    indeterminate?: boolean;
    /** The label, after the box. Clicking it toggles the box. */
    children?: ReactNode;
    /**
     * Classes for the `<label class="mg-check">` that wraps the box and its text. Every other prop,
     * and `ref`, go to the native `<input type="checkbox">`.
     */
    className?: string;
    /** Inline style of the label, like `className`. */
    style?: ComponentPropsWithoutRef<'label'>['style'];
}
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
export declare const Checkbox: import("react").ForwardRefExoticComponent<CheckboxProps & import("react").RefAttributes<HTMLInputElement>>;
