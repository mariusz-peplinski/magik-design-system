'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, forwardRef, useContext, useId } from 'react';
import { cx } from '../../internal/cx.js';
const SwatchesContext = createContext(null);
/**
 * Picks one of the seven palette colours (for a tag, a label, a calendar): a radio group of
 * squares, the chosen one with an ink ring and a `✓`, so the choice never rests on colour alone.
 * The radios are native: Tab reaches the group, the arrow keys move the choice. Keep the choice
 * with `value` + `onValueChange` (controlled) or `defaultValue` (uncontrolled).
 *
 * To map a colour saved by an older UI onto the palette, `Magik.palette.nearest('#e5604f')`
 * (js/magik.js) returns the closest name; with `{ neutral: true }` a grey returns `'neutral'`.
 *
 * @summary Radio group of palette colour squares; the chosen one has an ink ring and a ✓.
 * @useWhen A person picks a colour for a tag, a label, a persona or a calendar.
 * @alternative Select: a choice that is not a colour.
 * @must Name every swatch (`label`): it is read out, and shown as the tooltip.
 * @should Put the `none` and `neutral` swatches before the seven palette colours.
 * @see docs/components.md#swatches
 * @import import { Swatches } from 'magik-design-system/react';
 */
export const Swatches = forwardRef(function Swatches(props, ref) {
    const { label, name, value, defaultValue, onValueChange, className, children, ...rest } = props;
    const generated = useId();
    return (_jsx("div", { ...rest, ref: ref, className: cx('mg-swatches', className), role: "radiogroup", "aria-label": label, children: _jsx(SwatchesContext.Provider, { value: { name: name ?? generated, value, defaultValue, onValueChange }, children: children }) }));
});
/**
 * One colour of `Swatches`: a native radio drawn as a square, named by its `label`. Disabled
 * swatches fade and are skipped by the arrow keys.
 *
 * @summary One colour square of Swatches, named by its label.
 * @useWhen Each colour a Swatches group offers, named for screen readers.
 * @see docs/components.md#swatches
 * @import import { Swatch } from 'magik-design-system/react';
 */
export const Swatch = forwardRef(function Swatch(props, ref) {
    const { color, label, title, value: ownValue, className, style, onChange, ...rest } = props;
    const group = useContext(SwatchesContext);
    const value = ownValue ?? (color === 'none' ? '' : color);
    const state = rest.checked !== undefined || rest.defaultChecked !== undefined
        ? {}
        : group?.value !== undefined
            ? { checked: group.value === value }
            : group?.defaultValue !== undefined
                ? { defaultChecked: group.defaultValue === value }
                : {};
    return (_jsxs("label", { className: cx('mg-swatch', `mg-swatch--${color}`, className), title: title ?? label, style: style, children: [_jsx("input", { name: group?.name, ...state, ...rest, ref: ref, type: "radio", value: value, onChange: (event) => {
                    onChange?.(event);
                    group?.onValueChange?.(event.target.value, event);
                } }), _jsx("span", { className: "mg-swatch__box", "aria-hidden": "true" }), _jsx("span", { className: "mg-sr", children: label })] }));
});
