'use client';
/*
 * The bridge between React and js/magik.js.
 *
 * js/magik.js is a classic side-effect script (window.Magik). Clicks, keys, dialogs, menus and
 * confirm-once buttons are delegated from `document`, so React markup needs nothing for those.
 * Pieces the script draws into or measures once (spinners, bars, sparks, ASCII, indicators,
 * registration marks) need `Magik.init(element)` after they mount: that is `useMagikInit`.
 *
 * Rules this file encodes (see docs/dev/conventions.md):
 * - The script is optional at runtime. Every call is `window.Magik?.…`, so markup still renders
 *   (CSS only) when the consumer has not imported `magik-design-system`.
 * - SSR-safe: nothing here touches `window` during render. Callback refs and effects only run in
 *   the browser.
 * - `Magik.init` is idempotent per element (a WeakSet inside the script), so StrictMode's
 *   double-invoked refs and effects are harmless. It also captures settings once per element:
 *   when a prop the script reads at init changes, give the element a new `key` so React mounts a
 *   fresh node and the ref runs `init` on it.
 */
import { useCallback, useMemo, version, type Ref, type RefCallback } from 'react';

/**
 * React 19 runs the function a callback ref returns when the node detaches. React 18 warns about
 * a returned function and calls the ref with `null` instead, which `mergeRefs` handles too.
 */
const REF_CLEANUP = Number.parseInt(version, 10) >= 19;

/**
 * A callback ref that runs `window.Magik.init(node)` when React attaches the node (and again for
 * every new node React swaps in, for example after a `key` change). No-op without js/magik.js.
 *
 * @example
 * const initRef = useMagikInit<HTMLSpanElement>();
 * return <span ref={initRef} className="mg-spinner" aria-hidden="true">⣶</span>;
 */
export function useMagikInit<T extends Element>(): RefCallback<T> {
  return useCallback((node: T | null) => {
    if (node) window.Magik?.init(node);
  }, []);
}

/**
 * Sets every ref (object or callback) to the same node. On React 19 it returns a cleanup that
 * runs the refs' own cleanups; on React 18 React calls it with `null` on detach.
 */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node: T | null) => {
    const cleanups: Array<() => void> = [];
    for (const ref of refs) {
      if (typeof ref === 'function') {
        const cleanup = ref(node);
        cleanups.push(typeof cleanup === 'function' ? cleanup : () => ref(null));
      } else if (ref) {
        ref.current = node;
        cleanups.push(() => { ref.current = null; });
      }
    }
    if (!REF_CLEANUP) return undefined;
    return () => { for (const c of cleanups) c(); };
  };
}

/**
 * `mergeRefs`, memoised on the refs, so React does not detach and re-attach on every render. The
 * refs array is the dependency list on purpose: a new ref (or a new callback ref) gives a new
 * merged callback, so React detaches the old refs and attaches the new ones, as it would for a
 * single ref. The count of refs at a call site never changes.
 */
export function useMergedRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return useMemo(() => mergeRefs(...refs), refs);
}
