<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Card/Card.tsx or its stories. -->
# Card

Frame for one item of content (answer, record, file): head with title and meta, body, actions on a rule.

`import { Card } from 'magik-design-system/react';` · group: Data · Storybook id: `components-card`

A frame for one item of content: an answer, a record, a file (`mg-card`).

## Use when

- One item of content needs its own frame with a title, meta and a few actions: an agent's answer, a record, a file.

## Avoid when

- A grid of feature tiles (icon, title, blurb): a card is a container for one item of content, not a marketing tile.

## Alternatives

- **Figure**: a framed picture or sample with a caption.
- **Message**: what a person wrote in a chat thread.
- **Layer**: a plain plane for a layout of your own.

## Rules

- MUST NOT: Build icon-and-blurb feature grids or marketing tiles from cards: a card is a container for one item.
- SHOULD: Keep the actions small (`size="sm"`, ghost) and few.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| raised | `boolean` | `false` | Lift it one layer, onto the raised plane (`mg-card--raised`), for a card that sits on a panel. |
| as | `'article'\|'section'\|'div'\|'li'` | `'article'` | The element: `article` for a self-contained item (an answer, a record), `li` for one card in a list. |
| children | `ReactNode` |  | `CardHead`, `CardBody` and `CardActions`, in that order. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Answer

An answer: title, meta, prose body, small ghost actions on a rule.

```tsx
const Answer = () => <Card>
  <CardHead>
    <CardTitle as="h4">Answer · migration plan</CardTitle>
    <CardMeta>sójka-2 · 14:03</CardMeta>
  </CardHead>
  <CardBody>
    <Prose dense>
      <p>
        Copy <code>faktury</code> in batches of 50 000, then swap the view. About 15 minutes, no downtime.
      </p>
    </Prose>
  </CardBody>
  <CardActions>
    <Button variant="ghost" size="sm">
      Copy
    </Button>
    <Button variant="ghost" size="sm">
      Retry
    </Button>
  </CardActions>
</Card>;
```

### Record

A record on the raised plane: status in the head, fields as a key–value list.

```tsx
const Record = () => <Card raised>
  <CardHead>
    <CardTitle as="h4">GŻ-412</CardTitle>
    <Status tone="run">Running</Status>
  </CardHead>
  <CardBody>
    <KeyValueList>
      <KeyValueItem label="Executor">agent · sójka-2</KeyValueItem>
      <KeyValueItem label="Requested by">Łukasz Dąb</KeyValueItem>
      <KeyValueItem label="Progress" mono>
        47/59
      </KeyValueItem>
    </KeyValueList>
  </CardBody>
</Card>;
```

### Review

A person as an inline tag in the title; ID and time in Mono.

```tsx
const Review = () => <Card>
  <CardHead>
    <CardTitle as="h4">
      Review by{' '}
      <Tag inline color="cyan">
        Zofia Żak
      </Tag>
    </CardTitle>
    <CardMeta mono>GŻ-411 · 13:58</CardMeta>
  </CardHead>
  <CardBody>Two tables still use the old collation; the rest can ship.</CardBody>
</Card>;
```

## CardHead

Head row of a Card: title on the left, meta or a status on the right.

`import { CardHead } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## CardTitle

Title of a Card, a heading at the level the page needs.

`import { CardTitle } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| as | `'h2'\|'h3'\|'h4'\|'h5'\|'h6'` | `'h3'` | The heading level, from the page's outline. |
| children | `ReactNode` |  | The title: what the item is ("Answer · migration plan", "GŻ-412"). |

## CardMeta

Quiet meta (author, time, ID) on the right of a Card's head; `mono` for times and IDs.

`import { CardMeta } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| mono | `boolean` | `false` | Set it in Mono (`mg-card__meta--mono`), for times and IDs. |

## CardBody

Content of a Card.

`import { CardBody } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## CardActions

Row of small actions at the foot of a Card, on a rule.

`import { CardActions } from 'magik-design-system/react';`

_No props of its own; native attributes pass through._

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--sm`, `mg-card`, `mg-card--raised`, `mg-card__actions`, `mg-card__body`, `mg-card__head`, `mg-card__meta`, `mg-card__meta--mono`, `mg-card__title`, `mg-kv`, `mg-mono`, `mg-prose`, `mg-prose--dense`, `mg-spinner`, `mg-status`, `mg-status--run`, `mg-status__glyph`, `mg-tag`, `mg-tag--cyan`, `mg-tag--inline`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#card
- docs/guidelines.md#forbidden
