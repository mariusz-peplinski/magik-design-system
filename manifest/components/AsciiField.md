<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/AsciiField/AsciiField.tsx or its stories. -->
# AsciiField

Living ASCII texture for a site hero or boot screen, density rising toward a target; drawn by js/magik.js.

`import { AsciiField } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-asciifield`

A field: a large living texture whose density rises toward the element named by `target` (or the centre), with ripples running outward.

## Use when

- The first screen of a site, a login or boot screen, a section break: one per page.

## Avoid when

- The screen is a working app view: fields compete with the data; apps get marks and micro-texture.

## Alternatives

- **AsciiTrace**: a quiet ridge for a footer.
- **AsciiPiece**: a piece of the product's own subject.

## Rules

- MUST: Give the field a size (height and width, or `inset` in a positioned box): it fills its box and has no height of its own.
- MUST: Load js/magik.js (`import 'magik-design-system'`): it draws the field; without it the box stays empty unless it has a `firstFrame`.
- MUST NOT: Put a field behind working UI (an app's lists, tables or forms).
- SHOULD: Keep to one field (or one large plate) per page, usually in the hero.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| target | `string` |  | The id of the element the density rises toward (`data-mg-target`), such as the card of the hero; without it the field rises toward its centre. |
| fps | `number` |  | Frames per second (`data-mg-fps`), 1–10; the script's default is 8. |
| cells | `number` |  | Most cells drawn (`data-mg-cells`); the script's default is 6000, its floor 500. |
| speed | `number` |  | Speed of time (`data-mg-speed`), 0.05–4; the script's default is 0.4 (3–5% of cells change per frame). |
| seed | `number` |  | Seed of the noise (`data-mg-seed`): the same seed draws the same first frame at the same size. |
| size | `'md'\|'sm'` | `'md'` | `md` 12/14 by default; `sm` 10/12 for a denser field (`mg-ascii--sm`). |
| firstFrame | `readonly [far: string, mid: string, near: string]` |  | Frame 0 in the markup, one string per tone (far, mid, near; lines joined with `\n`), copied from what the script drew at the size the field will have. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Toward Target

Hero field whose density rises toward a target element.

```tsx
const TowardTarget = () => {
  const id = useId();
  return (
    <div style={{ position: 'relative', height: 300, overflow: 'hidden' }}>
      <AsciiField target={id} style={{ position: 'absolute', inset: 0 }} />
      <div id={id} style={{ position: 'absolute', left: '50%', top: '50%', width: 260, transform: 'translate(-50%, -50%)' }}>
        <span>GŻ-412</span>
        <p style={{ margin: '4px 0 0' }}>Migrate database to Postgres 17</p>
      </div>
    </div>
  );
};
```

### Free

Free field (section break), rising toward its centre, at 6 fps.

```tsx
const Free = () => (
  <AsciiField fps={6} style={{ width: '100%', height: 160 }} />
);
```

## More stories

- First Frame: First frame in the markup, for a hero that must be there without the script. (variant, no snippet)
- Survives Rerender: Contract test: the animated field survives re-renders; a new setting mounts a fresh field. (variant, no snippet)
- Target From Use Id: Contract test: a useId() target is found by the script. (variant, no snippet)
- First Frame Written Once: Contract test: firstFrame is written once; re-renders do not reset the drawing. (variant, no snippet)

## Classes

Renders `mg-ascii`, `mg-ascii--field`, `mg-ascii__art`, `mg-ascii__far`, `mg-ascii__mid`, `mg-ascii__near`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#field
- docs/ascii.md#when-to-use-it
- docs/ascii.md#frame-0-in-the-markup
