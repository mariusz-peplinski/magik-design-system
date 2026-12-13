'use client';
import { createContext, forwardRef, useContext, useId, type AriaAttributes, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

interface FieldContextValue {
  /** The control's id: the label's `for`. */
  id: string;
  /** Ids of the hint and the error, for the control's `aria-describedby`. */
  describedBy: string | undefined;
  /** The field shows an error: the control takes `aria-invalid="true"`. */
  invalid: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

interface FieldControlProps {
  /** The control's own id; inside a `Field` it wins over the field's generated one. */
  id?: string | undefined;
  /** The control's own descriptions; inside a `Field` they follow the hint and the error. */
  'aria-describedby'?: string | undefined;
  /** The control's own invalid state; inside a `Field` it wins over the field's `error`. */
  'aria-invalid'?: AriaAttributes['aria-invalid'];
}

/**
 * Internal (not exported from the package): the `id`, `aria-describedby` and `aria-invalid` a
 * control takes inside a `Field`. The control's own props win; describedby ids are joined.
 * Outside a Field it returns the props unchanged.
 */
export function useFieldControl(props: FieldControlProps): FieldControlProps {
  const field = useContext(FieldContext);
  if (!field) return { id: props.id, 'aria-describedby': props['aria-describedby'], 'aria-invalid': props['aria-invalid'] };
  const describedBy = [field.describedBy, props['aria-describedby']].filter(Boolean).join(' ');
  return {
    id: props.id ?? field.id,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': props['aria-invalid'] ?? (field.invalid ? true : undefined),
  };
}

export interface FieldProps extends ComponentPropsWithoutRef<'div'> {
  /** The visible label above the control, in Sans: what to enter ("Task name"). */
  label: ReactNode;
  /** A hint under the control, in muted text: what the value is for or what format it takes. */
  hint?: ReactNode;
  /**
   * The error under the control, in danger red. The control gets `aria-invalid="true"` and the
   * component adds the `×` glyph; start the text with a word that names the state ("Error: the
   * address needs a domain"), so the error never rests on colour alone.
   */
  error?: ReactNode;
  /**
   * The control's id, which the label points at. By default an id is generated and passed to the
   * `Input`, `Textarea`, `Select`, `Range` or `Stepper` inside. Set it here, not on the control; for a
   * control of your own, set the same id on it.
   */
  controlId?: string;
  /**
   * One control: `Input`, `Textarea`, `Select`, `Range` or `Stepper`. Each of them takes the
   * field's id, so a second one inside the same field would repeat it: a `Stepper` that mirrors a
   * `Range` goes beside the field, with its own `label`.
   */
  children?: ReactNode;
}

/**
 * A form field: a label, one control and an optional hint or error, stacked. It wires the label
 * to the control (`for` and `id`) and the hint and error to it (`aria-describedby`), and marks
 * the control invalid while there is an error. Inputs are filled with a stronger bottom edge;
 * errors add a red edge and a red hint with `×`; disabled is dashed.
 *
 * @summary Label + control + hint or error, wired for screen readers; wrap every Input, Textarea or Select in one.
 * @useWhen A form control needs a visible label, and maybe a hint or an error.
 * @avoidWhen The control has no visible label by design (a search field, a select inside a chip): give the control `aria-label` instead.
 * @alternative Fieldset: a group of checkboxes or radios under one legend.
 * @must Show an error as `error` (red hint with `×` and a word, plus `aria-invalid`), never as colour alone.
 * @see docs/components.md#inputs-and-field-states
 * @see docs/guidelines.md#colour
 * @import import { Field } from 'magik-design-system/react';
 */
export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(props, ref) {
  const { label, hint, error, controlId, className, children, ...rest } = props;
  const generated = useId();
  const id = controlId ?? generated;
  const hintId = hint != null && hint !== false ? `${id}-hint` : undefined;
  const errorId = error != null && error !== false ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div {...rest} ref={ref} className={cx('mg-field', className)}>
      <label className="mg-label" htmlFor={id}>
        {label}
      </label>
      <FieldContext.Provider value={{ id, describedBy, invalid: errorId !== undefined }}>{children}</FieldContext.Provider>
      {hintId && (
        <p className="mg-hint" id={hintId}>
          {hint}
        </p>
      )}
      {errorId && (
        <p className="mg-hint mg-hint--error" id={errorId}>
          <span className="mg-mono" aria-hidden="true">
            ×
          </span>{' '}
          {error}
        </p>
      )}
    </div>
  );
});
