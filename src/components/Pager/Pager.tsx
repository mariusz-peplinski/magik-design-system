'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { Button } from '../Button/Button.js';

export interface PagerProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** The page shown, counted from 1. */
  page: number;
  /** Items per page. */
  pageSize: number;
  /** Items in all. */
  total: number;
  /** Called with the page to show when a person presses an arrow. */
  onPageChange?: (page: number) => void;
  /**
   * The accessible name of the ← button.
   * @default 'Previous page'
   */
  previousLabel?: string;
  /**
   * The accessible name of the → button.
   * @default 'Next page'
   */
  nextLabel?: string;
  /**
   * The range between the arrows, in Mono. Defaults to "1–6 of 48" from `page`, `pageSize` and
   * `total`; give your own in the product's language.
   */
  children?: ReactNode;
}

/**
 * A pager: ← and → buttons around the range shown, in Mono ("1–6 of 48"). The arrows are disabled
 * on the first and the last page.
 *
 * @summary ← / → icon buttons around a Mono range ("1–6 of 48"); arrows disable at the ends.
 * @useWhen A table or list is split into pages and the person steps through them.
 * @see docs/components.md#pager
 * @import import { Pager } from 'magik-design-system/react';
 */
export const Pager = forwardRef<HTMLDivElement, PagerProps>(function Pager(props, ref) {
  const {
    page,
    pageSize,
    total,
    onPageChange,
    previousLabel = 'Previous page',
    nextLabel = 'Next page',
    className,
    children,
    ...rest
  } = props;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);
  return (
    <div {...rest} ref={ref} className={cx('mg-pager', className)}>
      <Button size="sm" iconOnly glyph="←" aria-label={previousLabel} disabled={page <= 1} onClick={() => onPageChange?.(page - 1)} />
      <span className="mg-pager__label">{children ?? `${first}–${last} of ${total}`}</span>
      <Button size="sm" iconOnly glyph="→" aria-label={nextLabel} disabled={page >= pages} onClick={() => onPageChange?.(page + 1)} />
    </div>
  );
});
