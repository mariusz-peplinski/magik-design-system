<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Alert/Alert.tsx or its stories. -->
# Alert

Message row: glyph in a square, key word, message, optional actions; role="alert" only for urgent errors.

`import { Alert } from 'magik-design-system/react';` · group: Status · Storybook id: `components-alert`

An alert: a row with a glyph in an outlined square, a key word, the message and optional actions, divided from the next by lines.

## Use when

- Telling the person about something that happened or needs them, in place: a failed export, a rate limit, a new version.

## Avoid when

- Confirming an action that just succeeded and needs nothing more: use a toast.

## Alternatives

- toast: a short confirmation that leaves by itself, bottom right.
- **Status**: the state of one run or task, inline.

## Rules

- MUST: Use `role="status"` for information and `role="alert"` only for errors that need attention now.
- SHOULD: Keep actions to small buttons at the end of the row.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| tone | `'info'\|'ok'\|'warn'\|'error'` | `'info'` | The kind of message. |
| label | `ReactNode` |  | The key word before the message, in small capitals: "Info", "Done", "Warning", "Error" by default. |
| actions | `ReactNode` |  | Small buttons (`size="sm"`) at the end of the row, below the message on narrow screens: "Retry", "Dismiss". |
| role | `'status'\|'alert'` | `tone === 'error' ? 'alert' : 'status'` | `status` for information; `alert` only for an error that needs attention now, as screen readers interrupt for it. |
| children | `ReactNode` |  | The message: one sentence that says what happened and what is still fine. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Info

Information (`role="status"`): glyph `i`, key word, message.

```tsx
const Info = () => (
  <Alert tone="info">
    Version 0.9 is out: search now understands diacritics.
  </Alert>
);
```

### Error

Urgent error (`role="alert"`, the default for `tone="error"`): say what failed and what is fine.

```tsx
const ErrorState = () => (
  <Alert tone="error">
    Night invoice export failed at 03:12. The previous file is intact.
  </Alert>
);
```

### With Actions

Alert with small action buttons (Retry, Dismiss) at the end of the row.

```tsx
const WithActions = () => (
  <Alert
    tone="warn"
    actions={<>
      <Button size="sm">Retry</Button>
      <Button variant="ghost" size="sm">
        Dismiss
      </Button>
    </>}
  >
    The model list could not be refreshed.
  </Alert>
);
```

## More stories

- Done: Done (`tone="ok"`): ✓ and the key word "Done". (variant, no snippet)
- Warning: Warning (`tone="warn"`): ! and the key word "Warning". (variant, no snippet)
- Own Label: Own key word (`label`), for a product in another language. (variant, no snippet)

## AlertList

Stack of Alert rows, divided by lines.

`import { AlertList } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | `Alert` elements. |

## Classes

Renders `mg-alert`, `mg-alert--error`, `mg-alert--info`, `mg-alert--ok`, `mg-alert--warn`, `mg-alert__actions`, `mg-alert__body`, `mg-alert__glyph`, `mg-alert__key`, `mg-alerts`, `mg-btn`, `mg-btn--ghost`, `mg-btn--secondary`, `mg-btn--sm`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#alerts
