<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/RunLog/RunLog.tsx or its stories. -->
# RunLog

Mono run log: time, kind and message per line in a fixed grid; tones for ok, warn, error, info.

`import { RunLog } from 'magik-design-system/react';` · group: Data · Storybook id: `components-runlog`

The log of a run: one line per event with its time, its kind and a message, all in Mono in a fixed grid, so times and kinds line up.

## Use when

- Showing what an agent or a job did, step by step, with times: a run's progress, a task's history.

## Alternatives

- **Timeline**: a few milestones, not a stream of events.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | `RunLogEntry` elements, oldest first. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

The steps of a run with times; a ✓ mark and a warning kind.

```tsx
const Default = () => <RunLog>
  <RunLogEntry time="14:02:11" kind="start">sójka-2 took the task</RunLogEntry>
  <RunLogEntry time="14:02:40" kind="backup">
    dump of “faktury” (2.1 GB) <RunLogMark tone="ok">✓</RunLogMark>
  </RunLogEntry>
  <RunLogEntry time="14:06:03" kind="migrate">38/59 tables</RunLogEntry>
  <RunLogEntry time="14:09:55" kind="note" tone="warn">index “żądania_idx” rebuilt by hand</RunLogEntry>
  <RunLogEntry time="14:14:58" kind="migrate">47/59 tables …</RunLogEntry>
</RunLog>;
```

### Tones

Kinds coloured by outcome: ok, warn, error, info.

```tsx
const Tones = () => <RunLog>
  <RunLogEntry time="03:12:01" kind="export" tone="info">night invoice export started</RunLogEntry>
  <RunLogEntry time="03:12:09" kind="check" tone="ok">1 204 invoices read</RunLogEntry>
  <RunLogEntry time="03:12:40" kind="retry" tone="warn">connection dropped, retrying</RunLogEntry>
  <RunLogEntry time="03:13:10" kind="error" tone="error">
    connection refused <RunLogMark tone="error">×</RunLogMark>
  </RunLogEntry>
</RunLog>;
```

## More stories

- New Entry: An entry that arrives while the log is shown rises in. (variant, no snippet)
- Live Run: Run in progress: ends with a live line (spinner, bar, count). (variant, no snippet)

## RunLogEntry

One event of a RunLog: time, kind (with an optional tone) and message.

`import { RunLogEntry } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| time | `ReactNode` |  | The time column (`14:02:11`). |
| kind | `ReactNode` |  | The kind column: one short word (`start`, `backup`, `migrate`). |
| tone | `'ok'\|'warn'\|'error'\|'info'` |  | Colour of the kind: `ok`, `warn`, `error` or `info`. |
| isNew | `boolean` | `false` | The entry has just arrived: it rises in (`mg-log__entry--new`). |
| children | `ReactNode` |  | The message. |

## RunLogMark

Coloured glyph (✓, ×) inside a RunLog message.

`import { RunLogMark } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| tone (required) | `'ok'\|'warn'\|'error'\|'info'` |  | Its colour: `ok` (✓), `warn`, `error` (×) or `info`. |
| children | `ReactNode` |  | The mark, usually one glyph: `✓`, `×`. |

## Classes

Renders `mg-bar`, `mg-bar__empty`, `mg-bar__fill`, `mg-log`, `mg-log__kind`, `mg-log__msg`, `mg-log__ok`, `mg-log__time`, `mg-log__warn`, `mg-spinner`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#run-log
