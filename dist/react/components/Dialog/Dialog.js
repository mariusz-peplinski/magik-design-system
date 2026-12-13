'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, useRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
import { useModal } from '../../internal/useModal.js';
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
export const Dialog = forwardRef(function Dialog(props, ref) {
    const { title, description, footer, open, onOpenChange, size = 'default', overflow = false, busy = false, backdrop = 'close', scroll = 'reveal', hotkey, static: isStatic = false, titleAs, className, children, ...rest } = props;
    const titleId = useId();
    const textId = useId();
    const dialogRef = useRef(null);
    const mergedRef = useMergedRefs(ref, dialogRef);
    useModal(dialogRef, open, onOpenChange, !isStatic);
    const classes = cx('mg-dialog', isStatic && 'mg-dialog--static', size !== 'default' && `mg-dialog--${size}`, overflow && 'mg-dialog--overflow', className);
    const Title = titleAs ?? (isStatic ? 'p' : 'h2');
    const body = (_jsxs("div", { className: "mg-dialog__body", children: [_jsx(Title, { className: "mg-dialog__title", id: isStatic ? undefined : titleId, children: title }), description !== undefined && (_jsx("p", { className: "mg-dialog__text", id: isStatic ? undefined : textId, children: description })), children] }));
    const foot = footer !== undefined && _jsx("div", { className: "mg-dialog__footer", children: footer });
    if (isStatic) {
        // a documentation preview: a plain panel, no <dialog>, so no ref and no modal behaviour
        return (_jsxs("div", { ...rest, className: classes, role: "presentation", children: [body, foot] }));
    }
    return (_jsx("dialog", { ...rest, ref: mergedRef, className: classes, "aria-labelledby": rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : titleId), "aria-describedby": rest['aria-describedby'] ?? (description !== undefined ? textId : undefined), "data-mg-busy": busy ? '' : undefined, "data-mg-backdrop": backdrop === 'static' ? 'static' : undefined, "data-mg-scroll": scroll === 'start' ? 'start' : undefined, "data-mg-hotkey": hotkey, children: _jsxs("form", { method: "dialog", children: [body, foot] }) }));
});
