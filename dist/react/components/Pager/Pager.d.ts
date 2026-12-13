import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
export interface PagerProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
    /** The page shown, counted from 1. */
    page: number;
    /** Items per page. */
    pageSize: number;
    /** Items in all. */
    total: number;
    /** Called with the page to show when a person presses an arrow. */
    onPageChange?: (page: number) => void;
    /**
     * The accessible name of the ← button.
     * @default 'Previous page'
     */
    previousLabel?: string;
    /**
     * The accessible name of the → button.
     * @default 'Next page'
     */
    nextLabel?: string;
    /**
     * The range between the arrows, in Mono. Defaults to "1–6 of 48" from `page`, `pageSize` and
     * `total`; give your own in the product's language.
     */
    children?: ReactNode;
}
/**
 * A pager: ← and → buttons around the range shown, in Mono ("1–6 of 48"). The arrows are disabled
 * on the first and the last page.
 *
 * @summary ← / → icon buttons around a Mono range ("1–6 of 48"); arrows disable at the ends.
 * @useWhen A table or list is split into pages and the person steps through them.
 * @see docs/components.md#pager
 * @import import { Pager } from 'magik-design-system/react';
 */
export declare const Pager: import("react").ForwardRefExoticComponent<PagerProps & import("react").RefAttributes<HTMLDivElement>>;
