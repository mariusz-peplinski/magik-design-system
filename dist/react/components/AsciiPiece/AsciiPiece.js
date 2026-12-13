'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState, } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
/**
 * Runs `frame(t)` on js/magik.js's clock (`Magik.ascii.animate`) for the element `ref` is put on:
 * its `pre` children are the layers, or the element itself if it is a `pre`. The markup must
 * already hold frame 0 (render `frame(0)`); the script writes nothing until its first tick, ticks
 * at most 12 times a second, writes a layer only when it changed, and pauses off screen, in hidden
 * tabs, under reduced motion and inside `[data-mg-paused]`.
 *
 * The latest `frame` is used on every tick, so an inline function does not restart the clock;
 * a new `fps`, or a new element, does. The animation stops when the element unmounts. Without
 * js/magik.js nothing moves and the markup stays as rendered.
 *
 * @summary Hook: animate your own ASCII layers with Magik.ascii.animate; stops on unmount.
 * @useWhen A piece of your own animates in React: render frame 0, and the script's clock draws the rest.
 * @must Render `frame(0)` into the layers yourself: the script does not draw until its first tick.
 * @must Keep `frame` pure: no DOM access and no randomness that is not seeded.
 * @should Keep the change per frame low: `stats().mean` under 0.05.
 * @see docs/ascii.md#your-own-piece
 * @import import { useAsciiAnimation } from 'magik-design-system/react';
 */
export function useAsciiAnimation(frame, options = {}) {
    const { fps } = options;
    const frameRef = useRef(frame);
    useEffect(() => {
        frameRef.current = frame;
    });
    const handleRef = useRef(null);
    // a state, not a ref: a new element (after a `key` change) restarts the animation on it
    const [node, setNode] = useState(null);
    const ref = useCallback((el) => setNode(el), []);
    useEffect(() => {
        if (!node)
            return;
        const handle = window.Magik?.ascii.animate(node, (t) => frameRef.current(t), fps === undefined ? undefined : { fps }) ?? null;
        handleRef.current = handle;
        return () => {
            handle?.stop();
            if (handleRef.current === handle)
                handleRef.current = null;
        };
    }, [node, fps]);
    return useMemo(() => ({ ref, stats: () => handleRef.current?.stats() ?? null }), [ref]);
}
/** The layers of a frame as strings (null and undefined read as empty). */
function layersOf(out) {
    if (out == null)
        return [];
    if (typeof out === 'string')
        return [out];
    return out.map((s) => s ?? '');
}
const DEFAULT_TONES = ['far', 'mid', 'near'];
/**
 * A piece of your own: ASCII of the product's own subject (runs leaving trails, a write head
 * moving over a log, a signal settling), drawn by a pure `frame(t)` and animated on js/magik.js's
 * clock. It renders `frame(0)` as one `pre` per tone, stacked in `.mg-ascii__layers` and as large
 * as its widest layer; the script then writes the layers, at most 12 times a second and only when
 * they change, and pauses off screen, in hidden tabs, under reduced motion and when `paused`.
 *
 * React writes each layer once: `frame(0)` is read when the piece mounts and never again, and the
 * script owns the layers from then on. The latest `frame` is used on every tick, so an inline
 * function does not restart the piece; for a different piece (another subject, another size), give
 * it a new `key`. A loop that keeps state between frames (one recorded as changes per step) fits
 * the `useAsciiAnimation` hook on markup of your own instead, since `frame(0)` here must give the
 * same layers every time it is called. The piece is decoration (`aria-hidden`); put it in an
 * `AsciiFigure` with a caption.
 *
 * @summary Your own animated ASCII piece: a pure frame(t), frame 0 in the markup, run on Magik's clock (≤12 fps).
 * @useWhen The page has a subject of its own to draw, where another system would use an illustration or a loading shimmer.
 * @avoidWhen A ready-made piece fits: AsciiTrace, AsciiField, CharacterBar, Sparkline, Spinner.
 * @alternative AsciiArt: the same art without motion.
 * @alternative useAsciiAnimation: animate markup of your own (a single `pre`, a sized field).
 * @must Keep `frame` pure: a function of `t` only, no DOM access, randomness only from a seed.
 * @must Give the piece a new `key` when its subject or size changes: frame 0 is read once, at mount.
 * @must Draw only with glyphs Source Code Pro or Magik Glyphs contain, in the three greys and at most one accent.
 * @mustNot Run faster than 12 fps or reach for requestAnimationFrame: `fps` is clamped to 1–12.
 * @should Change little per frame: aim for a mean under 5% of cells (`useAsciiAnimation(...).stats().mean`).
 * @should Make the loop long (20 s or more) or invisible.
 * @see docs/components.md#your-own-piece
 * @see docs/ascii.md#your-own-piece
 * @see docs/ascii.md#motion
 * @import import { AsciiPiece } from 'magik-design-system/react';
 */
export const AsciiPiece = forwardRef(function AsciiPiece(props, ref) {
    const { frame, tones = DEFAULT_TONES, fps, paused = false, className, ...rest } = props;
    const animation = useAsciiAnimation(frame, { fps });
    const mergedRef = useMergedRefs(ref, animation.ref);
    // frame 0, read once per mount: React writes each layer once, then the script owns them
    const [layers] = useState(() => layersOf(frame(0)));
    return (_jsx("div", { ...rest, ref: mergedRef, className: cx('mg-ascii__layers', className), "data-mg-paused": paused ? '' : undefined, "aria-hidden": "true", children: layers.map((text, i) => (_jsx("pre", { className: `mg-ascii__art mg-ascii__${tones[i] ?? 'far'}`, suppressHydrationWarning: true, children: text }, i))) }));
});
