<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Timeline/Timeline.tsx or its stories. -->
# Timeline

Ordered steps on one rule, each marked with a registration +; stacks below 860px.

`import { Timeline } from 'magik-design-system/react';` · group: Data · Storybook id: `components-timeline`

Steps on one rule, each marked with a registration `+` (`ol.mg-timeline`); it runs across and stacks vertically below 860px.

## Use when

- A few steps or dated moments are told in order: how a process works, what happened when.

## Alternatives

- **RunLog**: many timestamped entries of one run.
- **Table**: many dated rows to scan, sort or compare.

## Props

_No props of its own; native attributes pass through._

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Steps

Three steps of a process, each with when, a short title and a sentence.

```tsx
const Steps = () => <Timeline>
  <TimelineItem when="6 Dec · 13:58" title="Assign." titleAs="h4">
    Describe the task once. It gets a number, an owner and a place in the queue.
  </TimelineItem>
  <TimelineItem when="14:02 – 14:14" title="Follow." titleAs="h4">
    Every run is an entry: who started it, what changed, how long it took.
  </TimelineItem>
  <TimelineItem when="June 2027" title="Come back." titleAs="h4">
    The log is text. Search it, quote it, and see why the night export was switched off.
  </TimelineItem>
</Timeline>;
```

### Milestones

Short history: when and a title, no text.

```tsx
const Milestones = () => <Timeline>
  <TimelineItem when="March 2026" title="First run logged" />
  <TimelineItem when="July 2026" title="Agents join the queue" />
  <TimelineItem when="December 2026" title="0.4: Source Code Pro" />
</Timeline>;
```

## TimelineItem

One step of a Timeline: when, title, text.

`import { TimelineItem } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| when (required) | `ReactNode` |  | When it happens, in Mono above the title (`mg-timeline__when`): a date, a time, a range. |
| title (required) | `ReactNode` |  | The step's name (`mg-timeline__title`), short: "Assign.", "Follow.". |
| titleAs | `'h2'\|'h3'\|'h4'\|'h5'\|'p'` | `'h3'` | The heading level of the title, from the page's outline. |
| children | `ReactNode` |  | One or two sentences about the step (`mg-timeline__text`). |

## Classes

Renders `mg-timeline`, `mg-timeline__item`, `mg-timeline__text`, `mg-timeline__title`, `mg-timeline__when`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#timeline
