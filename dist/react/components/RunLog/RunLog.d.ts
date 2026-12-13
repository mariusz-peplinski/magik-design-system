import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
/** Colour of a kind or of a mark in a run log: done, needs a look, failed, for information. */
export type RunLogTone = 'ok' | 'warn' | 'error' | 'info';
export interface RunLogProps extends ComponentPropsWithoutRef<'ol'> {
    /** `RunLogEntry` elements, oldest first. */
    children?: ReactNode;
}
/**
 * The log of a run: one line per event with its time, its kind and a message, all in Mono in a
 * fixed grid, so times and kinds line up. Renders `ol.mg-log`. A kind can take a tone; a new entry
 * can rise in as it arrives. In the documented example a run that is still going ends with a live
 * line: a `Spinner` in the time column, no kind, and a character bar with the count as the message.
 *
 * @summary Mono run log: time, kind and message per line in a fixed grid; tones for ok, warn, error, info.
 * @useWhen Showing what an agent or a job did, step by step, with times: a run's progress, a task's history.
 * @alternative Timeline: a few milestones, not a stream of events.
 * @see docs/components.md#run-log
 * @import import { RunLog } from 'magik-design-system/react';
 */
export declare const RunLog: import("react").ForwardRefExoticComponent<RunLogProps & import("react").RefAttributes<HTMLOListElement>>;
export interface RunLogEntryProps extends ComponentPropsWithoutRef<'li'> {
    /** The time column (`14:02:11`). For a live last line, a `Spinner` instead. */
    time?: ReactNode;
    /** The kind column: one short word (`start`, `backup`, `migrate`). Leave it out on a live line. */
    kind?: ReactNode;
    /** Colour of the kind: `ok`, `warn`, `error` or `info`. Unset, the kind is in ink. */
    tone?: RunLogTone;
    /**
     * The entry has just arrived: it rises in (`mg-log__entry--new`). Set it only on entries added
     * after the log was shown, not on the ones it opens with.
     * @default false
     */
    isNew?: boolean;
    /** The message. */
    children?: ReactNode;
}
/**
 * One line of a `RunLog`: time, kind, message. The three columns are always rendered, empty or
 * not, so every line keeps the grid.
 *
 * @summary One event of a RunLog: time, kind (with an optional tone) and message.
 * @useWhen Each event of a RunLog: time, kind, message.
 * @see docs/components.md#run-log
 * @import import { RunLogEntry } from 'magik-design-system/react';
 */
export declare const RunLogEntry: import("react").ForwardRefExoticComponent<RunLogEntryProps & import("react").RefAttributes<HTMLLIElement>>;
export interface RunLogMarkProps extends ComponentPropsWithoutRef<'span'> {
    /** Its colour: `ok` (✓), `warn`, `error` (×) or `info`. */
    tone: RunLogTone;
    /** The mark, usually one glyph: `✓`, `×`. */
    children?: ReactNode;
}
/**
 * A coloured mark inside a log message, such as the `✓` after a step that finished.
 *
 * @summary Coloured glyph (✓, ×) inside a RunLog message.
 * @useWhen A step's outcome inside a RunLog message: a `✓` or `×` in its tone.
 * @see docs/components.md#run-log
 * @import import { RunLogMark } from 'magik-design-system/react';
 */
export declare const RunLogMark: import("react").ForwardRefExoticComponent<RunLogMarkProps & import("react").RefAttributes<HTMLSpanElement>>;
