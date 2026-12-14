<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/KeyValueList/KeyValueList.tsx or its stories. -->
# KeyValueList

Key–value facts (executor, time, progress) with dotted leaders; values cut or, with `wrap`, wrapped.

`import { KeyValueList } from 'magik-design-system/react';` · group: Data · Storybook id: `components-keyvaluelist`

A list of facts about one thing: each key on the left, its value on the right, joined by a dotted leader.

## Use when

- Showing a handful of named facts about one object, in a panel, card or drawer.

## Alternatives

- **ContentTable**: several objects compared on the same facts.

## Rules

- SHOULD: Set a value that is measured (time, percent, size) with `mono` on its item.
- SHOULD: Use `wrap` for values that are addresses, lists or sentences.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| wrap | `boolean` | `false` | Let long values wrap (`mg-kv--wrap`) instead of being cut with an ellipsis: addresses, lists, sentences. |
| children | `ReactNode` |  | `KeyValueItem` elements, one per pair. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Facts about one object with dotted leaders; measured values in Mono.

```tsx
const Default = () => <KeyValueList style={{ width: '100%', maxWidth: 340 }}>
  <KeyValueItem label="Executor">agent · sójka-2</KeyValueItem>
  <KeyValueItem label="Requested by">Łukasz Dąb</KeyValueItem>
  <KeyValueItem label="Time" mono>00:12:47</KeyValueItem>
  <KeyValueItem label="When">12 min ago</KeyValueItem>
  <KeyValueItem label="Progress" mono>64%</KeyValueItem>
</KeyValueList>;
```

### Wrap

Long values (addresses, lists) that wrap instead of being cut.

```tsx
const Wrap = () => <KeyValueList wrap style={{ width: '100%', maxWidth: 340 }}>
  <KeyValueItem label="Address">ul. Źdźbłowa 12/4, 00-950 Warszawa</KeyValueItem>
  <KeyValueItem label="Tables">faktury, klienci, żądania, płatności, zwroty</KeyValueItem>
  <KeyValueItem label="Time" mono>00:12:47</KeyValueItem>
</KeyValueList>;
```

## KeyValueItem

One key and its value in a KeyValueList; `mono` for measured values.

`import { KeyValueItem } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `ReactNode` |  | The key (`dt`): what the value is, in Sans ("Executor", "Time"). |
| mono | `boolean` | `false` | The value is measured (a time, a percentage, a size): set it in Mono (`mg-mono` on the `dd`). |
| children | `ReactNode` |  | The value (`dd`). |

## Classes

Renders `mg-kv`, `mg-kv--wrap`, `mg-mono`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#keyvalue-list
