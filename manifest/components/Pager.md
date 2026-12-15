<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Pager/Pager.tsx or its stories. -->
# Pager

← / → icon buttons around a Mono range ("1–6 of 48"); arrows disable at the ends.

`import { Pager } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-pager`

A pager: ← and → buttons around the range shown, in Mono ("1–6 of 48").

## Use when

- A table or list is split into pages and the person steps through them.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| page (required) | `number` |  | The page shown, counted from 1. |
| pageSize (required) | `number` |  | Items per page. |
| total (required) | `number` |  | Items in all. |
| onPageChange | `(page: number) => void` |  | Called with the page to show when a person presses an arrow. |
| previousLabel | `string` | `'Previous page'` | The accessible name of the ← button. |
| nextLabel | `string` | `'Next page'` | The accessible name of the → button. |
| children | `ReactNode` |  | The range between the arrows, in Mono. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### First Page

First page of a list: "1–6 of 48", ← disabled.

```tsx
const FirstPage = () => <Pager page={1} pageSize={6} total={48} />;
```

### Controlled

Controlled pager: `page` + `onPageChange` step through the list.

```tsx
const Controlled = function Render() {
  const [page, setPage] = useState(2);
  return <Pager page={page} pageSize={6} total={48} onPageChange={setPage} />;
};
```

## More stories

- Own Label: Own range text in another language: "7–12 z 48". (variant, no snippet)
- Stepping: Interaction test: arrows step pages and disable at the first and the last page. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--icon`, `mg-btn--secondary`, `mg-btn--sm`, `mg-btn__glyph`, `mg-pager`, `mg-pager__label`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#pager
