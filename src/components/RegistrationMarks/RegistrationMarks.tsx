'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface RegistrationMarksProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Keep the marks hidden and tucked in until the frame is hovered or holds keyboard focus
   * (`mg-reg--hover`); then they move out. Inside a `RegistrationScope`, any link or button of the
   * card moves them too. On touch screens they stay out; under reduced motion they only fade.
   * @default false
   */
  hover?: boolean;
  /** The important frame: a screenshot, a figure, a card. */
  children?: ReactNode;
}

/**
 * Registration marks: four `+` marks on the corners of the one important frame of a screen, as on
 * a printer's proof. The component is the wrapper and writes the marks in the markup (the
 * `mg-reg__marks` form), so they need no script and are there on the server. They are decorative
 * (`aria-hidden`).
 *
 * @summary Four + marks on the corners of the one important frame of a screen; `hover` shows them on hover or focus.
 * @useWhen One frame on the screen matters most: the screenshot of a case study, the figure of a report.
 * @avoidWhen One or two frames of the view already carry marks: they go on at most one or two framed objects per view.
 * @must Wrap the frame rather than mark it directly: a `Frame` clips what sits outside it, so the marks go on a wrapper.
 * @should Mark one frame per screen.
 * @see docs/components.md#registration-marks-
 * @see docs/guidelines.md#marks
 * @import import { RegistrationMarks } from 'magik-design-system/react';
 */
export const RegistrationMarks = forwardRef<HTMLDivElement, RegistrationMarksProps>(function RegistrationMarks(props, ref) {
  const { hover = false, className, children, ...rest } = props;
  return (
    <div {...rest} ref={ref} className={cx('mg-reg', hover && 'mg-reg--hover', className)}>
      {children}
      <span className="mg-reg__marks" aria-hidden="true">
        <span className="mg-reg__mark">+</span>
        <span className="mg-reg__mark">+</span>
        <span className="mg-reg__mark">+</span>
        <span className="mg-reg__mark">+</span>
      </span>
    </div>
  );
});

/** Elements a RegistrationScope can render as. */
export type RegistrationScopeElement = 'div' | 'article' | 'section' | 'li';

export interface RegistrationScopeProps extends ComponentPropsWithoutRef<'article'> {
  /**
   * The element to render: `article` for a card, `li` for an item of a list of cards.
   * @default 'div'
   */
  as?: RegistrationScopeElement;
  /** The card: its title link and the `RegistrationMarks` with `hover` around its picture. */
  children?: ReactNode;
}

/**
 * A card around a `RegistrationMarks` with `hover` (`mg-reg-scope`): hovering or focusing any link
 * or button in it moves the marks out too, so hovering the title marks the picture it opens.
 *
 * @summary Card whose links and buttons move the hover registration marks inside it.
 * @useWhen A card holds a `hover` RegistrationMarks frame and the link that opens it: hovering the link marks the frame too.
 * @see docs/components.md#registration-marks-
 * @import import { RegistrationScope } from 'magik-design-system/react';
 */
export const RegistrationScope = forwardRef<HTMLElement, RegistrationScopeProps>(function RegistrationScope(props, ref) {
  const { as: Element = 'div', className, children, ...rest } = props;
  return (
    <Element {...rest} ref={ref as never} className={cx('mg-reg-scope', className)}>
      {children}
    </Element>
  );
});
