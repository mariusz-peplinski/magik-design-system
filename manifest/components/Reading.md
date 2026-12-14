<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Reading/Reading.tsx or its stories. -->
# Reading

Reading mode for a section: running text at 16/27 and a 760px prose measure; for sites and documents.

`import { Reading } from 'magik-design-system/react';` · group: Foundations · Storybook id: `components-reading`

Reading mode for one section (`mg-reading`): running text becomes body 16/27 and `Prose` gets the wider reading measure (`--mg-measure-reading`, 760px instead of 680px).

## Use when

- A site page or a document shows long running text: an article, a changelog, documentation.

## Avoid when

- An app screen: interface text stays 14/20.

## Alternatives

- **Text**: one paragraph in the body size (`variant="body"`) without changing the section.
- **Prose**: its `reading` prop puts one Prose block in reading mode, without a wrapper around the section.

## Rules

- SHOULD: Put it on the root (`<html class="mg mg-reading">`) for a site or document, and on a section only when the rest of the page is an app.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| as | `'div'\|'section'\|'article'\|'main'` | `'div'` | The element. |
| children | `ReactNode` |  | The running text: paragraphs, a `Prose` article, a document. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Section

A section in reading mode: running text at 16/27, a wider prose measure.

```tsx
const Section = () => <Reading as="article"><p>{TEXT}</p></Reading>;
```

## More stories

- Compared: App text (14/20) next to reading mode (16/27). (variant, no snippet)

## Classes

Renders `mg-reading`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#reading-mode
- docs/guidelines.md#adjustable
