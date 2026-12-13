'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { Spinner } from '../Spinner/Spinner.js';

/**
 * The state a status label shows. `run` running (an animated spinner), `review` in review, `error`
 * failed, `done` finished, `wait` waiting, `warn` a warning, `paused` on hold, `stopped` aborted.
 */
export type StatusTone = 'run' | 'review' | 'error' | 'done' | 'wait' | 'warn' | 'paused' | 'stopped';
/** Height of a status label: `md` 22px (default), `lg` 24px. */
export type StatusSize = 'md' | 'lg';

/** The glyph of each state; `paused` and `stopped` are drawn in CSS, so their glyph stays empty. */
const STATUS_GLYPH: Record<Exclude<StatusTone, 'run'>, string> = {
  review: '?',
  error: '×',
  done: '✓',
  wait: '…',
  warn: '!',
  paused: '',
  stopped: '',
};

export interface StatusProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /**
   * The state. It picks the colour and the glyph: running `⣶` (a spinner that js/magik.js
   * animates), review `?`, error `×`, done `✓`, waiting `…`, warning `!`; paused (two bars) and
   * stopped (a square) are drawn in CSS. The accent is never a status.
   */
  tone: StatusTone;
  /**
   * Height: `md` 22px, `lg` 24px.
   * @default 'md'
   */
  size?: StatusSize;
  /**
   * For running text: no outline, only the glyph is coloured and the word stays neutral.
   * @default false
   */
  plain?: boolean;
  /**
   * The word that names the state ("Running", "In review", "Failed"). Required: a status reads as
   * glyph + word, never by colour alone.
   */
  children: ReactNode;
}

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
export const Status = forwardRef<HTMLSpanElement, StatusProps>(function Status(props, ref) {
  const { tone, size = 'md', plain = false, className, children, ...rest } = props;
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('mg-status', `mg-status--${tone}`, size === 'lg' && 'mg-status--lg', plain && 'mg-status--plain', className)}
    >
      {tone === 'run' ? (
        <Spinner className="mg-status__glyph" />
      ) : (
        <span className="mg-status__glyph" aria-hidden="true">
          {STATUS_GLYPH[tone]}
        </span>
      )}
      {children}
    </span>
  );
});
