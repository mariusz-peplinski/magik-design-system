import { type ComponentPropsWithoutRef } from 'react';
/** Size of a sparkline: `md` 13px in ink-2, `sm` micro size in mute grey. */
export type SparklineSize = 'md' | 'sm';
export interface SparklineProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'dangerouslySetInnerHTML'> {
    /** The samples, oldest first (`data-mg-spark`). One block per sample. */
    values: readonly number[];
    /**
     * The value drawn as the lowest block (`data-mg-min`). Defaults to the smallest sample. A fixed
     * scale (90–100 for uptime) keeps a nearly flat series from looking like a swing.
     */
    min?: number;
    /** The value drawn as the highest block (`data-mg-max`). Defaults to the largest sample. */
    max?: number;
    /**
     * `md` (13px, ink-2) for a figure in a row or panel; `sm` (micro size, mute) for a quiet trend
     * next to a label, such as uptime.
     * @default 'md'
     */
    size?: SparklineSize;
}
/**
 * The blocks js/magik.js draws for these samples: a port of `drawSpark`, so the line is there on
 * the server and without the script. Internal: exported for the stories that check it.
 */
export declare function sparklineText(values: readonly number[], min?: number, max?: number): string;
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
export declare const Sparkline: import("react").ForwardRefExoticComponent<SparklineProps & import("react").RefAttributes<HTMLSpanElement>>;
