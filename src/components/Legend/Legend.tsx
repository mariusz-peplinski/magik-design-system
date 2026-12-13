'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import type { CharacterBarColor } from '../CharacterBar/CharacterBar.js';

export interface LegendProps extends ComponentPropsWithoutRef<'ul'> {
  /** `LegendItem` elements, one per segment, in the bar's order. */
  children?: ReactNode;
}

/**
 * A legend: the key of a stacked character bar or a chart. Each item is a swatch glyph in the
 * segment's colour, the name of the segment and its value, so a segment is never told by colour
 * alone. Its items follow the bar's `colors`, in the same order.
 *
 * @summary Key of a segmented CharacterBar: square swatch in the segment's colour, name and value.
 * @useWhen A CharacterBar has segments, or a chart has series, that need names.
 * @must Name every segment in words: the swatch is aria-hidden and colour alone carries nothing.
 * @see docs/components.md#legend
 * @see docs/ascii.md#colour
 * @import import { Legend } from 'magik-design-system/react';
 */
export const Legend = forwardRef<HTMLUListElement, LegendProps>(function Legend(props, ref) {
  const { className, children, ...rest } = props;
  return (
    <ul {...rest} ref={ref} className={cx('mg-legend', className)}>
      {children}
    </ul>
  );
});

export interface LegendItemProps extends Omit<ComponentPropsWithoutRef<'li'>, 'color' | 'value'> {
  /** The segment's colour, as in the bar's `colors`: a palette name, `ink` or `mute`. */
  color: CharacterBarColor;
  /**
   * The swatch: `▪` for a done or filled segment, `▫` for a planned one, as the bar draws them.
   * @default '▪'
   */
  glyph?: '▪' | '▫';
  /** The segment's value, in Mono after its name ("0:29", "12%"). */
  value?: ReactNode;
  /** The segment's name ("backup"). */
  children?: ReactNode;
}

/**
 * One entry of a `Legend`: the swatch in the segment's colour, its name and its value.
 *
 * @summary One legend entry: coloured square swatch, name, value.
 * @useWhen Each segment of a stacked CharacterBar needs its key: swatch, name, value.
 * @see docs/components.md#legend
 * @import import { LegendItem } from 'magik-design-system/react';
 */
export const LegendItem = forwardRef<HTMLLIElement, LegendItemProps>(function LegendItem(props, ref) {
  const { color, glyph = '▪', value, className, children, ...rest } = props;
  return (
    <li {...rest} ref={ref} className={cx('mg-legend__item', className)}>
      <span className={`mg-legend__swatch mg-legend__swatch--${color}`} aria-hidden="true">
        {glyph}
      </span>
      {children}
      {value !== undefined && (
        <>
          {' '}
          <span className="mg-legend__value">{value}</span>
        </>
      )}
    </li>
  );
});
