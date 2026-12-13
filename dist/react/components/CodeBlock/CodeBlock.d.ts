import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
export interface CodeBlockProps extends Omit<ComponentPropsWithoutRef<'figure'>, 'children'> {
    /** The caption's label, at its start: the language and what the code is ("JavaScript · query normalisation", "shell"). */
    caption?: ReactNode;
    /**
     * Text at the end of the caption, in Mono (`mg-mono`): an exit code, a duration ("exit 0 · 1.4 s").
     * For output, in a caption without the copy button.
     */
    meta?: ReactNode;
    /**
     * A Copy button in the caption that copies the code (`data-mg-copy`, run by js/magik.js). It
     * reads "Copied" for 1.6 s after a copy.
     * @default true
     */
    copy?: boolean;
    /**
     * The copy button's label.
     * @default 'Copy'
     */
    copyLabel?: string;
    /** What the copy button reads for 1.6 s after a copy (`data-mg-copied`). Unset, "Copied". */
    copiedLabel?: string;
    /**
     * A 30px caption and tighter text (`mg-code--compact`), for chat answers, cards and dialogs; the
     * copy button is then extra small.
     * @default false
     */
    compact?: boolean;
    /** The `id` of the `<code>` element, which the copy button points at. Generated when unset. */
    codeId?: string;
    /**
     * The code: a string, or one `CodeLine` per line (numbered), whose tokens can be `CodeToken`s.
     * Lines given as `CodeLine`s are joined with line breaks for you.
     */
    children?: ReactNode;
}
/**
 * A block of code (`figure.mg-code`) with a caption and a Copy button. Lines given as `CodeLine`s
 * are numbered; syntax colours come from the extended palette through `CodeToken`. `compact` has a
 * 30px caption and tighter text, for chat answers, cards and dialogs; a caption with text only (a
 * label and a `meta`, no button) keeps the same inset on both ends.
 *
 * The copy button is js/magik.js's `data-mg-copy`: it copies the text of the `<code>` element and
 * swaps the button's label for "Copied" for 1.6 s. The component keeps that label out of React's
 * reconciliation, so re-renders do not fight the swap. Without js/magik.js the button does nothing.
 *
 * @summary Code block with caption and Copy button (js/magik.js); `CodeLine` numbers lines, `compact` for chat and cards.
 * @useWhen Showing code or a command someone will read or copy: docs, a chat answer, a dialog.
 * @useWhen Showing the output of a command, with its exit code and duration in `meta` and no copy button.
 * @alternative Prose: inline code and plain fenced code inside rendered Markdown are styled by Prose itself.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`) for the copy button to copy.
 * @should Use `compact` inside chat answers, cards and dialogs.
 * @see docs/components.md#code-block
 * @import import { CodeBlock } from 'magik-design-system/react';
 */
export declare const CodeBlock: import("react").ForwardRefExoticComponent<CodeBlockProps & import("react").RefAttributes<HTMLElement>>;
export interface CodeLineProps extends ComponentPropsWithoutRef<'span'> {
    /** The line's code: text and `CodeToken`s. Empty for a blank line. */
    children?: ReactNode;
}
/**
 * One numbered line of a `CodeBlock` (`span.mg-code__line`). Give the block one `CodeLine` per
 * line; it puts the line breaks between them.
 *
 * @summary One numbered line of a CodeBlock.
 * @useWhen A CodeBlock shows line numbers: one CodeLine per line.
 * @see docs/components.md#code-block
 * @import import { CodeLine } from 'magik-design-system/react';
 */
export declare const CodeLine: import("react").ForwardRefExoticComponent<CodeLineProps & import("react").RefAttributes<HTMLSpanElement>>;
/** Kind of a syntax token, coloured from the extended palette. */
export type CodeTokenKind = 'keyword' | 'function' | 'string' | 'comment' | 'variable';
export interface CodeTokenProps extends ComponentPropsWithoutRef<'span'> {
    /** `keyword` (violet), `function` (cyan), `string` (orange), `comment` (muted), `variable` (ink). */
    kind: CodeTokenKind;
    /** The token's text. */
    children?: ReactNode;
}
/**
 * A syntax-coloured token inside a `CodeLine` (`mg-tk-kw`, `-fn`, `-str`, `-com`, `-var`). Map your
 * highlighter's token types onto these five.
 *
 * @summary Syntax-coloured token (keyword, function, string, comment, variable) in a CodeBlock.
 * @useWhen Colouring code by syntax: map a highlighter's token types onto the five tokens.
 * @see docs/components.md#code-block
 * @import import { CodeToken } from 'magik-design-system/react';
 */
export declare const CodeToken: import("react").ForwardRefExoticComponent<CodeTokenProps & import("react").RefAttributes<HTMLSpanElement>>;
