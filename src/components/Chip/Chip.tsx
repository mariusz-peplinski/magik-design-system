'use client';
import { forwardRef, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode, type Ref } from 'react';
import { cx } from '../../internal/cx.js';

/** The seven palette colours a chip's tag square can take. */
export type ChipColor = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'violet';
/** Height of a chip: `md` 34px (default), `sm` 28px (as in the composer). */
export type ChipSize = 'md' | 'sm';

interface ChipOwnProps {
  /** The label: what the chip stands for ("database", "Needs review"). Plain text, so it can be cut short with an ellipsis. */
  label: ReactNode;
  /** A short Mono value after the label: a count or a size ("12", "4.2 kB"). */
  meta?: ReactNode;
  /**
   * The palette colour of the tag square. Without it the square is the neutral grey.
   */
  color?: ChipColor;
  /**
   * Height: `md` 34px, `sm` 28px, as in the composer.
   * @default 'md'
   */
  size?: ChipSize;
  /**
   * Grey the chip out (never dashed). On a toggle chip this disables the button; on a chip with
   * controls it sets `aria-disabled="true"`, which greys the inert parts only: a remove button
   * or a control inside keeps working unless you disable it too.
   * @default false
   */
  disabled?: boolean;
}

/** Props of a chip with inline controls or a remove button (no `pressed`): a `<span>`. */
export type ChipAsSpanProps = ChipOwnProps &
  Omit<ComponentPropsWithoutRef<'span'>, keyof ChipOwnProps | 'children'> & {
    /** Render a toggle button instead. Omit for a chip with controls. */
    pressed?: undefined;
    /**
     * Show the remove `×` at the end and call this when it is clicked. Remove the chip from your
     * list in it.
     */
    onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * The remove button's accessible name. Defaults to "Remove <label>" when `label` is a string.
     */
    removeLabel?: string;
    /**
     * Inline controls after the label, at the extra-small size: `Select size="xs"`,
     * `Stepper size="xs"` or `Button size="xs"`, each with its own `aria-label`.
     */
    children?: ReactNode;
  };

/** Props of a toggle chip (`pressed` given): a `<button aria-pressed>`. */
export type ChipAsToggleProps = ChipOwnProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof ChipOwnProps | 'children'> & {
    /**
     * Make the chip a toggle button and say whether it is on (`aria-pressed`). Flip it in
     * `onClick`: the chip keeps no state of its own.
     */
    pressed: boolean;
  };

export type ChipProps = ChipAsSpanProps | ChipAsToggleProps;

/**
 * A 34px framed item in a row of choices: a tag square in a palette colour, a label, an
 * optional Mono meta value, and either inline controls at the extra-small size or a remove `×`.
 * With `pressed` it renders a toggle button instead, as in a row of filters.
 *
 * Disabled is grey, never dashed. On a chip with controls, `disabled` sets `aria-disabled`, and
 * only the inert parts show the not-allowed cursor; controls that still work keep theirs.
 *
 * @summary Framed item with a palette tag square, label and meta; with controls or a remove ×, or a toggle with `pressed`.
 * @useWhen A row of attached items (files, tables, context) that can be removed or tuned in place.
 * @useWhen A row of filters that toggle on and off (`pressed`).
 * @alternative Tag: a static label in a palette colour, not a control.
 * @alternative Checkbox: an option in a form, not a row of filters.
 * @should Put controls inside a chip at the extra-small size: `Select size="xs"`, `Stepper size="xs"`, `Button size="xs"`.
 * @see docs/components.md#chip
 * @import import { Chip } from 'magik-design-system/react';
 */
export const Chip = forwardRef<HTMLSpanElement | HTMLButtonElement, ChipProps>(function Chip(props, ref) {
  const { label, meta, color, size = 'md', disabled = false, className, ...rest } = props;
  const classes = cx('mg-chip', size !== 'md' && `mg-chip--${size}`, color && `mg-chip--${color}`, className);
  const parts = (
    <>
      <span className="mg-chip__tag" aria-hidden="true" />
      <span className="mg-chip__label">{label}</span>
      {meta != null && meta !== false && <span className="mg-chip__meta">{meta}</span>}
    </>
  );

  if (rest.pressed !== undefined) {
    const { pressed, type = 'button', ...button } = rest as Omit<ChipAsToggleProps, keyof ChipOwnProps | 'className'>;
    return (
      <button
        {...button}
        ref={ref as Ref<HTMLButtonElement>}
        type={type}
        className={classes}
        aria-pressed={pressed}
        disabled={disabled}
      >
        {parts}
      </button>
    );
  }

  const { pressed: _pressed, onRemove, removeLabel, children, ...span } = rest as Omit<ChipAsSpanProps, keyof ChipOwnProps | 'className'>;
  return (
    <span
      {...span}
      ref={ref as Ref<HTMLSpanElement>}
      className={classes}
      aria-disabled={disabled ? true : span['aria-disabled']}
    >
      {parts}
      {children}
      {onRemove && (
        <button
          className="mg-chip__remove"
          type="button"
          aria-label={removeLabel ?? (typeof label === 'string' ? `Remove ${label}` : 'Remove')}
          onClick={onRemove}
        >
          ×
        </button>
      )}
    </span>
  );
});
