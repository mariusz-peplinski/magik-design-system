'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface InlineCodeProps extends ComponentPropsWithoutRef<'code'> {
  /** The code, a parameter, a path or a token name, as written: `?q=`, `--mg-ink`. */
  children?: ReactNode;
}

/**
 * Code in running text: a parameter, a path, a token or a command, framed in Mono at a slightly
 * smaller size than the text around it.
 *
 * @summary Code, a path or a parameter inside running text, framed in Mono.
 * @useWhen A short piece of code sits inside a sentence of UI text or prose.
 * @avoidWhen The code is longer than a line or should be copied: use a `CodeBlock`.
 * @alternative Kbd: a key on the keyboard, not code.
 * @alternative CodeBlock: several lines of code, with a caption and a copy button.
 * @see docs/components.md#keys-and-inline-code
 * @import import { InlineCode } from 'magik-design-system/react';
 */
export const InlineCode = forwardRef<HTMLElement, InlineCodeProps>(function InlineCode(props, ref) {
  const { className, children, ...rest } = props;
  return (
    <code {...rest} ref={ref} className={cx('mg-icode', className)}>
      {children}
    </code>
  );
});
