'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface KeyValueListProps extends ComponentPropsWithoutRef<'dl'> {
  /**
   * Let long values wrap (`mg-kv--wrap`) instead of being cut with an ellipsis: addresses, lists,
   * sentences. A value still takes at most 62% of the row and the key keeps its leader.
   * @default false
   */
  wrap?: boolean;
  /** `KeyValueItem` elements, one per pair. */
  children?: ReactNode;
}

/**
 * A list of facts about one thing: each key on the left, its value on the right, joined by a
 * dotted leader. Renders `dl.mg-kv` with one `div` per pair. Long values are cut with an ellipsis
 * unless the list has `wrap`.
 *
 * @summary Key–value facts (executor, time, progress) with dotted leaders; values cut or, with `wrap`, wrapped.
 * @useWhen Showing a handful of named facts about one object, in a panel, card or drawer.
 * @alternative ContentTable: several objects compared on the same facts.
 * @should Set a value that is measured (time, percent, size) with `mono` on its item.
 * @should Use `wrap` for values that are addresses, lists or sentences.
 * @see docs/components.md#keyvalue-list
 * @import import { KeyValueList } from 'magik-design-system/react';
 */
export const KeyValueList = forwardRef<HTMLDListElement, KeyValueListProps>(function KeyValueList(props, ref) {
  const { wrap = false, className, children, ...rest } = props;
  return (
    <dl {...rest} ref={ref} className={cx('mg-kv', wrap && 'mg-kv--wrap', className)}>
      {children}
    </dl>
  );
});

export interface KeyValueItemProps extends ComponentPropsWithoutRef<'div'> {
  /** The key (`dt`): what the value is, in Sans ("Executor", "Time"). */
  label: ReactNode;
  /**
   * The value is measured (a time, a percentage, a size): set it in Mono (`mg-mono` on the `dd`).
   * Words and names stay in Sans.
   * @default false
   */
  mono?: boolean;
  /** The value (`dd`). */
  children?: ReactNode;
}

/**
 * One pair of a `KeyValueList`: a `div` holding the key (`dt`) and the value (`dd`).
 *
 * @summary One key and its value in a KeyValueList; `mono` for measured values.
 * @useWhen Each fact of a KeyValueList: a key and its value.
 * @see docs/components.md#keyvalue-list
 * @import import { KeyValueItem } from 'magik-design-system/react';
 */
export const KeyValueItem = forwardRef<HTMLDivElement, KeyValueItemProps>(function KeyValueItem(props, ref) {
  const { label, mono = false, children, ...rest } = props;
  return (
    <div {...rest} ref={ref}>
      <dt>{label}</dt>
      <dd className={mono ? 'mg-mono' : undefined}>{children}</dd>
    </div>
  );
});
