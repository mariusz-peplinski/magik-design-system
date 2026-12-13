'use client';
import { jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A plate: a framed box with its label notched into the top edge (`──┤ LABEL ├──`). The notch
 * masks the border with the surface colour of the layer the plate sits on, which the layer
 * classes set (`--mg-plate-bg`).
 *
 * @summary Framed box with its label notched into the top edge, for a short record or a few values.
 * @useWhen A short record or a few values deserve a frame and a name: an entry, a run, a parameter set.
 * @alternative AsciiFigure: a framed figure of ASCII art (`plate`).
 * @alternative SectionRule: a heading that opens a section, without a frame.
 * @see docs/components.md#plate
 * @import import { Plate } from 'magik-design-system/react';
 */
export const Plate = forwardRef(function Plate(props, ref) {
    const { label, meta, className, children, ...rest } = props;
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-plate', className), children: [_jsxs("span", { className: "mg-plate__label", children: [label, meta !== undefined && _jsxs("span", { className: "mg-plate__meta", children: [' ', meta] })] }), children] }));
});
