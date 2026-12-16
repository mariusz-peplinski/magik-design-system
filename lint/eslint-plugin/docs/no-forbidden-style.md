# magik/no-forbidden-style

The guidelines' Forbidden list and Fixed shape, motion and type rules, in inline styles and CSS-in-JS:

- shadows and glow (`box-shadow` other than `none`, `text-shadow`, `drop-shadow()`)
- gradients (`linear-/radial-/conic-gradient()`, `<linearGradient>`, `<radialGradient>`)
- blur and glass (`backdrop-filter`, `filter: blur()`, `<feGaussianBlur>`, `<feDropShadow>`)
- radius above 4px, `%` radius, pills; a literal radius of 2–4px must be the token
- `transition: all` (or a transition with no property named), springs (`cubic-bezier` overshoot),
  literal durations and easings where `--mg-dur-*` / `--mg-ease` exist
- font families other than `var(--mg-font-sans|mono)`; literal font sizes, line heights and weights, with the
  nearest step offered as `<Text variant>` or `font: var(--mg-type-*)` and its letter-spacing; `font` with one
  token that is not a type step (`font: 'var(--mg-text-title)'`, which the browser drops)
- `z-index` at or above the smallest `--mg-z-*` token (30)
- re-declared tokens: only `--mg-row`, `--mg-control-*`, `--mg-section`, `--mg-rail`, `--mg-measure`,
  in px and inside their Adjustable ranges; never colour or other Fixed tokens
- utility classes that spell the same (`shadow-lg`, `rounded-full`, `bg-gradient-*`, `backdrop-blur`, `transition-all`)

## Incorrect

```tsx
<div style={{ boxShadow: '0 1px 4px var(--mg-line)', borderRadius: 8, zIndex: 9999 }} />
<div style={{ transition: 'all 200ms ease', fontFamily: 'Inter, sans-serif', fontSize: 14 }} />
<strong style={{ font: 'var(--mg-text-title)' }}>128</strong>
<div style={{ '--mg-row': '20px', '--mg-ink': 'var(--mg-mute)' } as React.CSSProperties} />
<div className="shadow-lg rounded-full" />
```

## Correct

```tsx
<div style={{ border: 'var(--mg-line-w) solid var(--mg-line)', borderRadius: 'var(--mg-radius-panel)', zIndex: 'var(--mg-z-menu)' }} />
<div style={{ transition: 'background-color var(--mg-dur-base) var(--mg-ease)' }} />
<strong style={{ font: 'var(--mg-type-readout)', letterSpacing: 'var(--mg-tracking-title)', fontVariantNumeric: 'tabular-nums' }}>128</strong>
<div style={{ '--mg-row': '40px' } as React.CSSProperties} />
```

Options: `{ utilityClasses: false }` stops checking class names.

Cannot see: styles set from values it cannot resolve, CSS files (stylelint's `magik/no-forbidden`
covers those), and component-library props that produce shadows.
