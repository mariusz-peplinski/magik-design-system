import { type ComponentPropsWithoutRef } from 'react';
/** Built-in presets of js/magik.js. `eq` and `dots` are three cells wide. */
export type SpinnerPreset = 'sand' | 'braille' | 'line' | 'arrows' | 'letters' | 'eq' | 'dots';
export interface SpinnerProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
    /**
     * Which animation to play: `'sand'` (the default, a braille sand fill at 12 fps), `'braille'`,
     * `'line'`, `'arrows'`, `'letters'`, `'eq'` (three cells) or `'dots'` (three cells). A name
     * added with `Magik.spinner.define(name, { frames, ms })` also works; it starts on the preset's
     * fullest frame once the script runs.
     * @default 'sand'
     */
    preset?: SpinnerPreset | (string & {});
    /**
     * Frames of your own, one character per frame (`"◐◓◑◒"`), instead of a preset. Each frame must
     * be a glyph the bundled Mono font has.
     */
    frames?: string;
    /**
     * Milliseconds per frame. Values under 84 are raised to 84, so a spinner never runs faster
     * than 12 fps. Defaults to the preset's own speed (120 ms for your own frames).
     */
    interval?: number;
    /**
     * Hold the spinner on its current frame (`data-mg-paused`). Any ancestor with
     * `data-mg-paused` holds it too.
     * @default false
     */
    paused?: boolean;
}
/**
 * A one-character ASCII spinner that js/magik.js animates. It is decorative (`aria-hidden`), as
 * decorative ASCII is in the guidelines; the documented examples pair it with a word ("loading").
 *
 * The first frame is in the markup, so it is still a mark without the script, before hydration
 * and under reduced motion. The script edits only its own text node, so React re-renders and
 * StrictMode double mounts do not fight it. Changing `preset`, `frames` or `interval` mounts a
 * fresh element (a new `key`), because the script reads them once per element.
 *
 * @summary Decorative (aria-hidden) ASCII activity mark: braille sand by default, at most 12 fps.
 * @useWhen Work of unknown length is in progress (loading, running).
 * @avoidWhen Decoration: motion never loops for decoration (only ASCII fields do); a spinner marks work in progress.
 * @alternative CharacterBar: when the share done is known, as a line of squares next to its number.
 * @alternative Progress: when the share done is known, as a progress line with a label and a value.
 * @alternative Status: the running state of a run or task (`tone="run"`), glyph + word in one outline; it draws this spinner itself.
 * @must Use only glyphs Source Code Pro contains, braille or the bar squares `▪▫` in `frames`; no emoji, no shades `░▒▓`.
 * @mustNot Run a spinner faster than 12 fps: an `interval` under 84 ms is raised to 84.
 * @see docs/components.md#spinner
 * @see docs/ascii.md
 * @see docs/guidelines.md#motion
 * @import import { Spinner } from 'magik-design-system/react';
 */
export declare const Spinner: import("react").ForwardRefExoticComponent<SpinnerProps & import("react").RefAttributes<HTMLSpanElement>>;
