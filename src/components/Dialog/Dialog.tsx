'use client';
import { forwardRef, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
import { useModal, type OpenChangeHandler } from '../../internal/useModal.js';

/** Width of a dialog: `default` 460px, `md` 560px, `lg` 720px, `xl` 960px (never wider than the window minus 32px). */
export type DialogSize = 'default' | 'md' | 'lg' | 'xl';

/** The element of a dialog's title. */
export type DialogTitleElement = 'h1' | 'h2' | 'h3' | 'h4' | 'p';

export interface DialogProps extends Omit<ComponentPropsWithoutRef<'dialog'>, 'title' | 'open' | 'children'> {
  /**
   * The title (`mg-dialog__title`), a question or the name of the task ("Abort run GŻ-412?"). It
   * is the dialog's accessible name (`aria-labelledby`).
   */
  title: ReactNode;
  /**
   * One or two sentences under the title (`mg-dialog__text`): what happens and what is kept. It
   * becomes the dialog's accessible description (`aria-describedby`).
   */
  description?: ReactNode;
  /**
   * The buttons (`mg-dialog__footer`), placed after the scrolling body so they stay in view and may
   * hold a `Menu`. A `<Button type="submit" value="…">` closes the dialog with that `returnValue`;
   * one with `data-mg-close=""` (or `data-mg-close="value"`) closes it too. In JSX a bare
   * `data-mg-close` writes `"true"`, which becomes the `returnValue`.
   */
  footer?: ReactNode;
  /**
   * Whether the dialog is open. Changing it opens the dialog as a modal (`Magik.dialog.open`) or
   * closes it with the fade (`Magik.dialog.close`). Leave it undefined for a dialog opened only by
   * `data-mg-open` openers or a `hotkey`.
   */
  open?: boolean;
  /**
   * Called when the dialog opens or closes by anything other than the `open` prop: Escape, the
   * backdrop, `data-mg-close`, a submit button (with its `value` as `returnValue`), an opener with
   * `data-mg-open`, a `hotkey`. Set your `open` state here.
   */
  onOpenChange?: OpenChangeHandler;
  /**
   * Width: `default` 460px, `md` 560px, `lg` 720px, `xl` 960px.
   * @default 'default'
   */
  size?: DialogSize;
  /**
   * Turn the body's scroll off (`mg-dialog--overflow`), for a short dialog with a menu or popover
   * in its body. Without it a tall body scrolls and clips what sticks out of it.
   * @default false
   */
  overflow?: boolean;
  /**
   * A request is in flight (`data-mg-busy`): Escape, the backdrop, `data-mg-close` and submit
   * buttons do not close it. Setting `open` to false still closes it.
   * @default false
   */
  busy?: boolean;
  /**
   * `static` keeps the dialog open on a click on the backdrop (`data-mg-backdrop="static"`).
   * @default 'close'
   */
  backdrop?: 'close' | 'static';
  /**
   * `start` opens the body at its top even when the focused field is further down
   * (`data-mg-scroll="start"`); by default it scrolls just far enough to show that field.
   * @default 'reveal'
   */
  scroll?: 'reveal' | 'start';
  /** A shortcut that opens and closes it (`data-mg-hotkey`), such as `"mod+k"` (Ctrl or ⌘). */
  hotkey?: string;
  /**
   * Draw the panel in place, not as a modal (`mg-dialog--static`, `role="presentation"`), for
   * documentation. `open`, `busy`, `backdrop`, `scroll` and `hotkey` do nothing then.
   * @default false
   */
  static?: boolean;
  /**
   * The element of the title.
   * @default 'h2' ('p' when static)
   */
  titleAs?: DialogTitleElement;
  /** The body (`mg-dialog__body`), under the title and description: fields, a figure, a list. */
  children?: ReactNode;
}

/**
 * A native modal `<dialog class="mg-dialog">` with a title, an optional description, a body and a
 * footer. js/magik.js opens it with `showModal()` and closes it with a fade both ways; Escape, the
 * backdrop, a `data-mg-close` button and a submit button all close it, and the native `close`
 * event carries the submitter's `value` as `returnValue`.
 *
 * The body and the footer sit inside one `form method="dialog"`; the body scrolls when it is tall
 * and the footer stays in view. Focus starts on `[data-mg-autofocus]`, else the first text field,
 * else the `data-mg-close` button, else the first control arrow keys do not change; it returns to
 * the opener on close.
 *
 * Drive it with `open` and follow it with `onOpenChange`: the dialog closes itself on Escape, the
 * backdrop and submit, and reports it. Without js/magik.js `open` still calls `showModal()` and
 * `close()`, without the fade, the focus rules or the backdrop click.
 *
 * @summary Modal dialog (native `<dialog>`): title, description, scrolling body, footer; opened and closed through `open`.
 * @useWhen A decision or a short form must be finished before going on: confirm a destructive action, edit settings, rename.
 * @avoidWhen The content is navigation or a list of filters at the side of a narrow layout: use Drawer.
 * @alternative Drawer: an off-canvas panel (sidebar, filters) for narrow layouts.
 * @alternative CommandPalette: a searchable list of commands.
 * @alternative Menu: a few actions on one object, without a form.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it supplies the fade, the focus rules and the backdrop click.
 * @must Put `data-mg-autofocus` on the control that should get focus; React's `autoFocus` writes no attribute the dialog can see.
 * @must Set `busy` while a request is in flight, so Escape, the backdrop and submit buttons cannot close it.
 * @must Update your `open` state in `onOpenChange`: the dialog closes itself on Escape, the backdrop and submit.
 * @mustNot Render it with the HTML `open` attribute: that opens it without the backdrop, focus trap or fade.
 * @shouldNot Put a menu or popover in a scrolling body; put it in the footer, or use `overflow` on a short dialog.
 * @see docs/components.md#dialog
 * @see docs/install.md#dialogs-controlled-by-a-framework
 * @import import { Dialog } from 'magik-design-system/react';
 */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(props, ref) {
  const {
    title,
    description,
    footer,
    open,
    onOpenChange,
    size = 'default',
    overflow = false,
    busy = false,
    backdrop = 'close',
    scroll = 'reveal',
    hotkey,
    static: isStatic = false,
    titleAs,
    className,
    children,
    ...rest
  } = props;
  const titleId = useId();
  const textId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mergedRef = useMergedRefs(ref, dialogRef);
  useModal(dialogRef, open, onOpenChange, !isStatic);

  const classes = cx(
    'mg-dialog',
    isStatic && 'mg-dialog--static',
    size !== 'default' && `mg-dialog--${size}`,
    overflow && 'mg-dialog--overflow',
    className,
  );
  const Title = titleAs ?? (isStatic ? 'p' : 'h2');
  const body = (
    <div className="mg-dialog__body">
      <Title className="mg-dialog__title" id={isStatic ? undefined : titleId}>
        {title}
      </Title>
      {description !== undefined && (
        <p className="mg-dialog__text" id={isStatic ? undefined : textId}>
          {description}
        </p>
      )}
      {children}
    </div>
  );
  const foot = footer !== undefined && <div className="mg-dialog__footer">{footer}</div>;

  if (isStatic) {
    // a documentation preview: a plain panel, no <dialog>, so no ref and no modal behaviour
    return (
      <div {...(rest as unknown as ComponentPropsWithoutRef<'div'>)} className={classes} role="presentation">
        {body}
        {foot}
      </div>
    );
  }

  return (
    <dialog
      {...rest}
      ref={mergedRef}
      className={classes}
      aria-labelledby={rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : titleId)}
      aria-describedby={rest['aria-describedby'] ?? (description !== undefined ? textId : undefined)}
      data-mg-busy={busy ? '' : undefined}
      data-mg-backdrop={backdrop === 'static' ? 'static' : undefined}
      data-mg-scroll={scroll === 'start' ? 'start' : undefined}
      data-mg-hotkey={hotkey}
    >
      <form method="dialog">
        {body}
        {foot}
      </form>
    </dialog>
  );
});
