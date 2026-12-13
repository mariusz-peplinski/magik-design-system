'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * Steps on one rule, each marked with a registration `+` (`ol.mg-timeline`); it runs across and
 * stacks vertically below 860px. Its items are `TimelineItem`s, in order.
 *
 * @summary Ordered steps on one rule, each marked with a registration +; stacks below 860px.
 * @useWhen A few steps or dated moments are told in order: how a process works, what happened when.
 * @alternative RunLog: many timestamped entries of one run.
 * @alternative Table: many dated rows to scan, sort or compare.
 * @see docs/components.md#timeline
 * @import import { Timeline } from 'magik-design-system/react';
 */
export const Timeline = forwardRef(function Timeline(props, ref) {
    const { className, ...rest } = props;
    return _jsx("ol", { ...rest, ref: ref, className: cx('mg-timeline', className) });
});
/**
 * One step of a `Timeline`: when, a short title, a sentence or two.
 *
 * @summary One step of a Timeline: when, title, text.
 * @useWhen Each step of a Timeline.
 * @see docs/components.md#timeline
 * @import import { TimelineItem } from 'magik-design-system/react';
 */
export const TimelineItem = forwardRef(function TimelineItem(props, ref) {
    const { when, title, titleAs: Title = 'h3', className, children, ...rest } = props;
    return (_jsxs("li", { ...rest, ref: ref, className: cx('mg-timeline__item', className), children: [_jsx("p", { className: "mg-timeline__when", children: when }), _jsx(Title, { className: "mg-timeline__title", children: title }), children !== undefined && _jsx("p", { className: "mg-timeline__text", children: children })] }));
});
