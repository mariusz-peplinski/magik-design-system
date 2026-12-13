'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
/**
 * A block chart: one column per value in eighth blocks `▁▂▃▄▅▆▇█`, several rows high, with a
 * dotted top where a column is empty. Put it in an `AsciiFigure` (a plate with the range in the
 * caption and the first and last time on its axis).
 *
 * js/magik.js draws it into the `pre` from the width it has, so the component renders the `pre`
 * empty and never touches what the script draws: without the script only the summary is there.
 * The script redraws when `values` or `max` change and when the chart is resized; changing `rows`
 * mounts a fresh element, because the script does not watch it.
 *
 * @summary Multi-row chart of values in eighth blocks, drawn by js/magik.js to its width; aria-hidden, with a required text summary.
 * @useWhen A series deserves a figure of its own: progress over time, a count per hour.
 * @alternative Sparkline: the same kind of series in one line of text, next to its figure.
 * @must Load js/magik.js (`import 'magik-design-system'`): it draws the chart; without it only the summary is there.
 * @must Give the chart a `summary` that says what it shows: the chart and its axis are hidden from screen readers.
 * @should Put it in an AsciiFigure with the range in `captionMeta` and the first and last time on its `axis`.
 * @see docs/components.md#block-chart
 * @see docs/guidelines.md#ascii
 * @import import { BlockChart } from 'magik-design-system/react';
 */
export const BlockChart = forwardRef(function BlockChart(props, ref) {
    const { values, max, rows = 5, summary, className, ...rest } = props;
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    return (_jsxs(_Fragment, { children: [_jsx("pre", { ...rest, ref: mergedRef, className: cx('mg-ascii__art', className), "data-mg-blockchart": values.join(','), "data-mg-max": max, "data-mg-rows": rows, "aria-hidden": "true", 
                // js/magik.js draws the columns into this pre (innerHTML) from its width: React renders no
                // children, so it never touches them
                suppressHydrationWarning: true }, rows), _jsx("p", { className: "mg-sr", children: summary })] }));
});
