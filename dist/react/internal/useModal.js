'use client';
/*
 * The React side of a native modal <dialog> (mg-dialog, mg-drawer, mg-palette) that js/magik.js
 * opens and closes. Shared by Dialog, Drawer and CommandPalette; not exported from the package.
 *
 * - `open` is a request: when it becomes true the hook calls Magik.dialog.open (showModal with the
 *   entry animation and the focus rules), when it becomes false Magik.dialog.close (the fade, then
 *   the native close). Without js/magik.js it falls back to showModal() / close().
 * - The dialog also opens and closes without React: Escape, the backdrop, data-mg-close, a
 *   form method="dialog" submit, a data-mg-open opener, a data-mg-hotkey. Every such change is
 *   reported through onOpenChange (native `close` event, and the script's `magik:open`), so the
 *   parent's state follows it. A user close is never undone: `busy` (data-mg-busy) is the
 *   documented way to keep a dialog open.
 * - StrictMode runs the effects twice on mount: the second Magik.dialog.open is a no-op on an open
 *   dialog, and the cleanup does nothing while the node is still in the document.
 * - Unmounted while open: React has already detached the node when a passive effect's cleanup
 *   runs, so the cleanup closes it (no stale top layer) and puts focus back on the opener.
 */
import { useEffect, useRef } from 'react';
export function useModal(ref, open, onOpenChange, enabled) {
    // the latest props, read by listeners that are attached once
    const openRef = useRef(open);
    openRef.current = open;
    const changeRef = useRef(onOpenChange);
    changeRef.current = onOpenChange;
    const openerRef = useRef(null);
    // report changes made outside the `open` prop
    useEffect(() => {
        const d = ref.current;
        if (!d || !enabled)
            return;
        const onOpen = (e) => {
            if (e.target !== d)
                return; // a nested dialog's magik:open bubbles through this one
            if (openRef.current !== true)
                changeRef.current?.(true, '');
        };
        const onClose = (e) => {
            if (e.target !== d || d.open)
                return;
            if (openRef.current !== false)
                changeRef.current?.(false, d.returnValue);
        };
        d.addEventListener('magik:open', onOpen);
        d.addEventListener('close', onClose);
        return () => {
            d.removeEventListener('magik:open', onOpen);
            d.removeEventListener('close', onClose);
        };
    }, [ref, enabled]);
    // drive the dialog from the `open` prop
    useEffect(() => {
        const d = ref.current;
        if (!d || !enabled || open === undefined)
            return;
        const magik = window.Magik;
        if (open) {
            if (!d.open)
                openerRef.current = document.activeElement;
            // idempotent, and cancels a fade-out still running (closed and reopened within 320ms)
            if (magik)
                magik.dialog.open(d);
            else if (!d.open)
                d.showModal();
        }
        else if (d.open) {
            if (magik)
                magik.dialog.close(d);
            else
                d.close();
        }
    }, [ref, enabled, open]);
    // unmounted while open
    useEffect(() => {
        const d = ref.current;
        if (!d || !enabled)
            return;
        return () => {
            // StrictMode's simulated unmount (and a change of `enabled`) keeps the node in the document
            if (d.isConnected || !d.open)
                return;
            d.close();
            const opener = openerRef.current;
            const active = document.activeElement;
            if (opener?.isConnected && typeof opener.focus === 'function' && (!active || active === document.body)) {
                opener.focus({ preventScroll: true });
            }
        };
    }, [ref, enabled]);
}
