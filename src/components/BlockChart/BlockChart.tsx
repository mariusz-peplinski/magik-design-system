'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';

export interface BlockChartProps extends Omit<ComponentPropsWithoutRef<'pre'>, 'children' | 'dangerouslySetInnerHTML'> {
  /** The values, oldest first (`data-mg-blockchart`): one column per value. */
  values: readonly number[];
  /** The value of a full column (`data-mg-max`). Defaults to the largest value. */
  max?: number;
  /**
   * Height in rows (`data-mg-rows`); each row is eight steps of an eighth block.
   * @default 5
   */
  rows?: number;
  /**
   * What the chart shows, for screen readers (rendered after the chart as `mg-sr` text): "From
   * 14:02 to 14:14, 47 of 59 tables were migrated." The chart itself is aria-hidden.
   */
  summary: string;
}

/**
 * A block chart: one column per value in eighth blocks `▁▂▃▄▅▆▇█`, several rows high, with a
 * dotted top where a column is empty. Put it in an `AsciiFigure` (a plate with the range in the
 * caption and the first and last time on its axis).
 *
 * js/magik.js draws it into the `pre` from the width it has, so the component renders the `pre`
 * empty and never touches what the script draws: without the script only the summary is there.
 * The script redraws when `values` or `max` change and when the chart is resized; changing `rows`
 * mounts a fresh element, because the script does not watch it.
 *
 * @summary Multi-row chart of values in eighth blocks, drawn by js/magik.js to its width; aria-hidden, with a required text summary.
 * @useWhen A series deserves a figure of its own: progress over time, a count per hour.
 * @alternative Sparkline: the same kind of series in one line of text, next to its figure.
 * @must Load js/magik.js (`import 'magik-design-system'`): it draws the chart; without it only the summary is there.
 * @must Give the chart a `summary` that says what it shows: the chart and its axis are hidden from screen readers.
 * @should Put it in an AsciiFigure with the range in `captionMeta` and the first and last time on its `axis`.
 * @see docs/components.md#block-chart
 * @see docs/guidelines.md#ascii
 * @import import { BlockChart } from 'magik-design-system/react';
 */
export const BlockChart = forwardRef<HTMLPreElement, BlockChartProps>(function BlockChart(props, ref) {
  const { values, max, rows = 5, summary, className, ...rest } = props;
  const initRef = useMagikInit<HTMLPreElement>();
  const mergedRef = useMergedRefs(ref, initRef);
  return (
    <>
      <pre
        // the script does not watch data-mg-rows: a new height mounts a fresh element
        key={rows}
        {...rest}
        ref={mergedRef}
        className={cx('mg-ascii__art', className)}
        data-mg-blockchart={values.join(',')}
        data-mg-max={max}
        data-mg-rows={rows}
        aria-hidden="true"
        // js/magik.js draws the columns into this pre (innerHTML) from its width: React renders no
        // children, so it never touches them
        suppressHydrationWarning
      />
      <p className="mg-sr">{summary}</p>
    </>
  );
});
