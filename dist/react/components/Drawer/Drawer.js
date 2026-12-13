'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, useRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
import { Button } from '../Button/Button.js';
import { useModal } from '../../internal/useModal.js';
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
export const Drawer = forwardRef(function Drawer(props, ref) {
    const { title, side = 'start', closeLabel = 'Close', open, onOpenChange, busy = false, backdrop = 'close', scroll = 'reveal', hotkey, static: isStatic = false, titleAs, className, children, ...rest } = props;
    const titleId = useId();
    const drawerRef = useRef(null);
    const mergedRef = useMergedRefs(ref, drawerRef);
    useModal(drawerRef, open, onOpenChange, !isStatic);
    const classes = cx('mg-drawer', side === 'end' && 'mg-drawer--end', isStatic && 'mg-drawer--static', className);
    const Title = titleAs ?? (isStatic ? 'p' : 'h2');
    const content = (_jsxs(_Fragment, { children: [_jsxs("div", { className: "mg-drawer__head", children: [_jsx(Title, { className: "mg-drawer__title", id: isStatic ? undefined : titleId, children: title }), _jsx(Button, { variant: "ghost", size: "sm", iconOnly: true, glyph: "\u00D7", "aria-label": closeLabel, "data-mg-close": isStatic ? undefined : '' })] }), _jsx("div", { className: "mg-drawer__body", children: children })] }));
    if (isStatic) {
        // a documentation preview: a plain panel, no <dialog>, so no ref and no modal behaviour
        return (_jsx("div", { ...rest, className: classes, role: "presentation", children: content }));
    }
    return (_jsx("dialog", { ...rest, ref: mergedRef, className: classes, "aria-labelledby": rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : titleId), "data-mg-busy": busy ? '' : undefined, "data-mg-backdrop": backdrop === 'static' ? 'static' : undefined, "data-mg-scroll": scroll === 'start' ? 'start' : undefined, "data-mg-hotkey": hotkey, children: content }));
});
