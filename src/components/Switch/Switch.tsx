'use client';
import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';

interface SwitchOwnProps {
  /** The label: the setting it turns on or off ("E-mail on failure"). Clicking it toggles. */
  children?: ReactNode;
  /**
   * The state word shown after the label while on (`data-on`), in small capitals.
   * @default 'on'
   */
  on?: string;
  /**
   * The state word shown after the label while off (`data-off`).
   * @default 'off'
   */
  off?: string;
  /**
   * Classes for the `<label class="mg-switch">` that wraps the track, the label and the state
   * word. Every other prop, and `ref`, go to the control inside.
   */
  className?: string;
  /** Inline style of the label, like `className`. */
  style?: ComponentPropsWithoutRef<'label'>['style'];
}

export interface SwitchProps
  extends SwitchOwnProps,
    Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'role' | 'children' | keyof SwitchOwnProps> {}

/**
 * A switch: a rectangular track with a square knob, the label, and a state word (on / off). It is
 * a real `<input type="checkbox" role="switch">` and works with CSS alone: the keyboard (Space),
 * forms and `checked` + `onChange` (controlled) or `defaultChecked` (uncontrolled) work as usual.
 *
 * @summary Native checkbox switch (role="switch") with a rectangular track and an on/off word; works without the script.
 * @useWhen A setting takes effect at once: notifications, a night export, a mode.
 * @alternative Checkbox: an option inside a form that is saved with the form.
 * @alternative SwitchButton: the button form, toggled by js/magik.js, which fires `magik:toggle`.
 * @see docs/components.md#switch
 * @import import { Switch } from 'magik-design-system/react';
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(props, ref) {
  const { on = 'on', off = 'off', className, style, children, ...rest } = props;
  return (
    <label className={cx('mg-switch', className)} style={style}>
      <input {...rest} ref={ref} type="checkbox" role="switch" />
      <span className="mg-switch__track" aria-hidden="true" />
      {children}
      <span className="mg-switch__state" data-on={on} data-off={off} aria-hidden="true" />
    </label>
  );
});

export interface SwitchButtonProps
  extends SwitchOwnProps,
    Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'role' | 'children' | 'aria-checked' | keyof SwitchOwnProps> {
  /**
   * Whether it starts on. Rendered once: after that js/magik.js owns `aria-checked`, so a later
   * change of this prop does nothing.
   * @default false
   */
  defaultChecked?: boolean;
  /**
   * Called when js/magik.js turns it on or off. Read only: the script owns the state, so there is
   * no `checked` prop; for a switch your state drives, use `Switch`.
   */
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * The button form of the switch: a `<button role="switch" aria-checked>` drawn as the track, that
 * js/magik.js toggles on click, Space and Enter, firing `magik:toggle` (`detail.checked`) on it.
 * The state belongs to the script: the button renders `aria-checked` once, from
 * `defaultChecked`, and React never writes it again. Follow it with `onCheckedChange`. Without
 * the script it does nothing.
 *
 * @summary Switch as a button that js/magik.js toggles (`magik:toggle`); uncontrolled only.
 * @useWhen The page listens for `magik:toggle`, or the switch is not part of a form.
 * @alternative Switch: the checkbox form, which works without the script and can be controlled.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it toggles the button; without it the switch does nothing.
 * @mustNot Control its state from React: the script owns `aria-checked`; follow `onCheckedChange`.
 * @see docs/components.md#switch
 * @import import { SwitchButton } from 'magik-design-system/react';
 */
export const SwitchButton = forwardRef<HTMLButtonElement, SwitchButtonProps>(function SwitchButton(props, ref) {
  const { on = 'on', off = 'off', defaultChecked = false, onCheckedChange, className, style, children, ...rest } = props;
  // the first value only: js/magik.js owns aria-checked after the first render
  const [initial] = useState(defaultChecked);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMergedRefs(ref, buttonRef);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !onCheckedChange) return;
    const observer = new MutationObserver(() => onCheckedChange(button.getAttribute('aria-checked') === 'true'));
    observer.observe(button, { attributes: true, attributeFilter: ['aria-checked'] });
    return () => observer.disconnect();
  }, [onCheckedChange]);

  return (
    <label className={cx('mg-switch', className)} style={style}>
      <button
        {...rest}
        ref={mergedRef}
        className="mg-switch__track"
        type="button"
        role="switch"
        // owned by js/magik.js after the first render: a constant, never from props
        aria-checked={initial}
      />
      {children}
      <span className="mg-switch__state" data-on={on} data-off={off} aria-hidden="true" />
    </label>
  );
});
