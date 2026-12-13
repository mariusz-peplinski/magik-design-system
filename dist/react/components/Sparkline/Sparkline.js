'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
const BLOCKS = '▁▂▃▄▅▆▇█';
/**
 * The blocks js/magik.js draws for these samples: a port of `drawSpark`, so the line is there on
 * the server and without the script. Internal: exported for the stories that check it.
 */
export function sparklineText(values, min, max) {
    const v = values.filter((x) => Number.isFinite(x));
    if (!v.length)
        return '';
    const mn = min !== undefined && Number.isFinite(min) ? min : Math.min(...v);
    const mx = max !== undefined && Number.isFinite(max) ? max : Math.max(...v);
    return v.map((x) => BLOCKS.charAt(Math.round(Math.min(1, Math.max(0, (x - mn) / (mx - mn || 1))) * 6))).join('');
}
/**
 * A sparkline: a series of samples as one line of eighth blocks `▁▂▃▄▅▆▇`, in Mono. It is text,
 * so it sits inside a sentence, a table cell or a status line.
 *
 * The component writes the blocks itself, so the line is there on the server and without the
 * script; js/magik.js redraws the same text when `values` change. Changing `min` or `max` mounts a
 * fresh element, because the script does not watch them. The line is `aria-hidden`: the figure it
 * stands for goes next to it as text.
 *
 * @summary Inline trend of samples as eighth blocks ▁▂▃▅▇ (aria-hidden), next to its current value as text.
 * @useWhen A trend fits in one line next to its figure: pace, throughput, uptime, latency.
 * @alternative BlockChart: a trend that deserves a figure of its own, several rows high.
 * @alternative CharacterBar: one share of a whole, not a series.
 * @must Put the figure it stands for next to it as text ("4/min"): the sparkline is aria-hidden.
 * @see docs/components.md#sparklines
 * @see docs/ascii.md#when-to-use-it
 * @see docs/guidelines.md#ascii
 * @import import { Sparkline } from 'magik-design-system/react';
 */
export const Sparkline = forwardRef(function Sparkline(props, ref) {
    const { values, min, max, size = 'md', className, ...rest } = props;
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    // the script reads an empty or removed data-mg-spark as one sample of 0 ("▁"), so a line with no
    // samples has no attribute and is a fresh element, which the script never draws
    const hasSamples = values.some((x) => Number.isFinite(x));
    return (_jsx("span", { ...rest, ref: mergedRef, className: cx('mg-spark', size !== 'md' && `mg-spark--${size}`, className), "data-mg-spark": hasSamples ? values.join(',') : undefined, "data-mg-min": min, "data-mg-max": max, "aria-hidden": "true", children: sparklineText(values, min, max) }, `${min ?? ''}|${max ?? ''}|${hasSamples ? '' : 'none'}`));
});
