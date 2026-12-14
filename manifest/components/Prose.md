<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Prose/Prose.tsx or its stories. -->
# Prose

Container for long text and rendered Markdown (plain HTML styled inside); `dense` for chat answers and tool output.

`import { Prose } from 'magik-design-system/react';` · group: Data · Storybook id: `components-prose`

Long text: articles, changelogs and rendered Markdown.

## Use when

- Showing rendered Markdown: a chat answer, a README, a tool's output, release notes.
- Writing an article or a document page.

## Alternatives

- **Message**: a chat message already wraps its Markdown body in dense prose.
- **Reading**: reading mode for a whole section around the text, not only this block (Prose's `reading` covers one block).

## Rules

- SHOULD: Use `dense` for chat answers and tool output.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| as | `'div'\|'article'\|'section'` | `'div'` | The element: `article` for a piece that stands on its own (a post, release notes), `div` for text inside something else (a chat answer, a panel), `section` for a part of a page. |
| dense | `boolean` | `false` | Dense prose (`mg-prose--dense`) for chat answers and tool output: 14/22 text, headings in small steps, tight gaps, compact code and tables, grey carets. |
| reading | `boolean` | `false` | Reading mode on this block only (`mg-reading` on the prose element): running text 16/27 and the wider reading measure (760px instead of 680px). |
| html | `string` |  | Rendered Markdown as an HTML string, from your Markdown renderer; it is set with `dangerouslySetInnerHTML`, so sanitize anything a person or a model wrote before passing it. |
| children | `ReactNode` |  | The text as React elements: plain `p`, `h1`–`h4`, `ul`, `ol`, `pre`, `table`, `blockquote`, `hr`, `a`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Article

Article or release notes: title, meta, headings, lists, quote, small print.

```tsx
const Article = () => <Prose as="article">
  <ProseMeta>6 December 2026 · release 0.9 “Źdźbło” · 4 min read</ProseMeta>
  <ProseTitle>Search finally understands diacritics</ProseTitle>
  <p>
    Until now the query “zolc” did not find “żółć”, and “Lodz” missed “Łódź”. From 0.9 the search compares text after
    folding characters to their base form, so both spellings find both.
  </p>
  <p>
    The API filters changed too: <code>?q=</code> accepts either spelling. The details, with the list of exceptions, are
    in the <a href="#prose">search documentation</a>.
  </p>
  <h3>What else changed</h3>
  <ul>
    <li>Runs longer than 10 minutes get a progress marker.</li>
    <li>
      An agent can mark an entry as “needs a human”.
      <ul>
        <li>The entry moves to the Inbox with the agent’s question.</li>
      </ul>
    </li>
    <li>Exporting the log to a text file keeps the line numbers.</li>
  </ul>
  <blockquote>
    <p>“Zażółć gęślą jaźń” now passes the whole pipeline without a single question mark.</p>
    <footer>— from the release notes</footer>
  </blockquote>
  <ProseFine>Pchnąć w tę łódź jeża lub ośm skrzyń fig. 0123456789 → ← ↑ ↓ — „ ” ‚ ’ … × § &amp;</ProseFine>
</Prose>;
```

### Dense

Chat answer or tool output in dense prose; the container sets the width.

```tsx
const Dense = () => <Prose dense style={{ maxWidth: 640 }}>
  <h1>
    Migration plan for <code>faktury</code>
  </h1>
  <p>
    The table has 2.1 M rows. Copy it in batches so no lock lasts longer than a second, then switch reads with{' '}
    <code>CREATE OR REPLACE VIEW</code>. The night export reads through the view, so it keeps working.
  </p>
  <h2>Steps</h2>
  <ol>
    <li>
      Create <code>faktury_v2</code> with the new <code>waluta</code> column.
    </li>
    <li>
      Copy in batches of 50 000:
      <ul>
        <li>
          ordered by <code>id</code>, so a restart resumes where it stopped;
        </li>
        <li>
          with <code>statement_timeout</code> at 1 s.
        </li>
      </ul>
    </li>
    <li>Swap the view and keep the old table for a week.</li>
  </ol>
  <h3>Batch query</h3>
  <pre>
    <code>{"INSERT INTO faktury_v2 (id, kwota, waluta)\nSELECT id, kwota, 'PLN' FROM faktury\nWHERE id > $1 ORDER BY id LIMIT 50000;"}</code>
  </pre>
  <h4>Expected timing</h4>
  <table>
    <thead>
      <tr><th>Step</th><th>Rows</th><th>Time</th></tr>
    </thead>
    <tbody>
      <tr><td>Copy</td><td>2 140 000</td><td>~11 min</td></tr>
      <tr><td>Index</td><td>2 140 000</td><td>~3 min</td></tr>
      <tr><td>Swap</td><td>–</td><td>&lt; 1 s</td></tr>
    </tbody>
  </table>
  <blockquote>
    <p>Run it outside 02:00–04:00: the export job locks the same table.</p>
  </blockquote>
  <hr />
  <ul>
    <li>
      Backup: <code>faktury-2026-12-08.dump</code>, 2.1 GB ✓
    </li>
    <li>
      Rollback: drop <code>faktury_v2</code>; nothing else changes.
    </li>
  </ul>
</Prose>;
```

### Rendered Markdown

Rendered Markdown passed as an HTML string (`html`).

```tsx
const RenderedMarkdown = () => (
  <Prose
    dense
    html="<p>Three steps. The export reads through the view, so it keeps working.</p><ol><li>Create <code>faktury_v2</code> on Postgres 17.</li><li>Copy in batches of 50 000 rows.</li><li>Swap the view <code>faktury</code> to the new table.</li></ol>"
  />
);
```

## More stories

- Reading: Article in reading mode (16/27, 760px measure) for sites and documents. (variant, no snippet)

## ProseTitle

Article title inside Prose.

`import { ProseTitle } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| level | `1\|2\|3` | `2` | The heading level: 1 when the article is the page's main content, 2 when the page has its own `h1` above it. |
| children | `ReactNode` |  | The title. |

## ProseMeta

Muted meta line (date · release · reading time) over a Prose title.

`import { ProseMeta } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| mono | `boolean` | `false` | Set it in Mono (`mg-prose__meta--mono`): for times, IDs, counts and paths. |
| children | `ReactNode` |  | The line: date, release, reading time, joined with `·`. |

## ProseFine

Small print at the end of a text.

`import { ProseFine } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## Classes

Renders `mg-fine`, `mg-prose`, `mg-prose--dense`, `mg-prose__meta`, `mg-prose__title`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#prose
- docs/components.md#dense-prose
