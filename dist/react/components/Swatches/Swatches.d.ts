import { type ChangeEvent, type ComponentPropsWithoutRef, type ReactNode } from 'react';
/**
 * A swatch colour: one of the seven palette colours, `neutral` (the grey of a tag or chip without
 * a colour) or `none` (no colour: an empty box with a dashed edge).
 */
export type SwatchColor = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'violet' | 'neutral' | 'none';
export interface SwatchesProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange' | 'defaultValue'> {
    /** What the colour is for ("Tag colour"): the group's accessible name (`aria-label`). */
    label: string;
    /** The `name` of the radios. Generated when omitted; set it to submit the choice with a form. */
    name?: string;
    /** The chosen swatch's `value`, when the parent keeps the choice (controlled). */
    value?: string;
    /** The swatch chosen at first, when the group keeps the choice itself (uncontrolled). */
    defaultValue?: string;
    /** Called with the new value when a person picks a swatch. */
    onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
    /** The `Swatch` elements: `none` and `neutral` first, then the palette colours. */
    children?: ReactNode;
}
/**
 * Picks one of the seven palette colours (for a tag, a label, a calendar): a radio group of
 * squares, the chosen one with an ink ring and a `✓`, so the choice never rests on colour alone.
 * The radios are native: Tab reaches the group, the arrow keys move the choice. Keep the choice
 * with `value` + `onValueChange` (controlled) or `defaultValue` (uncontrolled).
 *
 * To map a colour saved by an older UI onto the palette, `Magik.palette.nearest('#e5604f')`
 * (js/magik.js) returns the closest name; with `{ neutral: true }` a grey returns `'neutral'`.
 *
 * @summary Radio group of palette colour squares; the chosen one has an ink ring and a ✓.
 * @useWhen A person picks a colour for a tag, a label, a persona or a calendar.
 * @alternative Select: a choice that is not a colour.
 * @must Name every swatch (`label`): it is read out, and shown as the tooltip.
 * @should Put the `none` and `neutral` swatches before the seven palette colours.
 * @see docs/components.md#swatches
 * @import import { Swatches } from 'magik-design-system/react';
 */
export declare const Swatches: import("react").ForwardRefExoticComponent<SwatchesProps & import("react").RefAttributes<HTMLDivElement>>;
export interface SwatchProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'children' | 'color' | 'title'> {
    /** The colour of the square. */
    color: SwatchColor;
    /**
     * The swatch's name ("Red", "Violet (in use)"): read out by screen readers (`mg-sr`), and the
     * tooltip unless `title` says otherwise.
     */
    label: string;
    /** The tooltip, when it should differ from `label` ("Violet, in use"). */
    title?: string;
    /**
     * What the radio submits and what `onValueChange` receives: the colour name by default (an
     * empty string for `none`). Use a hex fill (`#e06479`) to store the colour itself.
     */
    value?: string;
    /**
     * Classes for the `<label class="mg-swatch">`. Every other prop, and `ref`, go to the native
     * `<input type="radio">`.
     */
    className?: string;
    /** Inline style of the label, like `className`. */
    style?: ComponentPropsWithoutRef<'label'>['style'];
}
/**
 * One colour of `Swatches`: a native radio drawn as a square, named by its `label`. Disabled
 * swatches fade and are skipped by the arrow keys.
 *
 * @summary One colour square of Swatches, named by its label.
 * @useWhen Each colour a Swatches group offers, named for screen readers.
 * @see docs/components.md#swatches
 * @import import { Swatch } from 'magik-design-system/react';
 */
export declare const Swatch: import("react").ForwardRefExoticComponent<SwatchProps & import("react").RefAttributes<HTMLInputElement>>;
