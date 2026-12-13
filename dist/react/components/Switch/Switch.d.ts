import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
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
export interface SwitchProps extends SwitchOwnProps, Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'role' | 'children' | keyof SwitchOwnProps> {
}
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
export declare const Switch: import("react").ForwardRefExoticComponent<SwitchProps & import("react").RefAttributes<HTMLInputElement>>;
export interface SwitchButtonProps extends SwitchOwnProps, Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'role' | 'children' | 'aria-checked' | keyof SwitchOwnProps> {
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
export declare const SwitchButton: import("react").ForwardRefExoticComponent<SwitchButtonProps & import("react").RefAttributes<HTMLButtonElement>>;
export {};
