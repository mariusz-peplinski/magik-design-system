'use client';
import { forwardRef, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
import { Button } from '../Button/Button.js';
import { useModal, type OpenChangeHandler } from '../../internal/useModal.js';

export interface DrawerProps extends Omit<ComponentPropsWithoutRef<'dialog'>, 'title' | 'open' | 'children'> {
  /** The title in the head (`mg-drawer__title`): the workspace name, "Filters". It is the drawer's accessible name. */
  title: ReactNode;
  /**
   * The edge it slides in from: `start` (left) or `end` (right, `mg-drawer--end`).
   * @default 'start'
   */
  side?: 'start' | 'end';
  /**
   * The accessible name of the `×` button in the head, which closes the drawer (`data-mg-close`).
   * @default 'Close'
   */
  closeLabel?: string;
  /**
   * Whether the drawer is open. Changing it opens it as a modal (`Magik.dialog.open`) or closes it
   * with the slide (`Magik.dialog.close`). Leave it undefined for a drawer opened only by
   * `data-mg-open` openers or a `hotkey`.
   */
  open?: boolean;
  /**
   * Called when the drawer opens or closes by anything other than the `open` prop: the `×` button,
   * Escape, a click on the scrim, a submit button, an opener with `data-mg-open`. Set your `open`
   * state here.
   */
  onOpenChange?: OpenChangeHandler;
  /**
   * A request is in flight (`data-mg-busy`): the `×` button, Escape and the scrim do not close it.
   * Setting `open` to false still closes it.
   * @default false
   */
  busy?: boolean;
  /**
   * `static` keeps the drawer open on a click on the scrim (`data-mg-backdrop="static"`).
   * @default 'close'
   */
  backdrop?: 'close' | 'static';
  /**
   * `start` opens the body at its top even when the focused control is further down (`data-mg-scroll="start"`).
   * @default 'reveal'
   */
  scroll?: 'reveal' | 'start';
  /** A shortcut that opens and closes it (`data-mg-hotkey`), such as `"mod+b"`. */
  hotkey?: string;
  /**
   * Draw the panel in place (`mg-drawer--static`, `role="presentation"`), for documentation. The
   * `×` button does nothing then.
   * @default false
   */
  static?: boolean;
  /**
   * The element of the title.
   * @default 'h2' ('p' when static)
   */
  titleAs?: 'h1' | 'h2' | 'h3' | 'p';
  /** The body (`mg-drawer__body`), which scrolls: a sidebar, a list of filters, a detail panel. */
  children?: ReactNode;
}

/**
 * An off-canvas panel for narrow layouts (`<dialog class="mg-drawer">`) on the frame layer,
 * sliding in from the left over the scrim, or from the right with `side="end"`. It works like a
 * Dialog: js/magik.js opens it as a modal; the `×` button, Escape and a click on the scrim close
 * it; focus starts inside (`data-mg-autofocus` or the first control) and goes back to the opener.
 * Width `--mg-drawer` (320px), never wider than the window minus 48px. The head stays, the body
 * scrolls.
 *
 * @summary Off-canvas modal panel (sidebar, filters) for narrow layouts, from the left or right; opened and closed through `open`.
 * @useWhen The layout drops the sidebar at a narrow width: put the sidebar in a drawer.
 * @useWhen Filters or a detail panel need the side of a narrow screen.
 * @alternative Dialog: a decision or a short form in the middle of the screen.
 * @alternative Sidebar: the same navigation in place, at full width.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it opens it as a modal, slides it and returns focus.
 * @must Update your `open` state in `onOpenChange`: the drawer closes itself on Escape, the scrim and the `×` button.
 * @mustNot Render it with the HTML `open` attribute: that opens it without the scrim, focus trap or slide.
 * @see docs/components.md#drawer
 * @see docs/install.md#dialogs-controlled-by-a-framework
 * @import import { Drawer } from 'magik-design-system/react';
 */
export const Drawer = forwardRef<HTMLDialogElement, DrawerProps>(function Drawer(props, ref) {
  const {
    title,
    side = 'start',
    closeLabel = 'Close',
    open,
    onOpenChange,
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
  const drawerRef = useRef<HTMLDialogElement>(null);
  const mergedRef = useMergedRefs(ref, drawerRef);
  useModal(drawerRef, open, onOpenChange, !isStatic);

  const classes = cx('mg-drawer', side === 'end' && 'mg-drawer--end', isStatic && 'mg-drawer--static', className);
  const Title = titleAs ?? (isStatic ? 'p' : 'h2');
  const content = (
    <>
      <div className="mg-drawer__head">
        <Title className="mg-drawer__title" id={isStatic ? undefined : titleId}>
          {title}
        </Title>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          glyph="×"
          aria-label={closeLabel}
          data-mg-close={isStatic ? undefined : ''}
        />
      </div>
      <div className="mg-drawer__body">{children}</div>
    </>
  );

  if (isStatic) {
    // a documentation preview: a plain panel, no <dialog>, so no ref and no modal behaviour
    return (
      <div {...(rest as unknown as ComponentPropsWithoutRef<'div'>)} className={classes} role="presentation">
        {content}
      </div>
    );
  }

  return (
    <dialog
      {...rest}
      ref={mergedRef}
      className={classes}
      aria-labelledby={rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : titleId)}
      data-mg-busy={busy ? '' : undefined}
      data-mg-backdrop={backdrop === 'static' ? 'static' : undefined}
      data-mg-scroll={scroll === 'start' ? 'start' : undefined}
      data-mg-hotkey={hotkey}
    >
      {content}
    </dialog>
  );
});
