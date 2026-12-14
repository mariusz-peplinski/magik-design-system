<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Link/Link.tsx or its stories. -->
# Link

Text link in ink with an accent underline; `quiet` for footers and meta.

`import { Link } from 'magik-design-system/react';` · group: Actions · Storybook id: `components-link`

A text link: ink with an accent underline that thickens on hover.

## Use when

- Navigation that reads as text: a link in a toolbar, a list, a footer or a meta line.

## Avoid when

- The link sits inside running text: a plain `<a>` gets the same look from the base.

## Alternatives

- **Button**: an action, or navigation that should look like an action (`Button` with `href`).
- plain `<a>` in running text: inside `.mg` it already looks like this link.

## Rules

- SHOULD: Use `quiet` for footers and meta.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| quiet | `boolean` | `false` | The quiet link of footers and meta lines: secondary ink, and the accent underline only on hover (`mg-link--quiet`). |
| children | `ReactNode` |  | The link text: say where it goes ("Search documentation"), not "click here". |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Default text link: ink with an accent underline.

```tsx
const Default = () => <Link href="#links">Search documentation</Link>;
```

### Quiet

Quiet link for footers and meta lines.

```tsx
const Quiet = () => <Link href="#links" quiet>Changelog</Link>;
```

### In Running Text

Links inside running text stay plain `<a>`: the base styles them.

```tsx
const InRunningText = () => (
  <p>
    Text with a <a href="#links">plain link</a> inside.
  </p>
);
```

## Classes

Renders `mg-link`, `mg-link--quiet`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#links
