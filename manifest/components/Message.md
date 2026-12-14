<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Message/Message.tsx or its stories. -->
# Message

Chat message: a person's bubble (other, user), an agent's answer (speaker line over dense prose) or a system notice.

`import { Message } from 'magik-design-system/react';` · group: Chat · Storybook id: `components-message`

A message in a chat thread (`.mg-msg`).

## Use when

- Showing a conversation with people and agents: a chat thread, an agent session, comments on a run.

## Alternatives

- **Prose**: an answer shown on its own, outside a thread.
- **Composer**: the box where the next message is written.

## Rules

- MUST: Put `confirm` on a Delete among revealed actions (`<Button variant="danger" size="xs" confirm="Click again to delete the message">`): it sits where a pointer may come to rest.
- MUST NOT: Keep an armed state of your own for that Delete: js/magik.js arms it and lets the second click through to `onClick`.
- SHOULD: Keep the meta in one piece with the most important part first: a short line cuts it from its end.
- SHOULD: Put anything else in the speaker line (a status for a failed answer) in `status`, between the name and the meta.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| variant | `'other'\|'user'\|'agent'\|'system'` | `'other'` | Who wrote it: `other` (a person, bubble on the left), `user` (you, bubble on the right), `agent` (an answer: a speaker line over dense prose, the full width of the thread), `system` (a quiet notice across the thread). |
| label | `ReactNode` |  | A small caps label over the bubble ("You · 14:02"), for a message with no speaker line. |
| name | `ReactNode` |  | The speaker's name, at the start of the speaker line. |
| swatch | `'red'\|'orange'\|'yellow'\|'green'\|'cyan'\|'blue'\|'violet'` |  | The speaker's colour: the name becomes an inline `Tag` with that square. |
| meta | `ReactNode` |  | The meta, in Mono, in one piece: time, model, duration and tokens joined with `·`, the most important part first, because a short line cuts it from its end. |
| metaTitle | `string` |  | The meta's `title`, the full text for a mouse user when the line cuts it. |
| status | `ReactNode` |  | Anything else in the speaker line, between the name and the meta, such as a status label for a failed answer. |
| actions | `ReactNode` |  | Actions at the end of the speaker line (on its inner side for `user`): `Button`s with `size="xs"`. |
| revealActions | `boolean` | `false` | Show the actions only on hover and keyboard focus (`mg-msg__actions--reveal`). |
| markdown | `boolean` |  | The body is rendered Markdown, set as dense `Prose`, instead of plain text that keeps its line breaks. |
| html | `string` |  | The body as rendered Markdown in an HTML string (sanitize it first). |
| children | `ReactNode` |  | The body: plain text (its line breaks are kept), or Markdown rendered as React elements with `markdown`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Agent Answer

Agent answer: speaker line (name tag, meta, actions) over a dense Markdown body.

```tsx
const AgentAnswer = () => <Message
  variant="agent"
  name="sójka-2"
  swatch="violet"
  meta="14:03 · 12 s · 1 840 tok"
  actions={<>
    <Button variant="ghost" size="xs">Copy</Button>
    <Button variant="ghost" size="xs">Retry</Button>
  </>}
>
  <p>Three steps. The export reads through the view, so it keeps working.</p>
  <ol>
    <li>Create <code>faktury_v2</code> on Postgres 17.</li>
    <li>Copy in batches of 50 000 rows.</li>
    <li>Swap the view <code>faktury</code> to the new table.</li>
  </ol>
</Message>;
```

### User Message

Your own message: right-aligned bubble with a label; plain text keeps its line breaks.

```tsx
const UserMessage = () => (
  <Message variant="user" label="You · 14:02">
    {'Plan the migration of `faktury` to Postgres 17.\nKeep the night export working.'}
  </Message>
);
```

### Revealed Actions

Revealed actions with a confirm-once Delete (acts on the second click).

```tsx
const RevealedActions = () => <Message
  variant="user"
  name="You"
  meta="14:06"
  revealActions
  markdown
  actions={<>
    <Button variant="ghost" size="xs">Copy</Button>
    <Button variant="danger" size="xs" confirm="Click again to delete the message">Delete</Button>
  </>}
>
  <p>
    <Mention swatch="violet">@sójka-2</Mention> check the row counts; <Mention swatch="cyan">@puchacz</Mention> review
    the swap.
  </p>
</Message>;
```

## More stories

- System: Quiet system notice across the thread. (variant, no snippet)
- Other Person: Another person's message: bubble on the left with a label. (variant, no snippet)
- User Markdown: Your message with a Markdown body (dense prose in the bubble). (variant, no snippet)
- Narrow Thread: Narrow thread: cut meta with title, failed answer with a status label. (variant, no snippet)
- Reveal On Focus: Contract test: Tab reveals the actions; Delete has confirm and reaches onClick. (variant, no snippet)

## Mention

Mention of a person in a message body; `swatch` adds the person's colour square.

`import { Mention } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| swatch | `'red'\|'orange'\|'yellow'\|'green'\|'cyan'\|'blue'\|'violet'` |  | The person's or agent's colour: the mention becomes an inline tag with that square. |
| children | `ReactNode` |  | The mention as written, with its `@` (`@sójka-2`). |

## Classes

Renders `mg-btn`, `mg-btn--danger`, `mg-btn--ghost`, `mg-btn--xs`, `mg-btn__glyph`, `mg-mention`, `mg-msg`, `mg-msg--agent`, `mg-msg--system`, `mg-msg--user`, `mg-msg__actions`, `mg-msg__actions--reveal`, `mg-msg__body`, `mg-msg__label`, `mg-msg__meta`, `mg-msg__name`, `mg-msg__speaker`, `mg-prose`, `mg-prose--dense`, `mg-status`, `mg-status--error`, `mg-status__glyph`, `mg-tag`, `mg-tag--cyan`, `mg-tag--inline`, `mg-tag--violet`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#message
- AGENTS.md (confirm-once)
