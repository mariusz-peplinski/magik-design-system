<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/SectionRule/SectionRule.tsx or its stories. -->
# SectionRule

Section heading drawn as a rule: ──┤ LABEL ├── meta ──; `sub` for group headings in panels.

`import { SectionRule } from 'magik-design-system/react';` · group: Marks · Storybook id: `components-sectionrule`

A section rule opens a page section: `──┤ LABEL ├──── meta ──`.

## Use when

- A page or a long view is divided into sections, each with a short label.
- A group of fields or values inside a panel needs a small heading (`sub`).

## Alternatives

- **Plate**: a framed box whose label is notched into its top edge.

## Rules

- SHOULD: Keep the meta short (a section number, a count): below 860px a long one is cut with an ellipsis.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children (required) | `ReactNode` |  | The label: a short heading in Sans capitals. |
| meta | `ReactNode` |  | A short Mono note at the end of the line: a section number, a count, a reference ("02", "GŻ-412 · 6.12.2026 → 6.2027"). |
| level | `1\|2\|3\|4\|5\|6` | `2` | Heading level of the label, to fit the page's outline. |
| sub | `boolean` | `false` | The small group heading inside panels (`mg-rule--sub`): `LABEL ────`, micro size, mute, no notches and no meta. |
| labelId | `string` |  | An `id` for the heading, so a section can name itself with `aria-labelledby`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### With Meta

Section heading with a short Mono meta at the end of the line.

```tsx
const WithMeta = () => (
  <SectionRule meta="GŻ-412 · 6.12.2026 → 6.2027">
    Three moments of work
  </SectionRule>
);
```

### Label Only

Label only; the line runs to the end.

```tsx
const LabelOnly = () => <SectionRule>Changelog</SectionRule>;
```

### Sub

Small group heading inside a panel (`sub`).

```tsx
const Sub = () => <SectionRule sub level={4}>Parameters</SectionRule>;
```

## More stories

- Numbered: Section number as the meta. (variant, no snippet)

## Classes

Renders `mg-rule`, `mg-rule--sub`, `mg-rule__label`, `mg-rule__line`, `mg-rule__meta`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#section-rule
