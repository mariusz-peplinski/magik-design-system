<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Kbd/Kbd.tsx or its stories. -->
# Kbd

One keyboard key as a key cap (`Esc`); group a chord in Keys.

`import { Kbd } from 'magik-design-system/react';` · group: Actions · Storybook id: `components-kbd`

One key cap, in Mono.

## Use when

- Naming a key in a hint, a help text, a menu row or a tooltip.

## Alternatives

- **Keys**: a chord (`Ctrl` `K`) or a pair of keys with a word after them.
- **Button `shortcut`**: the shortcut of the button's own action, inside the button.
- **InlineCode**: code, a parameter or a path in running text, not a key.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The key as printed on the keyboard: `Ctrl`, `K`, `Esc`, `↑`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Chord

Chord of keys pressed together (`Ctrl` `K`), grouped in Keys.

```tsx
const Chord = () => (
  <Keys>
    <Kbd>Ctrl</Kbd>
    <Kbd>K</Kbd>
  </Keys>
);
```

### Single Key

A single key (`Esc`).

```tsx
const SingleKey = () => <Kbd>Esc</Kbd>;
```

### Keys With Word

A key pair with its word (`↑` `↓` select), as in a list's footer hint.

```tsx
const KeysWithWord = () => (
  <Keys>
    <Kbd>↑</Kbd>
    <Kbd>↓</Kbd> select
  </Keys>
);
```

## Keys

Groups the Kbd caps of a chord (`Ctrl` `K`) or of a key pair with its word.

`import { Keys } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | `Kbd` elements, one per key, optionally followed by a word that says what they do ("select"). |

## Classes

Renders `mg-kbd`, `mg-keys`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#keys-and-inline-code
