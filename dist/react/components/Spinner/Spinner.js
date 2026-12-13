'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
/** The first frame of each preset, rendered in the markup so the mark shows without the script. */
const FIRST_FRAME = {
    sand: '⣶',
    braille: '⣾',
    line: '|',
    arrows: '←',
    letters: 'd',
    eq: '▄▁▁',
    dots: '···',
};
/**
 * A one-character ASCII spinner that js/magik.js animates. It is decorative (`aria-hidden`), as
 * decorative ASCII is in the guidelines; the documented examples pair it with a word ("loading").
 *
 * The first frame is in the markup, so it is still a mark without the script, before hydration
 * and under reduced motion. The script edits only its own text node, so React re-renders and
 * StrictMode double mounts do not fight it. Changing `preset`, `frames` or `interval` mounts a
 * fresh element (a new `key`), because the script reads them once per element.
 *
 * @summary Decorative (aria-hidden) ASCII activity mark: braille sand by default, at most 12 fps.
 * @useWhen Work of unknown length is in progress (loading, running).
 * @avoidWhen Decoration: motion never loops for decoration (only ASCII fields do); a spinner marks work in progress.
 * @alternative CharacterBar: when the share done is known, as a line of squares next to its number.
 * @alternative Progress: when the share done is known, as a progress line with a label and a value.
 * @alternative Status: the running state of a run or task (`tone="run"`), glyph + word in one outline; it draws this spinner itself.
 * @must Use only glyphs Source Code Pro contains, braille or the bar squares `▪▫` in `frames`; no emoji, no shades `░▒▓`.
 * @mustNot Run a spinner faster than 12 fps: an `interval` under 84 ms is raised to 84.
 * @see docs/components.md#spinner
 * @see docs/ascii.md
 * @see docs/guidelines.md#motion
 * @import import { Spinner } from 'magik-design-system/react';
 */
export const Spinner = forwardRef(function Spinner(props, ref) {
    const { preset = 'sand', frames, interval, paused = false, className, ...rest } = props;
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    const first = frames
        ? (Array.from(frames)[0] ?? '')
        : (FIRST_FRAME[preset] ?? '');
    return (_jsx("span", { ...rest, ref: mergedRef, className: cx('mg-spinner', className), "data-mg-spinner": preset === 'sand' ? undefined : preset, "data-mg-frames": frames, "data-mg-interval": interval, "data-mg-paused": paused ? '' : undefined, "aria-hidden": "true", 
        // the script advances the frame in this text node before React hydrates server markup
        suppressHydrationWarning: true, children: first }, `${preset}|${frames ?? ''}|${interval ?? ''}`));
});
