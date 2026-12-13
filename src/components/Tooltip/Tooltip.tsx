'use client';
import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../internal/cx.js';
import { Kbd } from '../Kbd/Kbd.js';

export interface TooltipProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** What the bubble says: the name of the action, a few words ("Copy link"). */
  label: ReactNode;
  /** The action's keyboard shortcut, shown as key caps after the label, one entry per key: `['L']`. It does not bind the keys. */
  shortcut?: readonly string[];
  /**
   * The side the bubble opens on (`data-mg-side="bottom"` for `bottom`). The script flips a `top`
   * bubble below by itself when it would leave the window.
   * @default 'top'
   */
  side?: 'top' | 'bottom';
  /**
   * The trigger edge the bubble lines up with (`data-mg-align="end"` for `end`). The script aligns a
   * `start` bubble to the end by itself when it would leave the window.
   * @default 'start'
   */
  align?: 'start' | 'end';
  /**
   * The trigger: one focusable element, usually a `Button`. The tooltip adds `aria-describedby`
   * pointing at the bubble, kept with any ids it already has.
   */
  children: ReactElement<{ 'aria-describedby'?: string }>;
}

/**
 * A short label in inverse ink that CSS shows above its trigger on hover and on keyboard focus
 * (`mg-tooltip`). The trigger points at the bubble with `aria-describedby`. js/magik.js hides it
 * on Escape and flips it to the other side or edge when it would leave the window; it writes
 * `data-mg-dismissed`, `data-mg-side` and `data-mg-align` itself, so the tooltip has no open state
 * to control or report.
 *
 * @summary Inverse-ink hint on hover and focus for a control, usually an icon button; Escape hides it.
 * @useWhen An icon-only button or a terse control needs its name or shortcut shown on hover and focus.
 * @alternative Field (its `hint`): help that must always be visible under a field.
 * @must Wrap one focusable trigger, so keyboard users see the bubble on focus.
 * @shouldNot Put anything a person needs to act on in the bubble: it cannot be hovered or clicked.
 * @see docs/components.md#tooltip
 * @import import { Tooltip } from 'magik-design-system/react';
 */
export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(props, ref) {
  const { label, shortcut, side = 'top', align = 'start', className, children, ...rest } = props;
  const bubbleId = useId();
  const trigger = isValidElement(children)
    ? cloneElement(children, {
        'aria-describedby': cx(children.props['aria-describedby'], bubbleId),
      })
    : children;
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('mg-tooltip', className)}
      // rendered only when set: the script adds and removes them when it flips the bubble
      data-mg-side={side === 'bottom' ? 'bottom' : undefined}
      data-mg-align={align === 'end' ? 'end' : undefined}
    >
      {trigger}
      <span className="mg-tooltip__bubble" role="tooltip" id={bubbleId}>
        {label}
        {shortcut?.map((key, i) => (
          <Kbd key={`${key}-${i}`}>{key}</Kbd>
        ))}
      </span>
    </span>
  );
});
