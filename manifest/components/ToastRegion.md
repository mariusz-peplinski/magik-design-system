<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Toast/Toast.tsx or its stories. -->
# ToastRegion

The bottom-right live region that `toast()` fills; mount once near the app root.

`import { ToastRegion, toast } from 'magik-design-system/react';` · group: Status · Storybook id: `components-toast`

The live region that toasts appear in, bottom right (`mg-toasts`, `role="status"`).

## Use when

- An app shows toasts with `toast()`: mount it once at the root.

## Alternatives

- **Alert**: a message that stays in place, with actions.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it creates and removes the toasts.

## Props

_No props of its own; native attributes pass through._

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Show Toast

Show a toast from a click handler with `toast(message, tone)`.

```tsx
const ShowToast = () => (
  <>
    <Button size="sm" onClick={() => toast('Paused run GŻ-412.')}>
      Plain toast
    </Button>{' '}
    <Button size="sm" onClick={() => toast('Link to GŻ-412 copied.', 'ok')}>
      OK
    </Button>{' '}
    <Button size="sm" onClick={() => toast('Rate limit at 82%.', 'warn')}>
      Warning
    </Button>{' '}
    <Button size="sm" onClick={() => toast('Could not copy the link.', 'error')}>
      Error
    </Button>
  </>
);
```

### At The Root

Mount `ToastRegion` once at the app root; `toast()` fills it.

```tsx
const AtTheRoot = () => (
  <>
    <ToastRegion />
    <Button size="sm" onClick={() => toast('Exported the log as a numbered text file.')}>
      Export log
    </Button>
  </>
);
```

### Until Dismissed

A toast that stays (`timeout: 0`) until you call `dismiss()`.

```tsx
const UntilDismissed = function Render() {
  const [handle, setHandle] = useState<ReturnType<typeof toast>>(null);
  return (
    <>
      <Button size="sm" disabled={handle !== null} onClick={() => setHandle(toast('Exporting the log…', { timeout: 0 }))}>
        Export log
      </Button>{' '}
      <Button
        size="sm"
        disabled={handle === null}
        onClick={() => {
          handle?.dismiss();
          setHandle(null);
        }}
      >
        Finish
      </Button>
    </>
  );
};
```

## More stories

- Survives Rerender: Contract test: toasts fill the React region, survive re-renders, cap at `max`, dismiss. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--secondary`, `mg-btn--sm`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#toast
