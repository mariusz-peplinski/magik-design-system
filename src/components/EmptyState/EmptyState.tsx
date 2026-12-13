'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';

export interface EmptyStateProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** The one sentence that says why the view is empty ("No runs in this view yet."). */
  children: ReactNode;
  /** The one action that fills or widens the view: a `Button` with `size="sm"`. */
  action?: ReactNode;
}

/**
 * The empty state of a view: a dashed plate with a quiet figure (settling dust over a flat line),
 * one sentence and one action. It is the one plate an app screen gets.
 *
 * js/magik.js draws the figure into its `pre` from the width it has and owns it, so the component
 * renders the `pre` empty and never touches what the script draws; without the script the
 * sentence and the action are still there. The figure is decoration (`aria-hidden`).
 *
 * @summary Dashed plate for an empty view: quiet ASCII figure, one sentence, one action.
 * @useWhen A list, table or view has nothing to show yet, or a filter left nothing.
 * @alternative AsciiFigure: a figure that shows something, rather than nothing.
 * @must Say in one sentence why the view is empty, and offer at most one action.
 * @should Load js/magik.js (`import 'magik-design-system'`): it draws the figure; without it the plate has only the sentence and the action.
 * @shouldNot Put a second plate or a field on the same app screen: the empty state is the one plate.
 * @see docs/components.md#empty-state
 * @see docs/ascii.md#when-to-use-it
 * @import import { EmptyState } from 'magik-design-system/react';
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(props, ref) {
  const { action, className, children, ...rest } = props;
  const initRef = useMagikInit<HTMLDivElement>();
  const mergedRef = useMergedRefs(ref, initRef);
  return (
    <div {...rest} ref={mergedRef} className={cx('mg-empty', className)}>
      {/* js/magik.js draws the figure into this pre (innerHTML): React renders no children */}
      <pre className="mg-ascii__art mg-empty__art" data-mg-ascii="plate" aria-hidden="true" suppressHydrationWarning />
      <p className="mg-empty__text">{children}</p>
      {action}
    </div>
  );
});
