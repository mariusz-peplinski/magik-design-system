<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/ThemeToggle/ThemeToggle.tsx or its stories. -->
# ThemeToggle

Light-theme switch (ghost button), handled by js/magik.js; hidden until the script runs.

`import { ThemeToggle } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-themetoggle`

A theme toggle: a quiet button that switches between the dark and the light theme (`data-mg-set-theme="toggle"`).

## Use when

- A site or app lets the person switch between the dark and the light theme, usually at the end of a Nav.

## Rules

- MUST: Label it for the light theme ("Light theme"): it is pressed while the theme is light.
- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it switches the theme and shows the button.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| size | `'md'\|'sm'\|'xs'` | `'sm'` | Height of the button. |
| children | `ReactNode` | `'Light theme'` | The label. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Light-theme switch, pressed while the theme is light.

```tsx
const Default = () => <ThemeToggle />;
```

## More stories

- Survives Rerender: Contract test: the script switches the theme and owns `aria-pressed` across re-renders. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--sm`, `mg-js-only`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#site-nav
- docs/install.md#themes
