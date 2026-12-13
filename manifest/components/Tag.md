<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Tag/Tag.tsx or its stories. -->
# Tag

Category marker: a small palette square + word (never a pill); `inline` inside headings and text.

`import { Tag } from 'magik-design-system/react';` · group: Status · Storybook id: `components-tag`

A category tag: a small CSS square from the extended palette and a word.

## Use when

- Marking the category, project, area or owner of an item: "database", "billing", "@sójka-2".

## Avoid when

- Showing the state of a run or task: use Status, which reads as glyph + word.

## Alternatives

- **Status**: the state of a run or task (running, failed, done), not a category.
- **Count**: a number next to a tab or nav item.
- **Chip**: a framed, removable or selectable item in a row of choices.

## Rules

- MUST NOT: Draw a tag as a pill: it is a small square and a word.
- SHOULD: Add `inline` to a tag inside a title, a heading, a speaker line or an

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| color | `'red'\|'orange'\|'yellow'\|'green'\|'cyan'\|'blue'\|'violet'` |  | Colour of the square, from the extended palette. |
| outline | `boolean` | `false` | A hollow square instead of a filled one, for a provisional category such as "draft". |
| inline | `boolean` | `false` | Inside a title, a heading, a speaker line or an |
| children | `ReactNode` |  | The category name, in Sans ("database", "@sójka-2"). |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Category of an item: a palette square + word.

```tsx
const Default = () => <Tag color="cyan">database</Tag>;
```

### Inline

Tag inside a heading or sentence (`inline`): takes the text's font and colour.

```tsx
const Inline = () => <Text as="h4" variant="heading" style={{ margin: 0 }}>
  Incident review: <Tag inline color="red">checkout</Tag>
</Text>;
```

### Outline

Provisional category (`outline`): a hollow square.

```tsx
const Outline = () => <Tag outline>draft</Tag>;
```

## More stories

- Colors: The seven palette colours and the grey default. (variant, no snippet)
- In Sentence: Inline tags inside a sentence: an (variant, no snippet)

## Classes

Renders `mg-tag`, `mg-tag--blue`, `mg-tag--cyan`, `mg-tag--green`, `mg-tag--inline`, `mg-tag--orange`, `mg-tag--outline`, `mg-tag--red`, `mg-tag--violet`, `mg-tag--yellow`, `mg-text-heading`, `mg-text-ui`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#tags-and-counts
- AGENTS.md (the rules that matter most)
