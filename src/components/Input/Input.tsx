'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';

/** Height of an input: `md` 36px (default), `sm` 30px, `xs` 24px (inside chips). */
export type InputSize = 'md' | 'sm' | 'xs';

export interface InputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'size'> {
  /**
   * Height: `md` 36px, `sm` 30px for filters and toolbars, `xs` 24px inside chips. Replaces the
   * native `size` attribute (width in characters); set a width with layout instead.
   * @default 'md'
   */
  size?: InputSize;
  /**
   * Set the value in Mono at the Mono size, for commands, paths, IDs and JSON
   * (`mg-input--mono`).
   * @default false
   */
  mono?: boolean;
  /**
   * A sample field: the text is the thing on show, in the ornament face at 40px by default
   * (`mg-input--sample`). Set `--mg-sample-font`, `--mg-sample-size` and `--mg-sample-leading`
   * on it or on an ancestor to change the face and the size.
   * @default false
   */
  sample?: boolean;
}

/**
 * A one-line text field: filled, with a stronger bottom edge. It is a native `<input>`, so
 * `value` and `onChange` (controlled) or `defaultValue` (uncontrolled) work as usual. Inside a
 * `Field` it takes the field's id, hint and error by itself; without one, give it `aria-label`.
 * `aria-invalid="true"` draws the red edge, `disabled` the dashed one.
 *
 * @summary One-line text field (native input); wrap it in Field for its label, hint and error.
 * @useWhen A person types a short value: a name, an address, a filter, a command.
 * @alternative Textarea: text of several lines.
 * @alternative Select: a choice from a fixed list.
 * @alternative Search: a search field with a key hint.
 * @alternative Stepper: a small whole number stepped up and down.
 * @should Use `mono` for commands, paths, IDs and JSON.
 * @see docs/components.md#inputs-and-field-states
 * @import import { Input } from 'magik-design-system/react';
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const { size = 'md', mono = false, sample = false, type = 'text', className, ...rest } = props;
  const field = useFieldControl(rest);
  return (
    <input
      {...rest}
      ref={ref}
      type={type}
      className={cx(
        'mg-input',
        size !== 'md' && `mg-input--${size}`,
        mono && 'mg-input--mono',
        sample && 'mg-input--sample',
        className,
      )}
      id={field.id}
      aria-describedby={field['aria-describedby']}
      aria-invalid={field['aria-invalid']}
    />
  );
});
