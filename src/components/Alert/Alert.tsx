'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

/** The kind of message: `info`, `ok` (done), `warn` (warning) or `error`. */
export type AlertTone = 'info' | 'ok' | 'warn' | 'error';

const ALERT_GLYPH: Record<AlertTone, string> = { info: 'i', ok: '✓', warn: '!', error: '×' };
const ALERT_LABEL: Record<AlertTone, string> = { info: 'Info', ok: 'Done', warn: 'Warning', error: 'Error' };

export interface AlertProps extends Omit<ComponentPropsWithoutRef<'div'>, 'role'> {
  /**
   * The kind of message. It picks the colour, the glyph in the outlined square (`i`, `✓`, `!`,
   * `×`) and the default key word.
   * @default 'info'
   */
  tone?: AlertTone;
  /**
   * The key word before the message, in small capitals: "Info", "Done", "Warning", "Error" by
   * default. Give your own in the product's language.
   */
  label?: ReactNode;
  /**
   * Small buttons (`size="sm"`) at the end of the row, below the message on narrow screens:
   * "Retry", "Dismiss".
   */
  actions?: ReactNode;
  /**
   * `status` for information; `alert` only for an error that needs attention now, as screen
   * readers interrupt for it. Defaults to `alert` for `tone="error"`, `status` otherwise.
   */
  role?: 'status' | 'alert';
  /** The message: one sentence that says what happened and what is still fine. */
  children?: ReactNode;
}

/**
 * An alert: a row with a glyph in an outlined square, a key word, the message and optional
 * actions, divided from the next by lines. Stack several in an `AlertList`. The glyph and the key
 * word carry the meaning, so it reads without colour.
 *
 * @summary Message row: glyph in a square, key word, message, optional actions; role="alert" only for urgent errors.
 * @useWhen Telling the person about something that happened or needs them, in place: a failed export, a rate limit, a new version.
 * @avoidWhen Confirming an action that just succeeded and needs nothing more: use a toast.
 * @alternative toast: a short confirmation that leaves by itself, bottom right.
 * @alternative Status: the state of one run or task, inline.
 * @must Use `role="status"` for information and `role="alert"` only for errors that need attention now.
 * @should Keep actions to small buttons at the end of the row.
 * @see docs/components.md#alerts
 * @import import { Alert } from 'magik-design-system/react';
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  const { tone = 'info', label, actions, role = tone === 'error' ? 'alert' : 'status', className, children, ...rest } = props;
  return (
    <div {...rest} ref={ref} className={cx('mg-alert', `mg-alert--${tone}`, className)} role={role}>
      <span className="mg-alert__glyph" aria-hidden="true">
        {ALERT_GLYPH[tone]}
      </span>
      <p className="mg-alert__body">
        <span className="mg-alert__key">{label ?? ALERT_LABEL[tone]}</span>
        {children}
      </p>
      {actions !== undefined && <div className="mg-alert__actions">{actions}</div>}
    </div>
  );
});

export interface AlertListProps extends ComponentPropsWithoutRef<'div'> {
  /** `Alert` elements. */
  children?: ReactNode;
}

/**
 * A stack of `Alert` rows, divided by lines.
 *
 * @summary Stack of Alert rows, divided by lines.
 * @useWhen Several alerts show at once: one stack, divided by lines.
 * @see docs/components.md#alerts
 * @import import { AlertList } from 'magik-design-system/react';
 */
export const AlertList = forwardRef<HTMLDivElement, AlertListProps>(function AlertList(props, ref) {
  const { className, children, ...rest } = props;
  return (
    <div {...rest} ref={ref} className={cx('mg-alerts', className)}>
      {children}
    </div>
  );
});
