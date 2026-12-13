'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface PlateProps extends ComponentPropsWithoutRef<'div'> {
  /** The label notched into the top edge: a word or two, in Sans capitals ("entry"). */
  label: ReactNode;
  /** A Mono note after the label, such as an ID ("GŻ-412"). */
  meta?: ReactNode;
  /** What the plate frames: values, a short record, a figure. */
  children?: ReactNode;
}

/**
 * A plate: a framed box with its label notched into the top edge (`──┤ LABEL ├──`). The notch
 * masks the border with the surface colour of the layer the plate sits on, which the layer
 * classes set (`--mg-plate-bg`).
 *
 * @summary Framed box with its label notched into the top edge, for a short record or a few values.
 * @useWhen A short record or a few values deserve a frame and a name: an entry, a run, a parameter set.
 * @alternative AsciiFigure: a framed figure of ASCII art (`plate`).
 * @alternative SectionRule: a heading that opens a section, without a frame.
 * @see docs/components.md#plate
 * @import import { Plate } from 'magik-design-system/react';
 */
export const Plate = forwardRef<HTMLDivElement, PlateProps>(function Plate(props, ref) {
  const { label, meta, className, children, ...rest } = props;
  return (
    <div {...rest} ref={ref} className={cx('mg-plate', className)}>
      <span className="mg-plate__label">
        {label}
        {meta !== undefined && <span className="mg-plate__meta">{' '}{meta}</span>}
      </span>
      {children}
    </div>
  );
});
