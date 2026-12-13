<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Callout/Callout.tsx or its stories. -->
# Callout

Labelled box inside an article ("In brief", "Disclaimer"); `quiet` for a disclaimer or side note.

`import { Callout } from 'magik-design-system/react';` · group: Data · Storybook id: `components-callout`

A box inside an article (`aside.mg-callout`) with its label notched into the top edge like a plate: "In brief" over a summary, "Disclaimer" at the end of a legal text, "Method" over a note on how the piece was made.

## Use when

- A summary, a method note or a disclaimer that belongs to the text of an article.

## Avoid when

- A status the reader has to notice: that is an `Alert`; a callout is part of the text.

## Alternatives

- **Alert**: a status the reader has to notice.

## Rules

- SHOULD: Keep the label to a word or two: it stays on one line.
- SHOULD: Use `quiet` for a disclaimer or a side note.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The label notched into the top edge ("In brief", "Disclaimer", "Method"), also the aside's `aria-label`, so it is a named landmark. |
| quiet | `boolean` | `false` | Dashed edge and mute text (`mg-callout--quiet`), for a disclaimer or a side note. |
| children | `ReactNode` |  | The content: paragraphs and lists, read in the text's size. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### In Brief

In brief summary box inside an article.

```tsx
const InBrief = () => <Prose as="article" reading>
  <p>Until now the query “zolc” did not find “żółć”. From 0.9 the search folds characters to their base form.</p>
  <Callout label="In brief">
    <ul>
      <li>“zolc” finds “żółć”, and “Lodz” finds “Łódź”.</li>
      <li>
        The API takes either spelling in <code>?q=</code>.
      </li>
    </ul>
  </Callout>
  <p>The details, with the list of exceptions, are in the search documentation.</p>
</Prose>;
```

### Quiet

Quiet callout (dashed, mute) for a disclaimer or side note.

```tsx
const Quiet = () => <Prose as="article" reading>
  <p>The details, with the list of exceptions, are in the search documentation.</p>
  <Callout label="Disclaimer" quiet>
    <p>This note describes the state on 6 December 2026. It is not legal or tax advice.</p>
  </Callout>
</Prose>;
```

## Classes

Renders `mg-callout`, `mg-callout--quiet`, `mg-callout__label`, `mg-prose`, `mg-reading`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#callout
