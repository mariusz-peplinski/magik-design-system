'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';

export interface TextareaProps extends ComponentPropsWithoutRef<'textarea'> {
  /**
   * Set the text in Mono at the Mono size, for JSON, logs and other code (`mg-input--mono`).
   * @default false
   */
  mono?: boolean;
  /**
   * A sample field: the text is the thing on show, a type tester or a heading preview, in the
   * ornament face at 40px by default (`mg-input--sample`). Set `--mg-sample-font`,
   * `--mg-sample-size` and `--mg-sample-leading` on it or on an ancestor to change the face and
   * the size; label it, since the big text is content, not a label.
   * @default false
   */
  sample?: boolean;
}

/**
 * A text field of several lines, filled like `Input`, at least 96px tall and resizable
 * vertically. It is a native `<textarea>`: `value` and `onChange` or `defaultValue` work as
 * usual. Inside a `Field` it takes the field's id, hint and error by itself; without one, give
 * it `aria-label`.
 *
 * @summary Multi-line text field (native textarea); wrap it in Field for its label.
 * @useWhen A person writes more than a line: a note, a description, parameters as JSON.
 * @alternative Input: a one-line value.
 * @alternative Composer: the message box of a chat.
 * @should Use `mono` for JSON and other code.
 * @see docs/components.md#select-and-textarea
 * @see docs/components.md#inputs-and-field-states
 * @import import { Textarea } from 'magik-design-system/react';
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const { mono = false, sample = false, className, ...rest } = props;
  const field = useFieldControl(rest);
  return (
    <textarea
      {...rest}
      ref={ref}
      className={cx('mg-input', 'mg-input--textarea', mono && 'mg-input--mono', sample && 'mg-input--sample', className)}
      id={field.id}
      aria-describedby={field['aria-describedby']}
      aria-invalid={field['aria-invalid']}
    />
  );
});
