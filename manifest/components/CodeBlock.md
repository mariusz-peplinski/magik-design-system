<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/CodeBlock/CodeBlock.tsx or its stories. -->
# CodeBlock

Code block with caption and Copy button (js/magik.js); `CodeLine` numbers lines, `compact` for chat and cards.

`import { CodeBlock } from 'magik-design-system/react';` · group: Data · Storybook id: `components-codeblock`

A block of code (`figure.mg-code`) with a caption and a Copy button.

## Use when

- Showing code or a command someone will read or copy: docs, a chat answer, a dialog.
- Showing the output of a command, with its exit code and duration in `meta` and no copy button.

## Alternatives

- **Prose**: inline code and plain fenced code inside rendered Markdown are styled by Prose itself.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`) for the copy button to copy.
- SHOULD: Use `compact` inside chat answers, cards and dialogs.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| caption | `ReactNode` |  | The caption's label, at its start: the language and what the code is ("JavaScript · query normalisation", "shell"). |
| meta | `ReactNode` |  | Text at the end of the caption, in Mono (`mg-mono`): an exit code, a duration ("exit 0 · 1.4 s"). |
| copy | `boolean` | `true` | A Copy button in the caption that copies the code (`data-mg-copy`, run by js/magik.js). |
| copyLabel | `string` | `'Copy'` | The copy button's label. |
| copiedLabel | `string` |  | What the copy button reads for 1.6 s after a copy (`data-mg-copied`). |
| compact | `boolean` | `false` | A 30px caption and tighter text (`mg-code--compact`), for chat answers, cards and dialogs; the copy button is then extra small. |
| codeId | `string` |  | The `id` of the `<code>` element, which the copy button points at. |
| children | `ReactNode` |  | The code: a string, or one `CodeLine` per line (numbered), whose tokens can be `CodeToken`s. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Numbered

Numbered, coloured code with a caption and a Copy button.

```tsx
const Numbered = () => <CodeBlock caption="JavaScript · query normalisation">
  <CodeLine><CodeToken kind="comment">// fold a query before comparing</CodeToken></CodeLine>
  <CodeLine>
    <CodeToken kind="keyword">const</CodeToken> <CodeToken kind="function">fold</CodeToken> = (<CodeToken kind="variable">text</CodeToken>){' '}
    <CodeToken kind="keyword">=&gt;</CodeToken> <CodeToken kind="variable">text</CodeToken>
  </CodeLine>
  <CodeLine>  .<CodeToken kind="function">normalize</CodeToken>(<CodeToken kind="string">"NFD"</CodeToken>)</CodeLine>
  <CodeLine>  .<CodeToken kind="function">replace</CodeToken>(<CodeToken kind="string">{'/[\\u0300-\\u036f]/g'}</CodeToken>, <CodeToken kind="string">""</CodeToken>)</CodeLine>
  <CodeLine>  .<CodeToken kind="function">replace</CodeToken>(<CodeToken kind="string">/ł/g</CodeToken>, <CodeToken kind="string">"l"</CodeToken>)</CodeLine>
  <CodeLine>  .<CodeToken kind="function">toLowerCase</CodeToken>();</CodeLine>
  <CodeLine />
  <CodeLine>
    <CodeToken kind="function">fold</CodeToken>(<CodeToken kind="string">"Zażółć gęślą jaźń"</CodeToken>);{' '}
    <CodeToken kind="comment">// → "zazolc gesla jazn"</CodeToken>
  </CodeLine>
</CodeBlock>;
```

### Compact

Compact block for a command in a chat answer, card or dialog.

```tsx
const Compact = () => (
  <CodeBlock caption="shell" compact>
    npm run build
  </CodeBlock>
);
```

### Output

Command output: source and exit code in the caption, no copy button.

```tsx
const Output = () => (
  <CodeBlock
    caption="stdout · sójka-2"
    meta="exit 0 · 1.4 s"
    copy={false}
    compact
  >
    59 tables copied, 0 skipped
  </CodeBlock>
);
```

## More stories

- Survives Rerender: Contract test: Copy copies every line, reads Copied, survives re-renders. (variant, no snippet)

## CodeLine

One numbered line of a CodeBlock.

`import { CodeLine } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The line's code: text and `CodeToken`s. |

## CodeToken

Syntax-coloured token (keyword, function, string, comment, variable) in a CodeBlock.

`import { CodeToken } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| kind (required) | `'keyword'\|'function'\|'string'\|'comment'\|'variable'` |  | `keyword` (violet), `function` (cyan), `string` (orange), `comment` (muted), `variable` (ink). |
| children | `ReactNode` |  | The token's text. |

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--sm`, `mg-btn--xs`, `mg-code`, `mg-code--compact`, `mg-code__caption`, `mg-code__line`, `mg-code__pre`, `mg-mono`, `mg-tk-com`, `mg-tk-fn`, `mg-tk-kw`, `mg-tk-str`, `mg-tk-var`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#code-block
