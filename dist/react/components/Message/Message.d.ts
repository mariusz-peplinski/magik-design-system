import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
/**
 * Who wrote the message: `other` (another person, a bubble on the left), `user` (you, a bubble on
 * the right), `agent` (an answer across the thread, not a bubble), `system` (a quiet notice).
 */
export type MessageVariant = 'other' | 'user' | 'agent' | 'system';
/** A person's or agent's colour from the extended palette, shown as the square of an inline tag. */
export type MessageSwatch = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'violet';
export interface MessageProps extends Omit<ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML'> {
    /**
     * Who wrote it: `other` (a person, bubble on the left), `user` (you, bubble on the right),
     * `agent` (an answer: a speaker line over dense prose, the full width of the thread), `system`
     * (a quiet notice across the thread).
     * @default 'other'
     */
    variant?: MessageVariant;
    /**
     * A small caps label over the bubble ("You · 14:02"), for a message with no speaker line. Not on
     * `agent` or `system`.
     */
    label?: ReactNode;
    /** The speaker's name, at the start of the speaker line. On `agent` it is set as an inline tag. */
    name?: ReactNode;
    /** The speaker's colour: the name becomes an inline `Tag` with that square. */
    swatch?: MessageSwatch;
    /**
     * The meta, in Mono, in one piece: time, model, duration and tokens joined with `·`, the most
     * important part first, because a short line cuts it from its end.
     */
    meta?: ReactNode;
    /**
     * The meta's `title`, the full text for a mouse user when the line cuts it. Defaults to `meta`
     * when it is a string and the actions are revealed (the only case where the meta is cut).
     */
    metaTitle?: string;
    /**
     * Anything else in the speaker line, between the name and the meta, such as a status label for
     * a failed answer. It keeps its width; only the meta gives way.
     */
    status?: ReactNode;
    /** Actions at the end of the speaker line (on its inner side for `user`): `Button`s with `size="xs"`. */
    actions?: ReactNode;
    /**
     * Show the actions only on hover and keyboard focus (`mg-msg__actions--reveal`). Until then they
     * take no room; they appear over the end of the line, so nothing moves under the pointer. On
     * touch screens they always show.
     * @default false
     */
    revealActions?: boolean;
    /**
     * The body is rendered Markdown, set as dense `Prose`, instead of plain text that keeps its line
     * breaks. Defaults to true on `agent` and when `html` is given.
     */
    markdown?: boolean;
    /** The body as rendered Markdown in an HTML string (sanitize it first). Leave `children` out. */
    html?: string;
    /** The body: plain text (its line breaks are kept), or Markdown rendered as React elements with `markdown`. */
    children?: ReactNode;
}
/**
 * A message in a chat thread (`.mg-msg`). What a person wrote is a square bubble on the raised
 * plane: `other` on the left, `user` (you) on the right under a small caps `label`. A plain-text
 * body keeps the line breaks of its text; a Markdown body (`markdown` or `html`) is dense prose and
 * wraps normally. `system` is a quiet notice across the thread.
 *
 * An agent's answer is not a bubble: `agent` is a speaker line (the name as an inline tag, the mono
 * meta, the actions at its end) over a dense-prose body, the full width of the thread. A person's
 * message takes the same speaker line when it has `name`, `meta` or `actions`; on `user` it is
 * right-aligned with the actions on its inner side. With `revealActions` the actions show on hover
 * and keyboard focus; the speaker line then stays on one row and a long meta is cut with an
 * ellipsis.
 *
 * A message with a speaker line renders as an `article`, so its `header` is not read as the page's
 * banner; the others render as a `div`.
 *
 * @summary Chat message: a person's bubble (other, user), an agent's answer (speaker line over dense prose) or a system notice.
 * @useWhen Showing a conversation with people and agents: a chat thread, an agent session, comments on a run.
 * @alternative Prose: an answer shown on its own, outside a thread.
 * @alternative Composer: the box where the next message is written.
 * @must Put `confirm` on a Delete among revealed actions (`<Button variant="danger" size="xs" confirm="Click again to delete the message">`): it sits where a pointer may come to rest.
 * @mustNot Keep an armed state of your own for that Delete: js/magik.js arms it and lets the second click through to `onClick`.
 * @should Keep the meta in one piece with the most important part first: a short line cuts it from its end.
 * @should Put anything else in the speaker line (a status for a failed answer) in `status`, between the name and the meta.
 * @see docs/components.md#message
 * @see AGENTS.md (confirm-once)
 * @import import { Message } from 'magik-design-system/react';
 */
export declare const Message: import("react").ForwardRefExoticComponent<MessageProps & import("react").RefAttributes<HTMLElement>>;
export interface MentionProps extends ComponentPropsWithoutRef<'span'> {
    /** The person's or agent's colour: the mention becomes an inline tag with that square. */
    swatch?: MessageSwatch;
    /** The mention as written, with its `@` (`@sójka-2`). */
    children?: ReactNode;
}
/**
 * An @mention in message text (`.mg-mention`): ink and medium against the grey answer text, kept on
 * one line. With `swatch` it also carries the person's square, as an inline tag.
 *
 * @summary Mention of a person in a message body; `swatch` adds the person's colour square.
 * @useWhen Naming a person in message text, with their colour square when they have one.
 * @see docs/components.md#message
 * @import import { Mention } from 'magik-design-system/react';
 */
export declare const Mention: import("react").ForwardRefExoticComponent<MentionProps & import("react").RefAttributes<HTMLSpanElement>>;
