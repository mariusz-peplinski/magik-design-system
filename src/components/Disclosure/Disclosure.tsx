'use client';
import { forwardRef, useRef, type ComponentPropsWithoutRef, type ReactNode, type ToggleEvent } from 'react';
import { cx } from '../../internal/cx.js';

export interface DisclosureProps extends Omit<ComponentPropsWithoutRef<'details'>, 'open' | 'children'> {
  /** The summary line that opens and closes it: what is folded away ("Tool calls", "Raw output"). */
  summary: ReactNode;
  /** A count or a duration on the right of the summary (`mg-disclosure__meta`): `"3 · 4.2 s"`, `"212 lines"`. */
  meta?: ReactNode;
  /**
   * Whether it is open, when your code keeps that state. A person's toggle is reported through
   * `onOpenChange`; if you do not take it into `open`, it is put back. Leave it undefined (and use
   * `defaultOpen`) to let the element keep its own state.
   */
  open?: boolean;
  /**
   * Whether it starts open, when `open` is not given.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called when a person opens or closes it (the native `toggle` event), not when `open` changes it. */
  onOpenChange?: (open: boolean) => void;
  /** The folded content (`mg-disclosure__body`): a run log, a table, a paragraph. */
  children?: ReactNode;
}

/**
 * A native `<details class="mg-disclosure">` that folds away a log or a secondary detail. It works
 * without the script: the summary toggles it with a click, Enter or Space, and the CSS chevron
 * turns down when it is open.
 *
 * @summary Native details/summary that folds away a log or detail; a meta count or duration on the right.
 * @useWhen Secondary detail (tool calls, raw output, a long log) would crowd the view but must stay one click away.
 * @alternative Tabs: switching between sibling views of the same size.
 * @alternative Dialog: content that needs a decision before going on.
 * @see docs/components.md#disclosure
 * @import import { Disclosure } from 'magik-design-system/react';
 */
export const Disclosure = forwardRef<HTMLDetailsElement, DisclosureProps>(function Disclosure(props, ref) {
  const { summary, meta, open, defaultOpen = false, onOpenChange, onToggle, className, children, ...rest } = props;
  // the latest props, for the toggle handler
  const openRef = useRef(open);
  openRef.current = open;
  const changeRef = useRef(onOpenChange);
  changeRef.current = onOpenChange;
  // the state the element was last known to have; the first value is rendered once, uncontrolled
  const initial = useRef(open ?? defaultOpen).current;
  const lastRef = useRef(initial);

  const handleToggle = (e: ToggleEvent<HTMLDetailsElement>) => {
    onToggle?.(e);
    const el = e.currentTarget;
    const now = el.open;
    if (now === lastRef.current) return;
    lastRef.current = now;
    if (openRef.current === now) return; // the `open` prop asked for it
    changeRef.current?.(now);
    if (openRef.current === undefined) return;
    // controlled: once the parent has had its render, put back a change it did not take
    setTimeout(() => {
      const wanted = openRef.current;
      if (wanted !== undefined && el.open !== wanted) {
        lastRef.current = wanted;
        el.open = wanted;
      }
    }, 0);
  };

  return (
    <details
      {...rest}
      ref={ref}
      className={cx('mg-disclosure', className)}
      open={open ?? initial}
      onToggle={handleToggle}
    >
      <summary className="mg-disclosure__summary">
        {summary}
        {meta !== undefined && <span className="mg-disclosure__meta">{meta}</span>}
      </summary>
      <div className="mg-disclosure__body">{children}</div>
    </details>
  );
});
