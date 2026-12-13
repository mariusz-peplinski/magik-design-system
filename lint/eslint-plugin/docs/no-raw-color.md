# magik/no-raw-color

Raw colours (hex, `rgb()`/`hsl()`/`oklch()`…, named colours) in JSX styles, CSS-in-JS, SVG colour
attributes and colour strings. Guidelines: "All colour comes from tokens"; Forbidden: "Hard-coded hex
values". When the colour equals a token's value in some theme, the message names that token.

Checked: `style={{…}}` and `style="…"`, objects typed `CSSProperties` or named `*style*`/`*css*`,
`el.style.x =`, `el.style.setProperty()`, `Object.assign(el.style, …)`, `css`/`styled` templates and
their `${…}` interpolations, `<style>` text, `fill`/`stroke`/`color`/`stopColor` on host elements,
palettes (`colors`, `theme`, `palette`: hex and functions), consts those read from, and any string
that is a whole 6/8-digit hex or a colour function. A raw fallback in `var(--mg-ink, #fff)` and a
colour taken from a custom property of your own (`var(--brand)`) are reported too.

Allowed without a token: `currentColor`, `transparent`, `inherit`, `none`, `color-mix()` of tokens.

## Incorrect

```tsx
<div style={{ color: '#0f1012', border: '1px solid tomato' }} />
<div style={{ color: 'var(--mg-ink, #fff)' }} />
<div style={{ '--brand': '#ff6600', color: 'var(--brand)' } as React.CSSProperties} />
const Box = styled.div`color: ${(p) => (p.on ? 'white' : 'black')};`;
<path fill="red" />
const BRAND = '#ff0066';
```

## Correct

```tsx
<div style={{ color: 'var(--mg-ink)', border: 'var(--mg-line-w) solid var(--mg-line)' }} />
<path fill="currentColor" />
<Tag color="red">Late</Tag> // a palette name passed to a Magik prop
<div style={{ color: 'color-mix(in oklab, var(--mg-ink) 60%, var(--mg-bg))' }} />
```

Options: `{ attributes: string[] }` adds host attributes whose value is a colour.

Cannot see: colours computed at run time (`` `#${hex}` ``), colours that arrive through props or
imports from other files, contrast between two token colours.
