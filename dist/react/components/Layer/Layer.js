'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * One of the three planes that give Magik its depth: frame (`0`), panel (`1`) and raised (`2`),
 * set apart by surface tone and a 1px line, never by shadows. Each plane also sets
 * `--mg-plate-bg`, so plate notches drawn on it match its tone. Inner planes take no padding of
 * their own: give them the room they need.
 *
 * @summary A depth plane: 0 frame (window, sidebar), 1 panel (lists), 2 raised (detail, dialog); tone + 1px line.
 * @useWhen A layout of your own needs the frame, panel or raised plane: an app shell, a list panel, a detail panel.
 * @alternative Window: the whole layered app shell (frame, sidebar, list panel, raised detail) in one component.
 * @alternative Card: one item of content on the panel plane, with a head and actions.
 * @mustNot Add shadows, gradients, blur or glow for depth: depth is the three planes and 1px lines.
 * @should Nest the planes in order: raised inside panel inside frame.
 * @see docs/components.md#layers
 * @see docs/guidelines.md#depth
 * @import import { Layer } from 'magik-design-system/react';
 */
export const Layer = forwardRef(function Layer(props, ref) {
    const { level, as: Element = 'div', className, children, ...rest } = props;
    return (_jsx(Element, { ...rest, ref: ref, className: cx(`mg-layer-${level}`, className), children: children }));
});
