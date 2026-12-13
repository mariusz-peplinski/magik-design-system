import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
/** Colours of a segment: the seven palette names, `ink` (the default fill) or `mute`. */
export type CharacterBarColor = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'violet' | 'ink' | 'mute';
/** A status colour for the whole bar: `warn` near a limit, `danger` at or over it. */
export type CharacterBarTone = 'warn' | 'danger';
interface CharacterBarCommonProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'dangerouslySetInnerHTML'> {
    /**
     * Width of the bar in cells (`data-mg-cells`). A cell is one square; the bar shows whole cells
     * only. Tables use 6, rows and panels 16 to 28.
     * @default 24
     */
    cells?: number;
    /** A status colour for the whole bar: `warn` near a limit, `danger` at or over it. */
    tone?: CharacterBarTone;
}
/** One value, 0–100: done cells `▪`, then the rest `▫` in the line tone. */
export interface CharacterBarValueProps extends CharacterBarCommonProps {
    /**
     * What the bar shows (`data-mg-bar`): a share 0–100; several shares, one per segment, which
     * need `colors`; or `'indeterminate'`, which scans. A share above 0 shows at least one cell,
     * and one under 100 never fills the last cell.
     */
    value: number;
    /** Planned cells after the value, as `▫` in the bar colour (`data-mg-plan`), 0–100. */
    plan?: number;
    /** Only with several values (segments): one number has the bar colour. */
    colors?: never;
}
/** Several values, 0–100 each, drawn as segments told apart only by colour. */
export interface CharacterBarSegmentsProps extends CharacterBarCommonProps {
    /**
     * What the bar shows (`data-mg-bar`): a share 0–100; several shares, one per segment, which
     * need `colors`; or `'indeterminate'`, which scans. A share above 0 shows at least one cell,
     * and one under 100 never fills the last cell.
     */
    value: readonly number[];
    /**
     * One colour per segment, in order (`data-mg-colors`). Segments are told apart by colour,
     * never by a different glyph; key them with a `Legend` in the same colours.
     */
    colors: readonly CharacterBarColor[];
    /** Planned cells after the segments, as `▫` in the bar colour (`data-mg-plan`), 0–100. */
    plan?: number;
}
/** Work of unknown size: three cells scan across the bar. */
export interface CharacterBarIndeterminateProps extends CharacterBarCommonProps {
    /**
     * What the bar shows (`data-mg-bar`): a share 0–100; several shares, one per segment, which
     * need `colors`; or `'indeterminate'`, which scans. A share above 0 shows at least one cell,
     * and one under 100 never fills the last cell.
     */
    value: 'indeterminate';
    /** Not with `'indeterminate'`: a scan has no planned cells. */
    plan?: never;
    /** Not with `'indeterminate'`: a scan has no segments. */
    colors?: never;
}
export type CharacterBarProps = CharacterBarValueProps | CharacterBarSegmentsProps | CharacterBarIndeterminateProps;
/**
 * The markup js/magik.js draws into a bar for these settings (its first frame when indeterminate).
 * A port of `drawBar` in js/magik.js, so the bar is complete before the script runs, on the server
 * and without the script. Internal: exported for the stories that check it against the script.
 */
export declare function characterBarMarkup(value: number | readonly number[] | 'indeterminate', cells?: number, plan?: number, colors?: readonly string[]): string;
/**
 * A character bar: a quantity in one line of squares, whole cells only. `▪` is done, `▫` in the
 * line tone is what is left, `▫` in the bar colour is planned. Several values are segments, told
 * apart only by colour; `'indeterminate'` scans.
 *
 * The component renders the cells itself, so the bar is complete on the server and without the
 * script; js/magik.js then owns them. It redraws when `value`, `plan` or `colors` change (React
 * renders the same cells, so the two never disagree) and animates the indeterminate scan, which
 * pauses off screen and stops under reduced motion. Changing `cells` mounts a fresh element,
 * because the script does not watch it. The bar is `aria-hidden`: the number goes next to it as
 * text, in a `CharacterBarRow` or a table cell.
 *
 * @summary One-line bar of squares ▪▫ for a share, planned work or coloured segments; aria-hidden, with its number next to it.
 * @useWhen A quantity or share sits in one line: a table cell, a detail panel, a log line, a status line.
 * @useWhen Shares of one whole (time per phase), as coloured segments keyed by a Legend.
 * @alternative Progress: a 4px line with `role="progressbar"`, for the progress of one task in a form or panel.
 * @alternative Spinner: work of unknown length that needs no bar.
 * @must Put the number or share next to the bar as text (CharacterBarRow, a table cell): the bar is aria-hidden.
 * @must Give segments their colours (`colors`) and key them with a Legend: segments are told apart by colour, never by glyph.
 * @mustNot Draw a bar with the shades `░▒▓` or other glyphs: only the squares `▪▫`, which the component writes for you.
 * @see docs/components.md#character-bars
 * @see docs/ascii.md#colour
 * @see docs/guidelines.md#ascii
 * @import import { CharacterBar } from 'magik-design-system/react';
 */
export declare const CharacterBar: import("react").ForwardRefExoticComponent<CharacterBarProps & import("react").RefAttributes<HTMLSpanElement>>;
export interface CharacterBarRowProps extends ComponentPropsWithoutRef<'p'> {
    /** The bar's number or share as text ("64%", "47 done · 8 queued"): its text alternative. */
    label: ReactNode;
    /** The `CharacterBar`. */
    children?: ReactNode;
}
/**
 * A row of a character bar and its number as text, in Mono. The text is what screen readers get:
 * the bar itself is `aria-hidden`.
 *
 * @summary A CharacterBar with its number as text, in one Mono row.
 * @useWhen A bar's number must be readable as text beside it: in a table cell, a detail panel, a log line.
 * @see docs/components.md#character-bars
 * @import import { CharacterBarRow } from 'magik-design-system/react';
 */
export declare const CharacterBarRow: import("react").ForwardRefExoticComponent<CharacterBarRowProps & import("react").RefAttributes<HTMLParagraphElement>>;
export {};
