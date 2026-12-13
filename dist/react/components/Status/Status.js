'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { Spinner } from '../Spinner/Spinner.js';
/** The glyph of each state; `paused` and `stopped` are drawn in CSS, so their glyph stays empty. */
const STATUS_GLYPH = {
    review: '?',
    error: '×',
    done: '✓',
    wait: '…',
    warn: '!',
    paused: '',
    stopped: '',
};
/**
 * A status label: an outline with a glyph and a word in the status colour, so it reads without
 * colour. The component adds the glyph of the `tone`; the running glyph is a spinner (js/magik.js
 * animates it; without the script it stays on its first frame). `plain` drops the outline for a
 * status inside a sentence.
 *
 * @summary Status of a run or task: glyph + word in the status colour (run, review, error, done, wait, warn, paused, stopped).
 * @useWhen Showing the state of a run, task, job or check: running, in review, failed, done, waiting, warning, paused, aborted.
 * @useWhen A state inside a sentence ("Night export × failed at 03:12"): add `plain`.
 * @avoidWhen Marking a category such as a project or label: use Tag.
 * @alternative Tag: a category (a small palette square and a word), not a state.
 * @alternative Alert: a message about a state that the person should read, with an optional action.
 * @alternative Spinner: activity without a state label, next to a word of your own.
 * @must Give every status a word: glyph + word, never colour alone.
 * @mustNot Use the accent colour for a status: accent means "current / look here".
 * @see docs/components.md#status-labels
 * @see AGENTS.md (the rules that matter most)
 * @import import { Status } from 'magik-design-system/react';
 */
export const Status = forwardRef(function Status(props, ref) {
    const { tone, size = 'md', plain = false, className, children, ...rest } = props;
    return (_jsxs("span", { ...rest, ref: ref, className: cx('mg-status', `mg-status--${tone}`, size === 'lg' && 'mg-status--lg', plain && 'mg-status--plain', className), children: [tone === 'run' ? (_jsx(Spinner, { className: "mg-status__glyph" })) : (_jsx("span", { className: "mg-status__glyph", "aria-hidden": "true", children: STATUS_GLYPH[tone] })), children] }));
});
