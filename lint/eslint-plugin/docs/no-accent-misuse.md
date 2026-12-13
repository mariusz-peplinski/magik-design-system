# magik/no-accent-misuse

The accent (`--mg-accent*`, `--mg-focus`) used as the fill of a button, or as a status colour.
Guidelines: "Accent means look here … never a status and never the fill of the primary button";
Forbidden: "Accent-filled primary buttons, accent as success/error".

Conservative: it decides by the names around the style (the element, its `className`, `variant`,
`role`, the style object's variable or key, a `styled.button` tag, a CSS selector) and a status map
(`{ error: 'var(--mg-accent)' }`).

## Incorrect

```tsx
<Button style={{ background: 'var(--mg-accent)' }}>Go</Button>
const primaryButtonStyle = { background: 'var(--mg-accent)' };
<span className="status-error" style={{ color: 'var(--mg-accent)' }}>Failed</span>
const statusColors = { error: 'var(--mg-accent)' };
```

## Correct

```tsx
<Button variant="primary">Go</Button>                                  // inverse ink
<span style={{ color: 'var(--mg-danger)' }}>× Failed</span>             // status token + glyph + word
<li aria-current="page" style={{ borderLeftColor: 'var(--mg-accent)' }}>Runs</li>
```

Cannot see: names that say neither button nor status, colours chosen at run time, how many accent
moments a whole view has (the guidelines allow zero to three).
