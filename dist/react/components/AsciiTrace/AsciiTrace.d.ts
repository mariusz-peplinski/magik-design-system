import { type ComponentPropsWithoutRef } from 'react';
export interface AsciiTraceProps extends Omit<ComponentPropsWithoutRef<'pre'>, 'children' | 'dangerouslySetInnerHTML'> {
    /**
     * Let the ridge drift slowly, at 6 fps (`data-mg-live`). It pauses off screen and in hidden
     * tabs, and stays on its first frame under reduced motion.
     * @default false
     */
    live?: boolean;
    /** Where the ridge peaks, 0 (start) to 1 (end) (`data-mg-peak`). The script's default is 0.62. */
    peak?: number;
    /** Height in rows (`data-mg-rows`). The script's default is 2. */
    rows?: number;
    /** Seed of the noise (`data-mg-seed`): the same seed draws the same ridge at the same width. The script's default is 2026. */
    seed?: number;
    /**
     * Fix the width in characters and put the first frame in the markup, so the trace is there on
     * the server, without the script and under reduced motion. The script keeps that frame while
     * the trace is this many columns wide, and redraws it to fit otherwise. Without `columns` the
     * trace fills its box and appears when the script runs.
     */
    columns?: number;
}
/**
 * The first frame js/magik.js draws for a trace `columns` wide: a port of `initTrace`'s draw at
 * time 0. Internal: exported for the stories that check it against the script.
 */
export declare function asciiTraceMarkup(columns: number, options?: {
    peak?: number;
    rows?: number;
    seed?: number;
}): string;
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
export declare const AsciiTrace: import("react").ForwardRefExoticComponent<AsciiTraceProps & import("react").RefAttributes<HTMLPreElement>>;
