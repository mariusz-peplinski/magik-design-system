'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type Ref } from 'react';
import { cx } from '../../internal/cx.js';

/** Heading level of the rule's label (`h1`–`h6`). */
export type SectionRuleLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface SectionRuleProps extends Omit<ComponentPropsWithoutRef<'header'>, 'children'> {
  /** The label: a short heading in Sans capitals. A label too long for the line wraps. */
  children: ReactNode;
  /**
   * A short Mono note at the end of the line: a section number, a count, a reference ("02",
   * "GŻ-412 · 6.12.2026 → 6.2027"). It is decorative (`aria-hidden`), as in the demo, so anything a
   * reader needs belongs in the section too. Below 860px it loses its notches and a long one is
   * cut with an ellipsis: keep it short.
   */
  meta?: ReactNode;
  /**
   * Heading level of the label, to fit the page's outline.
   * @default 2
   */
  level?: SectionRuleLevel;
  /**
   * The small group heading inside panels (`mg-rule--sub`): `LABEL ────`, micro size, mute, no
   * notches and no meta. It renders the heading alone, without the `header`.
   * @default false
   */
  sub?: boolean;
  /** An `id` for the heading, so a section can name itself with `aria-labelledby`. */
  labelId?: string;
}

/**
 * A section rule opens a page section: `──┤ LABEL ├──── meta ──`. The lines are CSS borders; the
 * box-drawing glyphs only notch the label. `sub` is the small group heading inside panels.
 *
 * @summary Section heading drawn as a rule: ──┤ LABEL ├── meta ──; `sub` for group headings in panels.
 * @useWhen A page or a long view is divided into sections, each with a short label.
 * @useWhen A group of fields or values inside a panel needs a small heading (`sub`).
 * @alternative Plate: a framed box whose label is notched into its top edge.
 * @should Keep the meta short (a section number, a count): below 860px a long one is cut with an ellipsis.
 * @see docs/components.md#section-rule
 * @import import { SectionRule } from 'magik-design-system/react';
 */
export const SectionRule = forwardRef<HTMLElement, SectionRuleProps>(function SectionRule(props, ref) {
  const { meta, level = 2, sub = false, labelId, className, children, ...rest } = props;
  const Heading = `h${level}` as const;
  if (sub) {
    return (
      <Heading {...rest} ref={ref as Ref<HTMLHeadingElement>} id={labelId ?? rest.id} className={cx('mg-rule', 'mg-rule--sub', className)}>
        {children}
      </Heading>
    );
  }
  return (
    <header {...rest} ref={ref} className={cx('mg-rule', className)}>
      <Heading className="mg-rule__label" id={labelId}>
        {children}
      </Heading>
      {meta !== undefined && (
        <>
          <span className="mg-rule__line" />
          <span className="mg-rule__meta" aria-hidden="true">
            {meta}
          </span>
        </>
      )}
    </header>
  );
});
