import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
export interface CountProps extends ComponentPropsWithoutRef<'span'> {
    /**
     * Without the frame: a bare muted number, for a quiet count after a label.
     * @default false
     */
    plain?: boolean;
    /**
     * Words after the number that only screen readers hear (`mg-sr`), so "3" in a nav item is read
     * as "3 new". Leave it out when the number speaks for itself.
     */
    hiddenLabel?: string;
    /** The number, in Mono. */
    children?: ReactNode;
}
/**
 * A count: a small framed number in Mono that sits next to a tab or a nav item ("All 6",
 * "Inbox 3"). `plain` drops the frame. In the documented sidebar the unread count of the inbox
 * carries " new" for screen readers only: that is `hiddenLabel`.
 *
 * @summary Small framed number next to a tab, nav or sidebar item; `plain` without the frame.
 * @useWhen A tab, nav item or sidebar link shows how many items it holds or how many are new.
 * @alternative Tag: a category, not a number.
 * @alternative Status: the state of a run or task.
 * @see docs/components.md#tags-and-counts
 * @import import { Count } from 'magik-design-system/react';
 */
export declare const Count: import("react").ForwardRefExoticComponent<CountProps & import("react").RefAttributes<HTMLSpanElement>>;
