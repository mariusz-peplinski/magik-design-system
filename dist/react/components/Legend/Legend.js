'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A legend: the key of a stacked character bar or a chart. Each item is a swatch glyph in the
 * segment's colour, the name of the segment and its value, so a segment is never told by colour
 * alone. Its items follow the bar's `colors`, in the same order.
 *
 * @summary Key of a segmented CharacterBar: square swatch in the segment's colour, name and value.
 * @useWhen A CharacterBar has segments, or a chart has series, that need names.
 * @must Name every segment in words: the swatch is aria-hidden and colour alone carries nothing.
 * @see docs/components.md#legend
 * @see docs/ascii.md#colour
 * @import import { Legend } from 'magik-design-system/react';
 */
export const Legend = forwardRef(function Legend(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsx("ul", { ...rest, ref: ref, className: cx('mg-legend', className), children: children }));
});
/**
 * One entry of a `Legend`: the swatch in the segment's colour, its name and its value.
 *
 * @summary One legend entry: coloured square swatch, name, value.
 * @useWhen Each segment of a stacked CharacterBar needs its key: swatch, name, value.
 * @see docs/components.md#legend
 * @import import { LegendItem } from 'magik-design-system/react';
 */
export const LegendItem = forwardRef(function LegendItem(props, ref) {
    const { color, glyph = '▪', value, className, children, ...rest } = props;
    return (_jsxs("li", { ...rest, ref: ref, className: cx('mg-legend__item', className), children: [_jsx("span", { className: `mg-legend__swatch mg-legend__swatch--${color}`, "aria-hidden": "true", children: glyph }), children, value !== undefined && (_jsxs(_Fragment, { children: [' ', _jsx("span", { className: "mg-legend__value", children: value })] }))] }));
});
