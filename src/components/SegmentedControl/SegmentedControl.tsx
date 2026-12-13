'use client';
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';

/** Height of a segmented control: `md` 34px (default), `sm` 28px, `xs` 24px. */
export type SegmentedControlSize = 'md' | 'sm' | 'xs';

interface SegmentedControlContextValue {
  name: string;
  value: string | undefined;
  select: (value: string) => void;
}
const SegmentedControlContext = createContext<SegmentedControlContextValue | null>(null);

export interface SegmentedControlProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange' | 'children'> {
  /** The group's accessible name (`aria-label` on the `role="radiogroup"` frame): what is chosen, such as "Range". */
  label: string;
  /**
   * Height: `md` 34px, `sm` 28px, `xs` 24px (the composer's options row, dense toolbars).
   * @default 'md'
   */
  size?: SegmentedControlSize;
  /** The chosen segment's `value`, for a controlled group. Use with `onValueChange`. */
  value?: string;
  /** The segment chosen at first, for an uncontrolled group. */
  defaultValue?: string;
  /** Called with the new value when a person chooses a segment (click, arrow keys). */
  onValueChange?: (value: string) => void;
  /** The radios' `name`, for a form. Defaults to a generated one. */
  name?: string;
  /** `Segment` elements. */
  children?: ReactNode;
}

/**
 * A segmented control: radios in a frame, for choosing one of a few short options in place. The
 * selection belongs to React (`value` and `onValueChange`, or `defaultValue`); the native radios
 * give it the keyboard (arrow keys move and choose, disabled segments are skipped).
 *
 * js/magik.js adds one sliding box that moves to the chosen segment; without the script the chosen
 * segment is boxed in place. The component calls `Magik.refresh` after every change of the value,
 * so the box also follows a value set from outside (a store, a reset button).
 *
 * @summary A few short options in a frame (radios), one chosen; the script slides a box to the choice.
 * @useWhen Switching a view, range or mode among a few short options that fit in one row: Day / Week / Month, List / Board.
 * @avoidWhen The options switch between panels of content: use Tabs.
 * @alternative Tabs: switching between panels of content.
 * @alternative Radio (in a Fieldset): options in a column, each with a longer label.
 * @should Use `size="xs"` in the composer's options row and in dense toolbars.
 * @see docs/components.md#segmented-control
 * @see docs/install.md#react-and-the-sliding-indicators
 * @import import { SegmentedControl } from 'magik-design-system/react';
 */
export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(function SegmentedControl(props, ref) {
  const { label, size = 'md', value, defaultValue, onValueChange, name, className, children, ...rest } = props;
  const generatedName = useId();
  const [own, setOwn] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : own;

  const rootRef = useRef<HTMLDivElement>(null);
  const initRef = useMagikInit<HTMLDivElement>();
  const mergedRef = useMergedRefs(ref, rootRef, initRef);

  // React sets the radios' `checked` property, which the script's observer cannot see: re-measure
  // the sliding box after every change of the value (docs/install.md).
  useEffect(() => {
    if (rootRef.current) window.Magik?.refresh(rootRef.current);
  }, [current]);

  const select = (next: string) => {
    if (!controlled) setOwn(next);
    onValueChange?.(next);
  };

  return (
    <SegmentedControlContext.Provider value={{ name: name ?? generatedName, value: current, select }}>
      <div
        {...rest}
        ref={mergedRef}
        className={cx('mg-seg', size !== 'md' && `mg-seg--${size}`, className)}
        role="radiogroup"
        aria-label={label}
      >
        {children}
      </div>
    </SegmentedControlContext.Provider>
  );
});

export interface SegmentProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'value' | 'checked' | 'defaultChecked' | 'name' | 'children'> {
  /** The value this segment stands for; the group's `value` when it is chosen. */
  value: string;
  /** The label, one or two short words in Sans ("Day", "Board"). */
  children?: ReactNode;
}

/**
 * One option of a `SegmentedControl`: a native radio inside a label. `ref` and the native
 * attributes (`disabled`, `aria-*`, `onFocus`) go to the radio; `className` goes to the label
 * around it. A disabled segment is struck through and skipped by the arrow keys.
 *
 * @summary One option of a SegmentedControl (a radio in a label); `disabled` strikes it through.
 * @useWhen Each option of a SegmentedControl.
 * @see docs/components.md#segmented-control
 * @import import { Segment } from 'magik-design-system/react';
 */
export const Segment = forwardRef<HTMLInputElement, SegmentProps>(function Segment(props, ref) {
  const { value, className, children, onChange, ...rest } = props;
  const ctx = useContext(SegmentedControlContext);
  if (!ctx) throw new Error('Segment must be inside a SegmentedControl.');
  return (
    <label className={cx('mg-seg__item', className)}>
      <input
        {...rest}
        ref={ref}
        type="radio"
        name={ctx.name}
        value={value}
        checked={ctx.value === value}
        onChange={(e) => {
          onChange?.(e);
          if (e.target.checked) ctx.select(value);
        }}
      />
      <span className="mg-seg__label">{children}</span>
    </label>
  );
});
