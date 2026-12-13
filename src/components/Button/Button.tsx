'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type Ref } from 'react';
import { cx } from '../../internal/cx.js';
import { Kbd } from '../Kbd/Kbd.js';

/** Visual weight of a button. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
/** Height of a button: `md` 34px (default), `sm` 28px, `xs` 24px. */
export type ButtonSize = 'md' | 'sm' | 'xs';

interface ButtonOwnProps {
  /**
   * Visual weight. `primary` is inverse ink, at most one per view. `secondary` is outlined,
   * `ghost` is bare. `danger` is outlined in palette red and always shows `×` before the label.
   * @default 'secondary'
   */
  variant?: ButtonVariant;
  /**
   * Height: `md` 34px, `sm` 28px, `xs` 24px. `xs` is for chips and tight toolbars.
   * @default 'md'
   */
  size?: ButtonSize;
  /**
   * One glyph before the label, from the Mono font's set (`+`, `#`, `…`, `→`), never an emoji or
   * an icon font. Ignored on `danger`, which always shows `×`.
   */
  glyph?: string;
  /**
   * Show only the glyph, as a square button. Requires `aria-label`, which becomes the
   * accessible name; `children` are not rendered.
   * @default false
   */
  iconOnly?: boolean;
  /**
   * Add the trailing chevron of a button that opens a menu or a list.
   * @default false
   */
  chevron?: boolean;
  /**
   * Keyboard shortcut shown as key caps after the label, one entry per key: `['Ctrl', 'S']`.
   * It greys out with the button when disabled. It does not bind the keys.
   */
  shortcut?: readonly string[];
  /**
   * Ask once before acting: the first click arms the button and announces this text to screen
   * readers, the second separate click runs `onClick`. Handled by js/magik.js; do not keep an
   * armed state of your own.
   */
  confirm?: string;
  /**
   * Toggle state of a toggle button (`aria-pressed`). Leave undefined for an ordinary button.
   * Ignored with `href`: a link cannot be pressed, so a toggle is always a `<button>`.
   */
  pressed?: boolean;
  /** The label: a verb, in Sans. On `danger`, the verb of what is destroyed ("Abort run"). */
  children?: ReactNode;
}

/** Props of a `<button>`-rendered Button (no `href`). */
export type ButtonAsButtonProps = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof ButtonOwnProps> & {
    /** Render a link that looks like a button. Omit for a `<button>`. */
    href?: undefined;
  };

/** Props of a link-rendered Button (`href` given). */
export type ButtonAsLinkProps = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof ButtonOwnProps> & {
    /** Render a link that looks like a button. Omit for a `<button>`. */
    href: string;
    /** A link cannot be disabled natively: this sets `aria-disabled` and drops `href`. */
    disabled?: boolean;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

/**
 * A button for an action, in four weights and three heights. With `href` it renders a link that
 * looks like a button.
 *
 * Primary is inverse ink, never accent-filled, one per view. Secondary is outlined, ghost is
 * bare. Destructive is outlined in palette red and always carries `×` and a verb. Disabled is
 * dashed on framed buttons; ghost and icon buttons only turn grey.
 *
 * @summary Action button: primary (inverse ink, one per view), secondary, ghost or danger (red outline with ×).
 * @useWhen A person triggers an action: create, save, run, pause, abort, open a dialog.
 * @useWhen Navigation that should look like an action: give it `href` and it renders a link.
 * @alternative Menu: several actions behind one trigger; the trigger is this button with a chevron.
 * @alternative Link: a plain link, ink with an accent underline, for navigation rather than an action.
 * @must Use `variant="primary"` for at most one action per view.
 * @must Give a destructive action `variant="danger"` and a verb that names what is destroyed ("Abort run"); the component adds the `×`.
 * @must Put `confirm` on a Delete that appears where a pointer rests (revealed message actions).
 * @mustNot Fill a button with the accent colour: primary is inverse ink, danger is outlined in red.
 * @mustNot Keep an armed state of your own for `confirm`; js/magik.js arms it and lets the second click through to `onClick`.
 * @mustNot Use an emoji or an icon font as `glyph`: glyphs come from the bundled Mono font.
 * @mustNot Set the label in Mono: buttons are Sans.
 * @should Keep `size="xs"` (24px) for chips and tight toolbars.
 * @see docs/components.md#buttons
 * @see docs/guidelines.md#colour
 * @see AGENTS.md (confirm-once)
 * @import import { Button } from 'magik-design-system/react';
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = 'secondary',
    size = 'md',
    glyph,
    iconOnly = false,
    chevron = false,
    shortcut,
    confirm,
    pressed,
    className,
    children,
    ...rest
  } = props;

  const shownGlyph = variant === 'danger' ? '×' : glyph;
  const classes = cx(
    'mg-btn',
    `mg-btn--${variant}`,
    size !== 'md' && `mg-btn--${size}`,
    iconOnly && 'mg-btn--icon',
    className,
  );
  const content = (
    <>
      {shownGlyph !== undefined && (
        <span className="mg-btn__glyph" aria-hidden="true">
          {shownGlyph}
        </span>
      )}
      {!iconOnly && children}
      {!iconOnly &&
        shortcut?.map((key, i) => (
          <Kbd key={`${key}-${i}`}>{key}</Kbd>
        ))}
      {chevron && <span className="mg-chevron" aria-hidden="true" />}
    </>
  );

  if (rest.href !== undefined) {
    const { href, disabled, ...anchor } = rest as Omit<ButtonAsLinkProps, keyof ButtonOwnProps | 'className'>;
    return (
      <a
        {...anchor}
        ref={ref as Ref<HTMLAnchorElement>}
        className={classes}
        href={disabled ? undefined : href}
        aria-disabled={disabled ? true : anchor['aria-disabled']}
        data-mg-confirm={confirm}
      >
        {content}
      </a>
    );
  }

  const { type = 'button', ...button } = rest as Omit<ButtonAsButtonProps, keyof ButtonOwnProps | 'className'>;
  return (
    <button
      {...button}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      className={classes}
      aria-pressed={pressed}
      data-mg-confirm={confirm}
    >
      {content}
    </button>
  );
});
