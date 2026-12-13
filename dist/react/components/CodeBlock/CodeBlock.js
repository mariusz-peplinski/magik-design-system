'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, forwardRef, isValidElement, useId, } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * `#id` as a CSS selector, escaped like `CSS.escape` but without the DOM, so the server and the
 * browser render the same attribute. js/magik.js passes a `#…` reference to `querySelector` as is,
 * and copies the reference text itself when the selector does not resolve.
 */
function idSelector(id) {
    const chars = Array.from(id);
    const escaped = chars
        .map((ch, i) => {
        const cp = ch.codePointAt(0);
        const leadingDigit = cp >= 0x30 && cp <= 0x39 && (i === 0 || (i === 1 && chars[0] === '-'));
        if (cp === 0)
            return '�';
        if (leadingDigit || cp < 0x20 || cp === 0x7f)
            return `\\${cp.toString(16)} `;
        if (cp >= 0x80 || /[\w-]/.test(ch))
            return ch;
        return `\\${ch}`;
    })
        .join('');
    return `#${id === '-' ? '\\-' : escaped}`;
}
const escapeHtml = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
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
export const CodeBlock = forwardRef(function CodeBlock(props, ref) {
    const { caption, meta, copy = true, copyLabel = 'Copy', copiedLabel, compact = false, codeId, className, children, ...rest } = props;
    const autoId = useId();
    const id = codeId ?? autoId;
    const items = Children.toArray(children);
    const lined = items.length > 0 && items.every((c) => isValidElement(c) && c.type === CodeLine);
    const code = lined ? items.flatMap((line, i) => (i === 0 ? [line] : ['\n', line])) : children;
    const hasCaption = caption !== undefined || meta !== undefined || copy;
    return (_jsxs("figure", { ...rest, ref: ref, className: cx('mg-code', compact && 'mg-code--compact', className), children: [hasCaption && (_jsxs("figcaption", { className: "mg-code__caption", children: [_jsx("span", { children: caption }), meta !== undefined && _jsx("span", { className: "mg-mono", children: meta }), copy && (_jsx("button", { type: "button", className: cx('mg-btn', 'mg-btn--ghost', compact ? 'mg-btn--xs' : 'mg-btn--sm'), "data-mg-copy": idSelector(id), "data-mg-copied": copiedLabel, 
                        // js/magik.js swaps this text for "Copied" and back: React must not own the text node
                        dangerouslySetInnerHTML: { __html: escapeHtml(copyLabel) } }))] })), _jsx("pre", { className: "mg-code__pre", children: _jsx("code", { id: id, children: code }) })] }));
});
/**
 * One numbered line of a `CodeBlock` (`span.mg-code__line`). Give the block one `CodeLine` per
 * line; it puts the line breaks between them.
 *
 * @summary One numbered line of a CodeBlock.
 * @useWhen A CodeBlock shows line numbers: one CodeLine per line.
 * @see docs/components.md#code-block
 * @import import { CodeLine } from 'magik-design-system/react';
 */
export const CodeLine = forwardRef(function CodeLine(props, ref) {
    const { className, ...rest } = props;
    return _jsx("span", { ...rest, ref: ref, className: cx('mg-code__line', className) });
});
const TOKEN_CLASS = {
    keyword: 'mg-tk-kw',
    function: 'mg-tk-fn',
    string: 'mg-tk-str',
    comment: 'mg-tk-com',
    variable: 'mg-tk-var',
};
/**
 * A syntax-coloured token inside a `CodeLine` (`mg-tk-kw`, `-fn`, `-str`, `-com`, `-var`). Map your
 * highlighter's token types onto these five.
 *
 * @summary Syntax-coloured token (keyword, function, string, comment, variable) in a CodeBlock.
 * @useWhen Colouring code by syntax: map a highlighter's token types onto the five tokens.
 * @see docs/components.md#code-block
 * @import import { CodeToken } from 'magik-design-system/react';
 */
export const CodeToken = forwardRef(function CodeToken(props, ref) {
    const { kind, className, ...rest } = props;
    return _jsx("span", { ...rest, ref: ref, className: cx(TOKEN_CLASS[kind], className) });
});
