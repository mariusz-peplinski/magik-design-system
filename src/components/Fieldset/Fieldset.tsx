'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface FieldsetProps extends ComponentPropsWithoutRef<'fieldset'> {
  /** The question the group answers, as its legend ("When the run fails"). It names the group. */
  legend: ReactNode;
  /** The `Radio` or `Checkbox` elements of the group. */
  children?: ReactNode;
}

/**
 * A native `<fieldset>` with a legend in the label style: groups radios (or checkboxes) under
 * one question, and screen readers announce the legend with each choice. `disabled` on it
 * disables every control inside.
 *
 * @summary Groups Radio (or Checkbox) controls under a legend that names the question.
 * @useWhen Radios that answer one question, or checkboxes that belong together.
 * @alternative Field: one control with its label, hint and error.
 * @must Group radios in a Fieldset with a legend.
 * @see docs/components.md#radio
 * @import import { Fieldset } from 'magik-design-system/react';
 */
export const Fieldset = forwardRef<HTMLFieldSetElement, FieldsetProps>(function Fieldset(props, ref) {
  const { legend, className, children, ...rest } = props;
  return (
    <fieldset {...rest} ref={ref} className={cx('mg-fieldset', className)}>
      <legend className="mg-label">{legend}</legend>
      {children}
    </fieldset>
  );
});
