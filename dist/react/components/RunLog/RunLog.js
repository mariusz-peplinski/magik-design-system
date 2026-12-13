'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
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
export const RunLog = forwardRef(function RunLog(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsx("ol", { ...rest, ref: ref, className: cx('mg-log', className), children: children }));
});
/**
 * One line of a `RunLog`: time, kind, message. The three columns are always rendered, empty or
 * not, so every line keeps the grid.
 *
 * @summary One event of a RunLog: time, kind (with an optional tone) and message.
 * @useWhen Each event of a RunLog: time, kind, message.
 * @see docs/components.md#run-log
 * @import import { RunLogEntry } from 'magik-design-system/react';
 */
export const RunLogEntry = forwardRef(function RunLogEntry(props, ref) {
    const { time, kind, tone, isNew = false, className, children, ...rest } = props;
    return (_jsxs("li", { ...rest, ref: ref, className: cx(isNew && 'mg-log__entry--new', className) || undefined, children: [_jsx("span", { className: "mg-log__time", children: time }), _jsx("span", { className: cx('mg-log__kind', tone && `mg-log__${tone}`), children: kind }), _jsx("span", { className: "mg-log__msg", children: children })] }));
});
/**
 * A coloured mark inside a log message, such as the `✓` after a step that finished.
 *
 * @summary Coloured glyph (✓, ×) inside a RunLog message.
 * @useWhen A step's outcome inside a RunLog message: a `✓` or `×` in its tone.
 * @see docs/components.md#run-log
 * @import import { RunLogMark } from 'magik-design-system/react';
 */
export const RunLogMark = forwardRef(function RunLogMark(props, ref) {
    const { tone, className, children, ...rest } = props;
    return (_jsx("span", { ...rest, ref: ref, className: cx(`mg-log__${tone}`, className), children: children }));
});
