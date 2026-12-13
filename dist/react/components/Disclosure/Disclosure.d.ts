import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
export interface DisclosureProps extends Omit<ComponentPropsWithoutRef<'details'>, 'open' | 'children'> {
    /** The summary line that opens and closes it: what is folded away ("Tool calls", "Raw output"). */
    summary: ReactNode;
    /** A count or a duration on the right of the summary (`mg-disclosure__meta`): `"3 · 4.2 s"`, `"212 lines"`. */
    meta?: ReactNode;
    /**
     * Whether it is open, when your code keeps that state. A person's toggle is reported through
     * `onOpenChange`; if you do not take it into `open`, it is put back. Leave it undefined (and use
     * `defaultOpen`) to let the element keep its own state.
     */
    open?: boolean;
    /**
     * Whether it starts open, when `open` is not given.
     * @default false
     */
    defaultOpen?: boolean;
    /** Called when a person opens or closes it (the native `toggle` event), not when `open` changes it. */
    onOpenChange?: (open: boolean) => void;
    /** The folded content (`mg-disclosure__body`): a run log, a table, a paragraph. */
    children?: ReactNode;
}
/**
 * A native `<details class="mg-disclosure">` that folds away a log or a secondary detail. It works
 * without the script: the summary toggles it with a click, Enter or Space, and the CSS chevron
 * turns down when it is open.
 *
 * @summary Native details/summary that folds away a log or detail; a meta count or duration on the right.
 * @useWhen Secondary detail (tool calls, raw output, a long log) would crowd the view but must stay one click away.
 * @alternative Tabs: switching between sibling views of the same size.
 * @alternative Dialog: content that needs a decision before going on.
 * @see docs/components.md#disclosure
 * @import import { Disclosure } from 'magik-design-system/react';
 */
export declare const Disclosure: import("react").ForwardRefExoticComponent<DisclosureProps & import("react").RefAttributes<HTMLDetailsElement>>;
