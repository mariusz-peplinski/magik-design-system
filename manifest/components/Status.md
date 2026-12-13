<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Status/Status.tsx or its stories. -->
# Status

Status of a run or task: glyph + word in the status colour (run, review, error, done, wait, warn, paused, stopped).

`import { Status } from 'magik-design-system/react';` · group: Status · Storybook id: `components-status`

A status label: an outline with a glyph and a word in the status colour, so it reads without colour.

## Use when

- Showing the state of a run, task, job or check: running, in review, failed, done, waiting, warning, paused, aborted.
- A state inside a sentence ("Night export × failed at 03:12"): add `plain`.

## Avoid when

- Marking a category such as a project or label: use Tag.

## Alternatives

- **Tag**: a category (a small palette square and a word), not a state.
- **Alert**: a message about a state that the person should read, with an optional action.
- **Spinner**: activity without a state label, next to a word of your own.

## Rules

- MUST: Give every status a word: glyph + word, never colour alone.
- MUST NOT: Use the accent colour for a status: accent means "current / look here".

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| tone (required) | `'run'\|'review'\|'error'\|'done'\|'wait'\|'warn'\|'paused'\|'stopped'` |  | The state. |
| size | `'md'\|'lg'` | `'md'` | Height: `md` 22px, `lg` 24px. |
| plain | `boolean` | `false` | For running text: no outline, only the glyph is coloured and the word stays neutral. |
| children (required) | `ReactNode` |  | The word that names the state ("Running", "In review", "Failed"). |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Running

A run in progress: animated spinner glyph + word.

```tsx
const Running = () => <Status tone="run">Running</Status>;
```

### Done

Finished work: ✓ + word in the ok colour.

```tsx
const Done = () => <Status tone="done">Done</Status>;
```

### In Running Text

Status inside running text (`plain`): coloured glyph, neutral word, no outline.

```tsx
const InRunningText = () => <Text variant="ui">
  Night export <Status tone="error" plain>failed</Status> at 03:12.
</Text>;
```

## More stories

- Error: Failed work: × + word in the danger colour.
- In Review: Waiting for a person's review: ? + word.
- Warning: A warning: ! + word in the warning colour.
- Waiting: Queued or waiting: … + word, muted. (variant, no snippet)
- Paused: On hold: two bars drawn in CSS + word. (variant, no snippet)
- Stopped: Aborted: a square drawn in CSS + word. (variant, no snippet)
- Large: 24px label for a header or detail view. (variant, no snippet)
- Survives Rerender: Contract test: the running glyph keeps animating across re-renders and tone changes. (variant, no snippet)

## Classes

Renders `mg-spinner`, `mg-status`, `mg-status--done`, `mg-status--error`, `mg-status--lg`, `mg-status--paused`, `mg-status--plain`, `mg-status--review`, `mg-status--run`, `mg-status--stopped`, `mg-status--wait`, `mg-status--warn`, `mg-status__glyph`, `mg-text-ui`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#status-labels
- AGENTS.md (the rules that matter most)
