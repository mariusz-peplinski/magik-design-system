'use client';
import { forwardRef, useMemo, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';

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

const SQ = '▪';
const SQ_OPEN = '▫';
const INDETERMINATE_WIDTH = 3;
const COLORS = new Set<string>(['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet', 'ink', 'mute']);

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const rep = (ch: string, n: number) => (n > 0 ? ch.repeat(n) : '');
const line = (cls: string, text: string) => `<span class="${cls}">${text}</span>`;
/** Whole cells for a share: above 0 shows at least one, under 100 never fills the last. */
function barCells(v: number, n: number) {
  let c = Math.round((clamp(v, 0, 100) / 100) * n);
  if (v > 0 && c === 0) c = 1;
  if (v < 100 && c === n) c = n - 1;
  return c;
}

/**
 * The markup js/magik.js draws into a bar for these settings (its first frame when indeterminate).
 * A port of `drawBar` in js/magik.js, so the bar is complete before the script runs, on the server
 * and without the script. Internal: exported for the stories that check it against the script.
 */
export function characterBarMarkup(value: number | readonly number[] | 'indeterminate', cells = 24, plan = 0, colors: readonly string[] = []): string {
  const n = Math.max(1, Math.round(cells));
  if (value === 'indeterminate') {
    const W = INDETERMINATE_WIDTH;
    const frame = Math.floor((n - W) / 2) + W - 1;
    const pos = (frame % (n + W)) - (W - 1);
    const s = Math.max(0, pos);
    const end = Math.min(n, pos + W);
    return line('mg-bar__empty', rep(SQ_OPEN, s)) + line('mg-bar__fill', rep(SQ, end - s)) + line('mg-bar__empty', rep(SQ_OPEN, n - end));
  }
  const parts = (typeof value === 'number' ? [value] : [...value]).map((x) => (Number.isFinite(x) ? Math.max(0, x) : 0));
  const total = parts.reduce((a, b) => a + b, 0);
  let used = 0;
  let markup = '';
  if (parts.length > 1) {
    // segments: cumulative rounding, so the cells add up to the rounded total
    const all = barCells(total, n);
    let acc = 0;
    parts.forEach((x, i) => {
      acc += x;
      let to = i === parts.length - 1 ? all : Math.min(all, Math.round((clamp(acc, 0, 100) / 100) * n));
      if (x > 0 && to <= used && used < all) to = used + 1;
      const k = Math.max(0, to - used);
      const color = colors[i];
      const c = color !== undefined && COLORS.has(color) ? ` mg-bar__fill--${color}` : '';
      if (k) markup += line(`mg-bar__fill${c}`, rep(SQ, k));
      used += k;
    });
  } else {
    used = barCells(total, n);
    markup = line('mg-bar__fill', rep(SQ, used));
  }
  const planned = Math.min(n - used, Math.round((clamp(Number.isFinite(plan) ? plan : 0, 0, 100) / 100) * n));
  if (planned > 0) markup += line('mg-bar__plan', rep(SQ_OPEN, planned));
  markup += line('mg-bar__empty', rep(SQ_OPEN, n - used - Math.max(0, planned)));
  return markup;
}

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
export const CharacterBar = forwardRef<HTMLSpanElement, CharacterBarProps>(function CharacterBar(props, ref) {
  const { value, cells = 24, plan, colors, tone, className, ...rest } = props;
  const initRef = useMagikInit<HTMLSpanElement>();
  const mergedRef = useMergedRefs(ref, initRef);
  const dataBar = typeof value === 'string' || typeof value === 'number' ? String(value) : value.join(',');
  const markup = characterBarMarkup(value, cells, plan, colors);
  // one object per markup string: React rewrites the cells only when the string changes
  const html = useMemo(() => ({ __html: markup }), [markup]);

  return (
    <span
      // the script reads data-mg-cells on draw but does not watch it: a new count mounts a fresh element
      key={cells}
      {...rest}
      ref={mergedRef}
      className={cx('mg-bar', tone && `mg-bar--${tone}`, className)}
      data-mg-bar={dataBar}
      data-mg-cells={cells}
      data-mg-plan={plan}
      data-mg-colors={colors?.join(',')}
      aria-hidden="true"
      // js/magik.js replaces these cells (innerHTML): React writes them only when they change
      dangerouslySetInnerHTML={html}
      // the indeterminate scan moves before hydration
      suppressHydrationWarning
    />
  );
});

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
export const CharacterBarRow = forwardRef<HTMLParagraphElement, CharacterBarRowProps>(function CharacterBarRow(props, ref) {
  const { label, className, children, ...rest } = props;
  return (
    <p {...rest} ref={ref} className={cx('mg-bar-row', className)}>
      {children}
      <span>{label}</span>
    </p>
  );
});
