'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';

/** The kind of toast: each adds a glyph in its colour (`✓`, `!`, `×`, `i`). Leave it out for plain text. */
export type ToastTone = 'ok' | 'warn' | 'error' | 'info';

/** Options of `toast()`. */
export interface ToastOptions {
  /** Adds the tone's glyph in its colour. Leave it out for a plain line of text. */
  tone?: ToastTone;
  /** Milliseconds before it leaves; `0` keeps it until `dismiss()`. Default 4000. */
  timeout?: number;
  /** Most toasts shown at once; older ones are removed. Default 3. */
  max?: number;
}

/** What `toast()` returns: the toast's element and a way to remove it early. */
export interface ToastHandle {
  /** The `.mg-toast` element js/magik.js created. */
  el: HTMLElement;
  /** Removes the toast (with its exit fade). */
  dismiss(): void;
}

/**
 * Shows a toast: a raised line of text, bottom right, gone after 4 s. js/magik.js creates it in
 * the live region (`ToastRegion`, or one it adds to the page), so screen readers announce it.
 * Call it from an event handler or an effect, never during render. Returns `null` when
 * js/magik.js is not loaded (or on the server), so the call is always safe.
 *
 * @example
 * <Button onClick={() => { copy(link); toast('Link to GŻ-412 copied.', 'ok'); }}>Copy link</Button>
 *
 * @summary Show a toast (bottom right, gone after 4 s) through js/magik.js; typed, SSR-safe.
 * @useWhen A short message about something that just happened (copied, saved, sent), from an event handler.
 * @see docs/components.md#toast
 * @import import { toast } from 'magik-design-system/react';
 */
export function toast(message: string, options?: ToastOptions | ToastTone): ToastHandle | null {
  if (typeof window === 'undefined') return null;
  return window.Magik?.toast(message, options) ?? null;
}

/** Native `div` attributes; the region takes no children. */
export type ToastRegionProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

/**
 * The live region that toasts appear in, bottom right (`mg-toasts`, `role="status"`). js/magik.js
 * fills it: call `toast()` to show one. Mount it once, near the root of the app, so the region is
 * in the page before the first message and screen readers announce that one too; without it the
 * script adds a region of its own on the first toast.
 *
 * The region has no children of its own: the script adds and removes the toasts, and drops the
 * oldest past `max`, so React must not render toasts into it.
 *
 * `toast` is a function from the same entry point: `import { ToastRegion, toast } from
 * 'magik-design-system/react';` (the import lines of the examples below list components only).
 *
 * @summary The bottom-right live region that `toast()` fills; mount once near the app root.
 * @useWhen An app shows toasts with `toast()`: mount it once at the root.
 * @alternative Alert: a message that stays in place, with actions.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it creates and removes the toasts.
 * @see docs/components.md#toast
 * @import import { ToastRegion, toast } from 'magik-design-system/react';
 */
export const ToastRegion = forwardRef<HTMLDivElement, ToastRegionProps>(function ToastRegion(props, ref) {
  const { className, ...rest } = props;
  return <div {...rest} ref={ref} className={cx('mg-toasts', className)} role="status" aria-live="polite" />;
});
