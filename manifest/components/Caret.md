<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Caret/Caret.tsx or its stories. -->
# Caret

Decorative `^` mark (accent): the brand mark and the marker of what is current.

`import { Caret } from 'magik-design-system/react';` · group: Marks · Storybook id: `components-caret`

The `^` mark: Magik's brand mark and its "current" marker.

## Use when

- Marking what is current: the current nav item, table row or palette option, a kicker.
- Building a wordmark: use `Wordmark`, which renders the caret for you.

## Avoid when

- Anything but the wordmark, the current item, a kicker, row hover or a list bullet: the `^` is used nowhere else.

## Alternatives

- **Wordmark**: the caret and a product name as the home link.
- **Kicker**: the caret before a small uppercase line above a title.

## Rules

- MUST: Tell the current state with `aria-current` or `aria-selected` as well: the caret is `aria-hidden`.
- MUST NOT: Add a second brand mark: a site with its own logo keeps its logo, and the `^` then only marks what is current.
- SHOULD: Use `mute` for the hover form of the marker.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| mute | `boolean` | `false` | The hover form (`mg-caret--mute`): mute grey instead of the accent, for the row or nav item under the pointer rather than the current one. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Current

`^` before the current item; the item itself carries `aria-current`.

```tsx
const Current = () => <a href="#runs" aria-current="page">
  <Caret /> Runs
</a>;
```

### In Wordmark

Wordmark: caret + product name as the home link.

```tsx
const InWordmark = () => <Wordmark href="#caret">gżegżółka</Wordmark>;
```

### Before Kicker

Kicker: caret before a small uppercase line above a title.

```tsx
const BeforeKicker = () => (
  <Kicker>
    <a href="#caret">Logbook · version 0.9</a>
  </Kicker>
);
```

## More stories

- Mute: Mute caret, the hover form of the marker. (variant, no snippet)

## Wordmark

Caret + product name as the home link of a site or app header.

`import { Wordmark } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The product name, in Sans. |

## Kicker

Small uppercase line above a title, led by the caret.

`import { Kicker } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The kicker text, or a link (a section or a version). |

## Classes

Renders `mg-caret`, `mg-caret--mute`, `mg-kicker`, `mg-wordmark`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#caret-
- docs/guidelines.md#marks
- docs/ascii.md#colour
