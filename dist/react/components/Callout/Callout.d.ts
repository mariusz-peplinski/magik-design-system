import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
export interface CalloutProps extends Omit<ComponentPropsWithoutRef<'aside'>, 'aria-label'> {
    /**
     * The label notched into the top edge ("In brief", "Disclaimer", "Method"), also the aside's
     * `aria-label`, so it is a named landmark. A word or two: it stays on one line.
     */
    label: string;
    /**
     * Dashed edge and mute text (`mg-callout--quiet`), for a disclaimer or a side note.
     * @default false
     */
    quiet?: boolean;
    /** The content: paragraphs and lists, read in the text's size. */
    children?: ReactNode;
}
/**
 * A box inside an article (`aside.mg-callout`) with its label notched into the top edge like a
 * plate: "In brief" over a summary, "Disclaimer" at the end of a legal text, "Method" over a note on
 * how the piece was made. It is part of the text and reads in the text's size; in `Prose` it gets
 * room above and below. The label is repeated as the aside's `aria-label`, so it is a named
 * landmark.
 *
 * @summary Labelled box inside an article ("In brief", "Disclaimer"); `quiet` for a disclaimer or side note.
 * @useWhen A summary, a method note or a disclaimer that belongs to the text of an article.
 * @avoidWhen A status the reader has to notice: that is an `Alert`; a callout is part of the text.
 * @alternative Alert: a status the reader has to notice.
 * @should Keep the label to a word or two: it stays on one line.
 * @should Use `quiet` for a disclaimer or a side note.
 * @see docs/components.md#callout
 * @import import { Callout } from 'magik-design-system/react';
 */
export declare const Callout: import("react").ForwardRefExoticComponent<CalloutProps & import("react").RefAttributes<HTMLElement>>;
