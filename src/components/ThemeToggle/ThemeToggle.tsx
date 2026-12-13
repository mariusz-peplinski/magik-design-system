'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type Ref } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
import { Button, type ButtonSize } from '../Button/Button.js';

export interface ThemeToggleProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Height of the button.
   * @default 'sm'
   */
  size?: ButtonSize;
  /**
   * The label. The button is a switch for the light theme, pressed while the theme is light, so
   * the label names the light theme.
   * @default 'Light theme'
   */
  children?: ReactNode;
}

/**
 * A theme toggle: a quiet button that switches between the dark and the light theme
 * (`data-mg-set-theme="toggle"`). js/magik.js does the switching and owns `aria-pressed`, which it
 * sets while the theme is light; React never writes it. The button stays hidden until the script
 * runs (`mg-js-only`), since without the script it cannot work.
 *
 * @summary Light-theme switch (ghost button), handled by js/magik.js; hidden until the script runs.
 * @useWhen A site or app lets the person switch between the dark and the light theme, usually at the end of a Nav.
 * @must Label it for the light theme ("Light theme"): it is pressed while the theme is light.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it switches the theme and shows the button.
 * @see docs/components.md#site-nav
 * @see docs/install.md#themes
 * @import import { ThemeToggle } from 'magik-design-system/react';
 */
export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(props, ref) {
  const { size = 'sm', className, children = 'Light theme', ...rest } = props;
  // Magik.init sets aria-pressed from the current theme
  const initRef = useMagikInit<HTMLButtonElement>();
  const mergedRef = useMergedRefs<HTMLButtonElement>(ref, initRef);
  return (
    <Button
      {...rest}
      ref={mergedRef as Ref<HTMLButtonElement | HTMLAnchorElement>}
      variant="ghost"
      size={size}
      className={cx('mg-js-only', className)}
      data-mg-set-theme="toggle"
    >
      {children}
    </Button>
  );
});
