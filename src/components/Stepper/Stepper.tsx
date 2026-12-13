'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../Field/Field.js';

/** Height of a stepper: `md` 34px (default), `sm` 28px, `xs` 24px (inside chips). */
export type StepperSize = 'md' | 'sm' | 'xs';

interface StepperOwnProps {
  /**
   * What the number counts ("Parallel agents"): the group's accessible name, and the input's
   * unless `inputLabel` is given.
   */
  label: string;
  /**
   * The input's accessible name when it should say more than `label`: the unit
   * ("Timeout in seconds", "Copies (times)"), or the plain name when `label` adds a state
   * ("Workers (locked)" on the group, "Workers" on the input).
   */
  inputLabel?: string;
  /**
   * The minus button's accessible name, after the quantity: "Fewer agents", "Shorter timeout".
   * @default 'Decrease'
   */
  decrementLabel?: string;
  /**
   * The plus button's accessible name: "More agents", "Longer timeout".
   * @default 'Increase'
   */
  incrementLabel?: string;
  /**
   * Height: `md` 34px, `sm` 28px, `xs` 24px inside chips.
   * @default 'md'
   */
  size?: StepperSize;
  /**
   * Fit a value of one or two digits (`mg-stepper--narrow`), as in chips. Set any other width
   * with `--mg-stepper-value-w` in `style`.
   * @default false
   */
  narrow?: boolean;
  /** A unit right before the number, such as `×` (× 3). Say the unit in `inputLabel` too. */
  prefix?: string;
  /** A unit right after the number, such as `s` (30 s). Say the unit in `inputLabel` too. */
  suffix?: string;
  /**
   * Disable the buttons and the input. The buttons then carry no `data-mg-step`.
   * @default false
   */
  disabled?: boolean;
  /**
   * Classes for the `mg-stepper` group, the box you lay out. Every other prop, and `ref`, go to
   * the native `<input type="number">`.
   */
  className?: string;
  /** Inline style of the group, like `className`. */
  style?: ComponentPropsWithoutRef<'span'>['style'];
}

export interface StepperProps
  extends StepperOwnProps,
    Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'size' | 'children' | keyof StepperOwnProps> {}

/**
 * Minus, a Mono number input, plus. The number is a native `<input type="number">` with its
 * `min`, `max` and `step`: `value` + `onChange` (controlled) or `defaultValue` (uncontrolled)
 * work as usual, and typing or the arrow keys change it. The buttons carry `data-mg-step`:
 * js/magik.js steps the input within `min`, `max` and `step`, then fires `input` and `change`,
 * so `onChange` runs once per click; do not step the value yourself as well. At `min` or `max`
 * a click does nothing. Without the script the buttons do nothing. Inside a `Field` the input
 * takes the field's id (the visible label points at it), hint and error by itself.
 *
 * @summary Number input with − and + buttons that js/magik.js steps within min/max/step, firing onChange.
 * @useWhen A small whole number a person nudges up or down: parallel agents, retries, a batch size, a timeout.
 * @alternative Range: a value picked by feel (a size, a zoom, a volume) rather than an exact number.
 * @alternative Input `type="number"`: a large number that is typed, not stepped.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it steps the value; without it the buttons do nothing.
 * @must Say the unit of a `prefix` or `suffix` in `inputLabel` too ("Timeout in seconds").
 * @should Use `size="xs"` inside chips.
 * @see docs/components.md#stepper
 * @import import { Stepper } from 'magik-design-system/react';
 */
export const Stepper = forwardRef<HTMLInputElement, StepperProps>(function Stepper(props, ref) {
  const {
    label,
    inputLabel,
    decrementLabel = 'Decrease',
    incrementLabel = 'Increase',
    size = 'md',
    narrow = false,
    prefix,
    suffix,
    disabled = false,
    className,
    style,
    ...rest
  } = props;
  const field = useFieldControl(rest);
  return (
    <span
      className={cx('mg-stepper', size !== 'md' && `mg-stepper--${size}`, narrow && 'mg-stepper--narrow', className)}
      style={style}
      role="group"
      aria-label={label}
    >
      <button
        className="mg-stepper__btn"
        type="button"
        data-mg-step={disabled ? undefined : '-1'}
        aria-label={decrementLabel}
        disabled={disabled}
      >
        −
      </button>
      {prefix !== undefined && (
        <span className="mg-stepper__unit" aria-hidden="true">
          {prefix}
        </span>
      )}
      <input
        {...rest}
        ref={ref}
        className="mg-stepper__value"
        type="number"
        aria-label={inputLabel ?? label}
        disabled={disabled}
        id={field.id}
        aria-describedby={field['aria-describedby']}
        aria-invalid={field['aria-invalid']}
      />
      {suffix !== undefined && (
        <span className="mg-stepper__unit" aria-hidden="true">
          {suffix}
        </span>
      )}
      <button
        className="mg-stepper__btn"
        type="button"
        data-mg-step={disabled ? undefined : '1'}
        aria-label={incrementLabel}
        disabled={disabled}
      >
        +
      </button>
    </span>
  );
});
