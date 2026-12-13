# magik/no-mg-class

Hand-written `mg-*` class names. Magik's React components render their own classes, ARIA and
behaviour; markup copied by hand drifts. The message names the component that owns the class (from
`manifest/classes.json` / `components.json`), says when a class does not exist (an invented modifier
of a real block, or an invented block), and when no component renders it yet.

Checked: `className`/`class` strings, templates (a `${}` after `mg-btn--` is a built name), `clsx`,
`cn`, `classnames`, `cx`, `twMerge` arguments, objects, arrays, `?:`, `&&`, `+`, `[…].join(' ')`,
consts declared in the file, `el.className =`, `classList.add/toggle`, `setAttribute('class')`,
`createElement` props, and `class="…"` inside HTML strings.

## Incorrect

```tsx
<button className="mg-btn mg-btn--primary">Save</button>    // -> <Button variant="primary">
<div className={clsx('mg-card', { 'mg-card--raised': on })} />
<span className={`mg-tag--${tone}`} />                      // built at run time
<span className="mg-tag--neon" />                           // does not exist
```

## Correct

```tsx
import { Button, Tag } from 'magik-design-system/react';
<Button variant="primary">Save</Button>
<Tag color={tone}>Late</Tag>
<main className="mg">…</main>       // the scope root is set by hand
```

Options: `{ allow: string[] }` classes or prefixes ending in `-`/`_` to accept (replaces the default
`["mg", "mg-reading"]`); `{ allowUnowned: true }` accepts real classes no component renders yet;
`{ importFrom }` changes the import path in messages.

Cannot see: class names assembled from variables it cannot resolve (imports, props, function results).
