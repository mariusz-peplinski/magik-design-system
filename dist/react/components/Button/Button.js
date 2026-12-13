'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { Kbd } from '../Kbd/Kbd.js';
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
export const Button = forwardRef(function Button(props, ref) {
    const { variant = 'secondary', size = 'md', glyph, iconOnly = false, chevron = false, shortcut, confirm, pressed, className, children, ...rest } = props;
    const shownGlyph = variant === 'danger' ? '×' : glyph;
    const classes = cx('mg-btn', `mg-btn--${variant}`, size !== 'md' && `mg-btn--${size}`, iconOnly && 'mg-btn--icon', className);
    const content = (_jsxs(_Fragment, { children: [shownGlyph !== undefined && (_jsx("span", { className: "mg-btn__glyph", "aria-hidden": "true", children: shownGlyph })), !iconOnly && children, !iconOnly &&
                shortcut?.map((key, i) => (_jsx(Kbd, { children: key }, `${key}-${i}`))), chevron && _jsx("span", { className: "mg-chevron", "aria-hidden": "true" })] }));
    if (rest.href !== undefined) {
        const { href, disabled, ...anchor } = rest;
        return (_jsx("a", { ...anchor, ref: ref, className: classes, href: disabled ? undefined : href, "aria-disabled": disabled ? true : anchor['aria-disabled'], "data-mg-confirm": confirm, children: content }));
    }
    const { type = 'button', ...button } = rest;
    return (_jsx("button", { ...button, ref: ref, type: type, className: classes, "aria-pressed": pressed, "data-mg-confirm": confirm, children: content }));
});
