<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Disclosure/Disclosure.tsx or its stories. -->
# Disclosure

Native details/summary that folds away a log or detail; a meta count or duration on the right.

`import { Disclosure } from 'magik-design-system/react';` · group: Data · Storybook id: `components-disclosure`

A native `<details class="mg-disclosure">` that folds away a log or a secondary detail.

## Use when

- Secondary detail (tool calls, raw output, a long log) would crowd the view but must stay one click away.

## Alternatives

- **Tabs**: switching between sibling views of the same size.
- **Dialog**: content that needs a decision before going on.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| summary (required) | `ReactNode` |  | The summary line that opens and closes it: what is folded away ("Tool calls", "Raw output"). |
| meta | `ReactNode` |  | A count or a duration on the right of the summary (`mg-disclosure__meta`): `"3 · 4.2 s"`, `"212 lines"`. |
| open | `boolean` |  | Whether it is open, when your code keeps that state. |
| defaultOpen | `boolean` | `false` | Whether it starts open, when `open` is not given. |
| onOpenChange | `(open: boolean) => void` |  | Called when a person opens or closes it (the native `toggle` event), not when `open` changes it. |
| children | `ReactNode` |  | The folded content (`mg-disclosure__body`): a run log, a table, a paragraph. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Tool Calls

Open by default: a log of tool calls with a count and duration in the summary.

```tsx
const ToolCalls = () => <Disclosure
  summary="Tool calls"
  meta="3 · 4.2 s"
  defaultOpen
>
  <RunLog>
    <RunLogEntry time="14:02:11" kind="read">
      schema/faktury.sql
    </RunLogEntry>
    <RunLogEntry time="14:02:13" kind="query">
      SELECT count(*) FROM faktury <RunLogMark tone="ok">✓</RunLogMark>
    </RunLogEntry>
    <RunLogEntry time="14:02:15" kind="note" tone="warn">
      index “żądania_idx” is 1.4 GB
    </RunLogEntry>
  </RunLog>
</Disclosure>;
```

### Collapsed

Closed by default: secondary detail one click away, its size in the summary.

```tsx
const Collapsed = () => <Disclosure summary="Raw output" meta="212 lines">
  <Text variant="small" as="p">
    The full output of the last run.
  </Text>
</Disclosure>;
```

## More stories

- Keyboard Contract: Contract test: Tab reaches the summary; toggling it is reported. (variant, no snippet)
- Controlled: Contract test: controlled `open` follows the parent; a toggle the parent ignores is put back. (variant, no snippet)

## Classes

Renders `mg-disclosure`, `mg-disclosure__body`, `mg-disclosure__meta`, `mg-disclosure__summary`, `mg-log`, `mg-log__kind`, `mg-log__msg`, `mg-log__ok`, `mg-log__time`, `mg-log__warn`, `mg-text-small`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#disclosure
