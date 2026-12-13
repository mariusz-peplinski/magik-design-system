'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef, useMemo } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
const RAMP = ' .:-=+*#%@';
/** Deterministic noise, the same generator as js/magik.js (so frame 0 matches the script). */
function rng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/**
 * The first frame js/magik.js draws for a trace `columns` wide: a port of `initTrace`'s draw at
 * time 0. Internal: exported for the stories that check it against the script.
 */
export function asciiTraceMarkup(columns, options = {}) {
    const cols = Math.max(16, Math.floor(columns));
    const rows = Math.max(1, Math.round(options.rows ?? 2));
    const peak = options.peak ?? 0.62;
    const r = rng(options.seed ?? 2026);
    const out = [];
    for (let y = 0; y < rows; y++) {
        const amp = rows === 1 ? 0.95 : 0.55 + (0.4 * y) / (rows - 1);
        let s = '';
        for (let x = 0; x < cols; x++) {
            const u = (x - cols * peak) / (cols * 0.16);
            const v = Math.exp(-u * u) * amp + (r() - 0.5) * 0.18;
            s += RAMP.charAt(Math.floor(Math.min(0.999, Math.max(0, v)) * RAMP.length));
        }
        out.push(`<span class="${y === rows - 1 ? 'mg-ascii__mid' : 'mg-ascii__far'}">${s}</span>`);
    }
    return out.join('\n');
}
/**
 * A trace: a noisy ridge drawn in the ASCII ramp, the footer signature of a site or a quiet echo
 * of uptime. Static by default; `live` lets it drift. It is decoration (`aria-hidden`).
 *
 * js/magik.js draws it from the width it has and owns what it draws, so React writes the content
 * once (the first frame with `columns`, nothing otherwise) and never again. The script reads the
 * settings once, so changing any prop mounts a fresh element.
 *
 * @summary Decorative ASCII ridge (footer signature), drawn by js/magik.js to its width; `live` drifts at 6 fps.
 * @useWhen A site needs a quiet signature mark: a footer, the end of an article, an uptime echo.
 * @avoidWhen The screen is a working app view: apps get marks and micro-texture, not decorative pieces.
 * @alternative AsciiField: a large living texture for a hero, one per page.
 * @alternative AsciiPiece: a piece of your own subject, animated by js/magik.js.
 * @must Load js/magik.js (`import 'magik-design-system'`): it draws the trace; without it only a `columns` first frame is there.
 * @see docs/components.md#trace
 * @see docs/ascii.md#frame-0-in-the-markup
 * @import import { AsciiTrace } from 'magik-design-system/react';
 */
export const AsciiTrace = forwardRef(function AsciiTrace(props, ref) {
    const { live = false, peak, rows, seed, columns, className, style, ...rest } = props;
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    const frame = columns === undefined ? undefined : asciiTraceMarkup(columns, { peak, rows, seed });
    // one object per frame string: React writes the first frame once, never on a re-render
    const html = useMemo(() => (frame === undefined ? undefined : { __html: frame }), [frame]);
    return (_jsx("pre", { ...rest, ref: mergedRef, className: cx('mg-ascii__art', className), style: columns === undefined ? style : { width: `${columns}ch`, ...style }, "data-mg-ascii": "trace", "data-mg-live": live ? '' : undefined, "data-mg-peak": peak, "data-mg-rows": rows, "data-mg-seed": seed, "aria-hidden": "true", 
        // js/magik.js replaces the content (innerHTML): React writes the first frame once, never again
        dangerouslySetInnerHTML: html, suppressHydrationWarning: true }, `${live}|${peak ?? ''}|${rows ?? ''}|${seed ?? ''}|${columns ?? ''}`));
});
