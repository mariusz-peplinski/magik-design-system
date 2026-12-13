<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Layer/Layer.tsx or its stories. -->
# Layer

A depth plane: 0 frame (window, sidebar), 1 panel (lists), 2 raised (detail, dialog); tone + 1px line.

`import { Layer } from 'magik-design-system/react';` · group: Foundations · Storybook id: `components-layer`

One of the three planes that give Magik its depth: frame (`0`), panel (`1`) and raised (`2`), set apart by surface tone and a 1px line, never by shadows.

## Use when

- A layout of your own needs the frame, panel or raised plane: an app shell, a list panel, a detail panel.

## Alternatives

- **Window**: the whole layered app shell (frame, sidebar, list panel, raised detail) in one component.
- **Card**: one item of content on the panel plane, with a head and actions.

## Rules

- MUST NOT: Add shadows, gradients, blur or glow for depth: depth is the three planes and 1px lines.
- SHOULD: Nest the planes in order: raised inside panel inside frame.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| level (required) | `0\|1\|2` |  | The plane (`mg-layer-<level>`). |
| as | `'div'\|'section'\|'aside'\|'article'\|'main'\|'nav'\|'header'\|'footer'` | `'div'` | The element. |
| children | `ReactNode` |  | The content of the plane. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Nested

Frame → panel → raised, nested as in an app; tone and 1px lines, no shadows.

```tsx
const Nested = () => <Layer level={0} style={{ padding: 14 }}>
  <Text variant="label">Layer 0 · frame</Text>
  <Layer level={1} style={{ marginTop: 10, padding: 14 }}>
    <Text variant="label">Layer 1 · panel</Text>
    <Layer level={2} style={{ marginTop: 10, padding: '14px 16px' }}>
      <Text variant="label">Layer 2 · raised</Text>
      <Text variant="ui" as="p" style={{ margin: '6px 0 0', color: 'var(--mg-ink-2)' }}>
        Detail panel, dialog, menu, toast.
      </Text>
    </Layer>
  </Layer>
</Layer>;
```

### Panel

Panel plane (level 1) for a list inside your own layout.

```tsx
const Panel = () => (
  <Layer level={1} as="section" aria-label="Runs" style={{ padding: 16 }}>
    A list of runs sits on the panel plane.
  </Layer>
);
```

### Raised

Raised plane (level 2) for a detail panel of your own.

```tsx
const Raised = () => (
  <Layer level={2} as="aside" aria-label="Run details" style={{ padding: 16 }}>
    The detail of the selected run.
  </Layer>
);
```

## Classes

Renders `mg-layer-0`, `mg-layer-1`, `mg-layer-2`, `mg-text-label`, `mg-text-ui`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#layers
- docs/guidelines.md#depth
