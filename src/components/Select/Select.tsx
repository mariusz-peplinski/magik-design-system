'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';

/** Height of a select: `md` 36px (default), `sm` 30px, `xs` 24px (inside chips). */
export type SelectSize = 'md' | 'sm' | 'xs';

export interface SelectProps extends Omit<ComponentPropsWithoutRef<'select'>, 'size'> {
  /**
   * Height: `md` 36px, `sm` 30px for sorting and toolbars (as wide as its text), `xs` 24px
   * inside chips. Replaces the native `size` attribute (rows shown); a Select is always a
   * drop-down.
   * @default 'md'
   */
  size?: SelectSize;
  /**
   * Classes for the wrapper that draws the chevron (`mg-select`), the box you lay out. Every
   * other prop, and `ref`, go to the native `<select>`.
   */
  className?: string;
  /** Inline style of the wrapper, like `className`. */
  style?: ComponentPropsWithoutRef<'div'>['style'];
  /** The `<option>` (and `<optgroup>`) elements. */
  children?: ReactNode;
}

/**
 * A native drop-down, filled like `Input`, with a CSS chevron drawn by its wrapper. It is a
 * real `<select>`: the keyboard, `value` and `onChange` (controlled) or `defaultValue`
 * (uncontrolled) work as usual. Inside a `Field` it takes the field's id, hint and error by
 * itself; without one, give it `aria-label`.
 *
 * The wrapper is a `<div>`, or a `<span>` at `size="xs"`, so it can sit inside a chip.
 *
 * @summary Native drop-down with the CSS chevron; wrap it in Field, or give it aria-label inside a chip.
 * @useWhen A person picks one value from a short fixed list: an executor, a sort order, a model.
 * @alternative Radio (in a Fieldset): a few choices that should all stay visible.
 * @alternative SegmentedControl: switching between a few views.
 * @alternative Menu: actions, not a value.
 * @should Use `size="xs"` only inside a chip.
 * @see docs/components.md#select-and-textarea
 * @see docs/components.md#chip
 * @import import { Select } from 'magik-design-system/react';
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(props, ref) {
  const { size = 'md', className, style, children, ...rest } = props;
  const field = useFieldControl(rest);
  const Wrapper = size === 'xs' ? 'span' : 'div';
  return (
    <Wrapper className={cx('mg-select', size !== 'md' && `mg-select--${size}`, className)} style={style}>
      <select
        {...rest}
        ref={ref}
        className={cx('mg-input', size !== 'md' && `mg-input--${size}`)}
        id={field.id}
        aria-describedby={field['aria-describedby']}
        aria-invalid={field['aria-invalid']}
      >
        {children}
      </select>
    </Wrapper>
  );
});
