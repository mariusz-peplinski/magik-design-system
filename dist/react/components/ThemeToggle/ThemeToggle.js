'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
import { Button } from '../Button/Button.js';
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
export const ThemeToggle = forwardRef(function ThemeToggle(props, ref) {
    const { size = 'sm', className, children = 'Light theme', ...rest } = props;
    // Magik.init sets aria-pressed from the current theme
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    return (_jsx(Button, { ...rest, ref: mergedRef, variant: "ghost", size: size, className: cx('mg-js-only', className), "data-mg-set-theme": "toggle", children: children }));
});
