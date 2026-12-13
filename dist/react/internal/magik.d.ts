import { type Ref, type RefCallback } from 'react';
/**
 * A callback ref that runs `window.Magik.init(node)` when React attaches the node (and again for
 * every new node React swaps in, for example after a `key` change). No-op without js/magik.js.
 *
 * @example
 * const initRef = useMagikInit<HTMLSpanElement>();
 * return <span ref={initRef} className="mg-spinner" aria-hidden="true">⣶</span>;
 */
export declare function useMagikInit<T extends Element>(): RefCallback<T>;
/**
 * Sets every ref (object or callback) to the same node. On React 19 it returns a cleanup that
 * runs the refs' own cleanups; on React 18 React calls it with `null` on detach.
 */
export declare function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T>;
/**
 * `mergeRefs`, memoised on the refs, so React does not detach and re-attach on every render. The
 * refs array is the dependency list on purpose: a new ref (or a new callback ref) gives a new
 * merged callback, so React detaches the old refs and attaches the new ones, as it would for a
 * single ref. The count of refs at a call site never changes.
 */
export declare function useMergedRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T>;
