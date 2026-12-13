'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';

export interface RangeProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'size' | 'children'> {}

/**
 * A native slider for a value picked by feel: a size, a zoom, a volume. A 1px track and an ink
 * thumb, with no fill and no accent. It is a real `<input type="range">`: the arrow keys, Home
 * and End move it, and `value` + `onChange` (controlled) or `defaultValue` (uncontrolled) work as
 * usual (`onChange` runs on every move). js/magik.js does nothing to it.
 *
 * When the number matters, put a Mono readout or a Stepper next to it and keep the two in step
 * from your code (the Stepper beside the `Field`, not inside it: both would take the field's id).
 * Inside a `Field` it takes the field's label; without one, give it `aria-label`.
 *
 * @summary Native slider (input type="range") for a value picked by feel; 1px track, ink thumb, no fill.
 * @useWhen A value is picked by feel and seen at once: a sample size, a zoom, a volume.
 * @alternative Stepper: an exact small number.
 * @must Give the slider an `aria-label` or a label (a Field).
 * @should Put a Mono readout or a Stepper next to it when the number matters, and keep the two in step from your code.
 * @see docs/components.md#range
 * @import import { Range } from 'magik-design-system/react';
 */
export const Range = forwardRef<HTMLInputElement, RangeProps>(function Range(props, ref) {
  const { className, ...rest } = props;
  const field = useFieldControl(rest);
  return (
    <input
      {...rest}
      ref={ref}
      type="range"
      className={cx('mg-range', className)}
      id={field.id}
      aria-describedby={field['aria-describedby']}
      aria-invalid={field['aria-invalid']}
    />
  );
});
