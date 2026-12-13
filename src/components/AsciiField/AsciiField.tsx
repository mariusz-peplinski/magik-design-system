'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';

/** Size of the field's characters: `md` 12/14 (default), `sm` 10/12 for a denser field. */
export type AsciiFieldSize = 'md' | 'sm';

export interface AsciiFieldProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'dangerouslySetInnerHTML'> {
  /**
   * The id of the element the density rises toward (`data-mg-target`), such as the card of the
   * hero; without it the field rises toward its centre. Pass the bare id (from `useId()` too),
   * not `#id`. The element must be in the document when the field mounts.
   */
  target?: string;
  /** Frames per second (`data-mg-fps`), 1–10; the script's default is 8. */
  fps?: number;
  /** Most cells drawn (`data-mg-cells`); the script's default is 6000, its floor 500. */
  cells?: number;
  /** Speed of time (`data-mg-speed`), 0.05–4; the script's default is 0.4 (3–5% of cells change per frame). */
  speed?: number;
  /** Seed of the noise (`data-mg-seed`): the same seed draws the same first frame at the same size. The script's default is 412. */
  seed?: number;
  /**
   * `md` 12/14 by default; `sm` 10/12 for a denser field (`mg-ascii--sm`).
   * @default 'md'
   */
  size?: AsciiFieldSize;
  /**
   * Frame 0 in the markup, one string per tone (far, mid, near; lines joined with `\n`), copied
   * from what the script drew at the size the field will have. The field then shows it on the
   * server, without the script and under reduced motion; the script keeps it until its first tick.
   */
  firstFrame?: readonly [far: string, mid: string, near: string];
}

const TONES = ['far', 'mid', 'near'] as const;

/**
 * A field: a large living texture whose density rises toward the element named by `target` (or
 * the centre), with ripples running outward. Give it a size; js/magik.js fills it with one `pre`
 * per tone, at most about 6000 cells and 8 fps, and pauses it off screen, in hidden tabs and under
 * reduced motion, where it keeps its first frame. It is decoration (`aria-hidden`, no pointer
 * events).
 *
 * The script owns what it draws. React renders the box (and the `firstFrame` layers, once) and
 * never writes into it again; the script reads every setting once, so changing any prop mounts a
 * fresh field.
 *
 * @summary Living ASCII texture for a site hero or boot screen, density rising toward a target; drawn by js/magik.js.
 * @useWhen The first screen of a site, a login or boot screen, a section break: one per page.
 * @avoidWhen The screen is a working app view: fields compete with the data; apps get marks and micro-texture.
 * @alternative AsciiTrace: a quiet ridge for a footer.
 * @alternative AsciiPiece: a piece of the product's own subject.
 * @must Give the field a size (height and width, or `inset` in a positioned box): it fills its box and has no height of its own.
 * @must Load js/magik.js (`import 'magik-design-system'`): it draws the field; without it the box stays empty unless it has a `firstFrame`.
 * @mustNot Put a field behind working UI (an app's lists, tables or forms).
 * @should Keep to one field (or one large plate) per page, usually in the hero.
 * @see docs/components.md#field
 * @see docs/ascii.md#when-to-use-it
 * @see docs/ascii.md#frame-0-in-the-markup
 * @import import { AsciiField } from 'magik-design-system/react';
 */
export const AsciiField = forwardRef<HTMLDivElement, AsciiFieldProps>(function AsciiField(props, ref) {
  const { target, fps, cells, speed, seed, size = 'md', firstFrame, className, ...rest } = props;
  const initRef = useMagikInit<HTMLDivElement>();
  const mergedRef = useMergedRefs(ref, initRef);
  return (
    <div
      // the script reads every setting once, at init: a change mounts a fresh field
      key={[target, fps, cells, speed, seed, size, firstFrame?.join('\u0000')].join('|')}
      {...rest}
      ref={mergedRef}
      className={cx('mg-ascii', 'mg-ascii--field', size !== 'md' && `mg-ascii--${size}`, className)}
      data-mg-ascii="field"
      data-mg-target={target}
      data-mg-fps={fps}
      data-mg-cells={cells}
      data-mg-speed={speed}
      data-mg-seed={seed}
      aria-hidden="true"
    >
      {/* Without firstFrame the script adds the three layers itself; with it, React renders them
          once and the script writes their text (one string child each, written whole). */}
      {firstFrame?.map((text, i) => (
        <pre key={TONES[i]} className={`mg-ascii__art mg-ascii__${TONES[i]}`} suppressHydrationWarning>
          {text}
        </pre>
      ))}
    </div>
  );
});
