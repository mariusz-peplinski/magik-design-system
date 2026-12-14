<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Ornament/Ornament.tsx or its stories. -->
# Ornament

Pixel-blackletter heading (40/60/80px) for one masthead or chapter heading per page, on sites and documents only.

`import { Ornament } from 'magik-design-system/react';` · group: Foundations · Storybook id: `components-ornament`

A heading in the ornament face (`mg-text-ornament`): Old English Gothic Pixel PL, a pixel blackletter with Polish letters, the one very decorative voice in the system.

## Use when

- A site or document wants one decorative heading: a masthead, a chapter opening, a 404, a poster name.

## Avoid when

- The page is an app screen: the ornament face never appears in an app.

## Alternatives

- **Text**: every other heading, with `variant="display"` or `"hero"` for a large one.

## Rules

- MUST: Use it for one heading per page, a few short words.
- MUST: Use it on sites and documents only.
- MUST NOT: Use it in an app, for interface, labels, buttons or running text.
- MUST NOT: Set it in capitals only: blackletter in capitals is unreadable.
- MUST NOT: Add tracking, weight or italic, or a size other than the three fixed ones.
- SHOULD: Keep to ASCII, Polish letters, dashes, the ellipsis and Polish quotes: other characters fall back to Plex Sans.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| as (required) | `'h1'\|'h2'\|'h3'\|'h4'\|'p'` |  | The heading element. |
| size | `'sm'\|'md'\|'lg'` | `'md'` | One of the three fixed sizes, multiples of the font's 20px pixel grid: `sm` 40px (`mg-text-ornament--sm`), `md` 60px, `lg` 80px (`mg-text-ornament--lg`). |
| children | `ReactNode` |  | A few short words in mixed case. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Masthead

Masthead of a site or document: the one ornament heading, as the `h1`, at 80px.

```tsx
const Masthead = () => <Ornament as="h1" size="lg">Księga śladów</Ornament>;
```

### Chapter

Chapter opening at the default 60px.

```tsx
const Chapter = () => <Ornament as="h2">Zażółć gęślą jaźń</Ornament>;
```

### Small

Smallest size (40px), with Polish quotes.

```tsx
const Small = () => (
  <Ornament as="h3" size="sm">
    Rozdział 4: „Żadnych cieni”
  </Ornament>
);
```

## Classes

Renders `mg-text-ornament`, `mg-text-ornament--lg`, `mg-text-ornament--sm`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#ornament-face
- docs/guidelines.md#adjustable
- AGENTS.md (the rules that matter most)
