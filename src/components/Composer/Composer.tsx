'use client';
import {
  forwardRef,
  useRef,
  type ComponentPropsWithoutRef,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
import { Button } from '../Button/Button.js';

/** The submit event of the form (React 19 types it as `SubmitEvent`, React 18 as `FormEvent`). */
export type ComposerSubmitEvent = Parameters<NonNullable<ComponentPropsWithoutRef<'form'>['onSubmit']>>[0];

/** Which key sends: `ctrl-enter` (Ctrl or ⌘ + Enter; Enter adds a line) or `enter` (Shift+Enter adds a line). */
export type ComposerSendKey = 'ctrl-enter' | 'enter';

export interface ComposerProps extends Omit<ComponentPropsWithoutRef<'form'>, 'children'> {
  /**
   * The textarea's accessible name (`aria-label`).
   * @default 'Message'
   */
  label?: string;
  /** Placeholder of the textarea: what to write, and how ("Use `backticks` for names."). */
  placeholder?: string;
  /** The text, for a controlled composer; pair it with `onValueChange`. */
  value?: string;
  /** The first text of an uncontrolled composer. */
  defaultValue?: string;
  /** Called with the new text on every change of the textarea. */
  onValueChange?: (value: string) => void;
  /**
   * Rows of the textarea where `field-sizing: content` is not supported (elsewhere it grows with
   * its text).
   * @default 2
   */
  rows?: number;
  /**
   * The key that sends from the textarea. `ctrl-enter`: Ctrl+Enter (or ⌘+Enter) sends and Enter
   * adds a line. `enter`: Enter sends and Shift+Enter adds a line. The send button shows the keys.
   * @default 'ctrl-enter'
   */
  sendKey?: ComposerSendKey;
  /**
   * The send button's label.
   * @default 'Send'
   */
  sendLabel?: ReactNode;
  /**
   * Turn the textarea and the send button off, for example while an answer is being written.
   * @default false
   */
  disabled?: boolean;
  /**
   * Called on submit (the send button, the send key, or Enter in a single-line input of the
   * options row) with the textarea's text. The browser's own submit is prevented when it is set.
   */
  onSend?: (text: string, event: ComposerSubmitEvent) => void;
  /**
   * The options row, before the send button: `--sm` chips and `--xs` controls (a ghost `Button`
   * or a `Menu` with `size="xs"`, selects, steppers, segmented controls).
   */
  options?: ReactNode;
  /** Other attributes and a `ref` for the `<textarea>` (`name`, `maxLength`, `onKeyDown`, …). */
  inputProps?: ComponentPropsWithRef<'textarea'>;
}

/**
 * The prompt box of a chat (`form.mg-composer`): a textarea that grows with its text, an options
 * row and one primary send button that shows its keys. The frame takes the focus ring while the
 * textarea has focus. It is a real form: the send button submits it, and so does the send key in
 * the textarea (Ctrl+Enter by default, where Enter adds a line), which the component handles.
 *
 * Enter in a single-line input of the options row (a stepper value, for example) submits the
 * whole composer: that is the browser's implicit submission, so stop it in that input's `keydown`
 * if it should not send. Props and `ref` go to the `<form>`.
 *
 * @summary Chat prompt box: growing textarea, options row and a primary Send (Ctrl+Enter, or Enter with `sendKey`).
 * @useWhen Writing the next message to a person or an agent, with options for the answer (model, effort, attachments).
 * @alternative Input or Textarea (in a Field): a form field that is not a message.
 * @should Size the options row's controls to fit it: `--sm` chips and `--xs` buttons, selects, steppers and segmented controls.
 * @should Stop Enter in a single-line input of the options row in its `keydown` if it should not send the message.
 * @see docs/components.md#composer
 * @import import { Composer } from 'magik-design-system/react';
 */
export const Composer = forwardRef<HTMLFormElement, ComposerProps>(function Composer(props, ref) {
  const {
    label = 'Message',
    placeholder,
    value,
    defaultValue,
    onValueChange,
    rows = 2,
    sendKey = 'ctrl-enter',
    sendLabel = 'Send',
    disabled = false,
    onSend,
    options,
    inputProps,
    className,
    onSubmit,
    ...rest
  } = props;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { ref: callerInputRef, onKeyDown, onChange, ...textareaProps } = inputProps ?? {};
  const mergedInputRef = useMergedRefs(callerInputRef, inputRef);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    const send = sendKey === 'enter' ? !event.shiftKey : event.ctrlKey || event.metaKey;
    if (!send) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

  const handleSubmit = (event: ComposerSubmitEvent) => {
    onSubmit?.(event);
    if (!onSend) return;
    event.preventDefault();
    onSend(inputRef.current?.value ?? '', event);
  };

  return (
    <form {...rest} ref={ref} className={cx('mg-composer', className)} onSubmit={handleSubmit}>
      <textarea
        {...textareaProps}
        ref={mergedInputRef}
        className="mg-composer__input"
        rows={rows}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled || textareaProps.disabled}
        onChange={(event) => {
          onChange?.(event);
          onValueChange?.(event.target.value);
        }}
        onKeyDown={handleKeyDown}
      />
      <div className="mg-composer__bar">
        {options !== undefined && <div className="mg-composer__options">{options}</div>}
        <Button
          variant="primary"
          size="sm"
          type="submit"
          className="mg-composer__send"
          disabled={disabled}
          shortcut={sendKey === 'enter' ? ['Enter'] : ['Ctrl', 'Enter']}
        >
          {sendLabel}
        </Button>
      </div>
    </form>
  );
});
