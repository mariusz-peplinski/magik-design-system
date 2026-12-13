# magik/prefer-component

A raw host element for which a Magik component exists: `<button>` -> `<Button>`, `<dialog>` ->
`<Dialog>`, `<input>` -> `<Input>`, `<input type="checkbox">` -> `<Checkbox>`, `<textarea>`,
`<select>`, `<table>`, `<details>`, `<progress>`, `<kbd>`… The map comes from the package manifest
(`replaces`), filtered to components that exist; the message names the component and its import.

## Incorrect

```tsx
<button onClick={save}>Save</button>
<input type="checkbox" checked={on} />
<dialog open>…</dialog>
```

## Correct

```tsx
import { Button, Checkbox, Dialog } from 'magik-design-system/react';
<Button onClick={save}>Save</Button>
<Checkbox checked={on} />
<Dialog open>…</Dialog>
<input type="hidden" name="id" value={id} />    // not a control: allowed
```

Options: `{ elements: { button: 'MyButton', nav: 'Nav', table: false } }` extends or overrides the
map (`false` turns an element off); `{ ignoreInside: ['MyWrapper'] }`; `{ importFrom }`.

Cannot see: elements created with `document.createElement`, or rendered by other libraries.
