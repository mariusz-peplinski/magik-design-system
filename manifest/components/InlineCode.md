<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/InlineCode/InlineCode.tsx or its stories. -->
# InlineCode

Code, a path or a parameter inside running text, framed in Mono.

`import { InlineCode } from 'magik-design-system/react';` · group: Actions · Storybook id: `components-inlinecode`

Code in running text: a parameter, a path, a token or a command, framed in Mono at a slightly smaller size than the text around it.

## Use when

- A short piece of code sits inside a sentence of UI text or prose.

## Avoid when

- The code is longer than a line or should be copied: use a `CodeBlock`.

## Alternatives

- **Kbd**: a key on the keyboard, not code.
- **CodeBlock**: several lines of code, with a caption and a copy button.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The code, a parameter, a path or a token name, as written: `?q=`, `--mg-ink`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### In Sentence

Code inside a sentence (`?q=`), framed in Mono.

```tsx
const InSentence = () => (
  <p>
    The <InlineCode>?q=</InlineCode> parameter accepts both spellings.
  </p>
);
```

## Classes

Renders `mg-icode`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#keys-and-inline-code
