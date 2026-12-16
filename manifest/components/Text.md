<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Text/Text.tsx or its stories. -->
# Text

Text in one step of the type scale (hero, display, title … small, label, mono, readout); `as` picks the element.

`import { Text } from 'magik-design-system/react';` · group: Foundations · Storybook id: `components-text`

Text set in one step of Magik's type scale (`mg-text-*`).

## Use when

- Text outside a component needs a step of the type scale: a page heading, an intro, a caps label, a measured value.
- One number, duration or count is the main thing in its place (a big number, a metric): `variant="readout"`, with a `label` above it.

## Avoid when

- Several numbers line up as a row across the page: that is a stat banner; give each its place, or list them in a KeyValueList or a Table.

## Alternatives

- **Ornament**: the one blackletter heading of a site or document.
- **Prose**: rendered Markdown, where the elements carry the sizes.
- **KeyValueList**: several facts of one thing, values in Mono.

## Rules

- MUST: Use `hero` at most once per page, for a name or a masthead line of a few short words on a site's first screen.
- MUST: In your own CSS, set a step with `font: var(--mg-type-<variant>)` and the `letter-spacing` its token names, never a size token alone.
- MUST NOT: Use `mono` or `readout` for prose, labels or buttons: Mono is for IDs, numbers, times, shortcuts, code and ASCII.
- SHOULD: Take emphasis from size and space, not bold: headings are light or regular weight.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| variant (required) | `'hero'\|'display'\|'title'\|'quote'\|'heading'\|'subhead'\|'lead'\|'body'\|'ui'\|'small'\|'label'\|'mono'\|'readout'` |  | The step of the type scale. |
| as | `'span'\|'p'\|'div'\|'h1'\|'h2'\|'h3'\|'h4'\|'h5'\|'h6'\|'blockquote'\|'figcaption'\|'label'\|'time'\|'strong'\|'em'` | `'p' for `lead`, `body` and `quote`; 'span' for the rest` | The element. |
| htmlFor | `string` |  | For `as="label"`: the id of the control it names. |
| dateTime | `string` |  | For `as="time"`: the machine-readable date or time. |
| children | `ReactNode` |  | The text. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Title

A page heading: `variant="title"` rendered as an `h1`.

```tsx
const Title = () => (
  <Text variant="title" as="h1">
    Every run leaves a trace
  </Text>
);
```

### Mono

A measured value (ID, time, count) in Mono; never for words.

```tsx
const Mono = () => <Text variant="mono">GŻ-412 · 14:02:11 · 47/59</Text>;
```

### Hero

Site hero: one short statement per page, 1.5× display, as the page's `h1`.

```tsx
const Hero = () => <Text variant="hero" as="h1">Każdy ślad</Text>;
```

## More stories

- Scale: The whole type scale, from display to mono. (variant, no snippet)
- Readout: A large measured value (count, duration, rate) under a caps label.
- Own Css: Each step set with its `--mg-type-*` token in CSS, beside Text. (variant, no snippet)
- Small: Meta and hints (12.5/17, mute). (variant, no snippet)
- Label: Caps label over a group or column. (variant, no snippet)

## Classes

Renders `mg-text-hero`, `mg-text-label`, `mg-text-readout`, `mg-text-small`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#type-scale
- docs/guidelines.md#type
