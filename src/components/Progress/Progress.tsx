'use client';
import { forwardRef, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

/** Colour of the fill: `neutral` (default), `warn` near a limit, `danger` at or over it. */
export type ProgressTone = 'neutral' | 'warn' | 'danger';

export interface ProgressProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** What is measured ("Migration", "Disk"): the visible label and the progress bar's accessible name. */
  label: string;
  /**
   * How far it is, from 0 to `max`. Leave it out while the amount is unknown: the bar runs as
   * indeterminate and the value reads `…`.
   */
  value?: number;
  /**
   * The value of a full bar.
   * @default 100
   */
  max?: number;
  /**
   * Colour of the fill: `warn` near a limit (a rate limit at 82%), `danger` at or over it (a disk
   * at 96%).
   * @default 'neutral'
   */
  tone?: ProgressTone;
  /**
   * The value as shown at the end of the head, in Mono. Defaults to the percentage ("64%"), or `…`
   * while indeterminate.
   */
  valueText?: ReactNode;
}

/**
 * A progress line: a label and a value in Mono above a 4px track (`role="progressbar"`) whose fill
 * shows the share done. Without a `value` it runs as indeterminate. For a textual bar of
 * characters, see the character bar.
 *
 * @summary 4px progress line with a label and a Mono value; `tone` warn/danger near a limit; no value = indeterminate.
 * @useWhen Showing how far known work has got (a migration at 64%) or how full a resource is (disk, rate limit).
 * @useWhen Work whose length is unknown but which should show as a bar: leave `value` out.
 * @alternative Spinner: activity of unknown length, as one character next to a word.
 * @alternative CharacterBar: a textual bar of characters, for ASCII-styled panels and segments.
 * @see docs/components.md#progress
 * @import import { Progress } from 'magik-design-system/react';
 */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(props, ref) {
  const { label, value, max = 100, tone = 'neutral', valueText, className, ...rest } = props;
  const indeterminate = value === undefined;
  const share = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  const shown = valueText ?? (indeterminate ? '…' : `${Math.round(share)}%`);
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('mg-progress', tone !== 'neutral' && `mg-progress--${tone}`, indeterminate && 'mg-progress--indeterminate', className)}
    >
      <div className="mg-progress__head">
        <span>{label}</span>
        <span className="mg-progress__value">{shown}</span>
      </div>
      <div
        className="mg-progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={indeterminate ? undefined : 0}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={indeterminate ? undefined : Math.min(max, Math.max(0, value))}
      >
        <span
          className="mg-progress__fill"
          style={indeterminate ? undefined : ({ '--mg-progress': `${share}%` } as CSSProperties)}
        />
      </div>
    </div>
  );
});
