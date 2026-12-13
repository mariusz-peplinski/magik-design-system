<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Breadcrumbs/Breadcrumbs.tsx or its stories. -->
# Breadcrumbs

Path to the current page: an ordered list of links in a labelled nav; the last item is the current page.

`import { Breadcrumbs } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-breadcrumbs`

Breadcrumbs: the path from the top level to the current page, as an ordered list in a labelled `nav`, with `/` between the steps.

## Use when

- A page deep in a hierarchy (workspace → runs → one run) needs a way back up.

## Alternatives

- **TabNav**: switching between sections at the same level.

## Rules

- MUST: End with the current page, as a `BreadcrumbItem` without `href` (it carries `aria-current="page"`).

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The accessible name of the navigation (`aria-label` on the `nav`), such as "Breadcrumbs". |
| children | `ReactNode` |  | `BreadcrumbItem` elements, from the top level down to the current page. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Links to the levels above, ending with the current page (no `href`).

```tsx
const Default = () => <Breadcrumbs label="Breadcrumbs">
  <BreadcrumbItem href="#crumbs">Pracownia Źdźbło</BreadcrumbItem>
  <BreadcrumbItem href="#crumbs">Runs</BreadcrumbItem>
  <BreadcrumbItem>GŻ-412</BreadcrumbItem>
</Breadcrumbs>;
```

## BreadcrumbItem

One step of Breadcrumbs: a link, or (without `href`) the current page.

`import { BreadcrumbItem } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The step's name. |
| href | `string` |  | The step's address. |

## Classes

Renders `mg-crumbs`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#breadcrumbs
