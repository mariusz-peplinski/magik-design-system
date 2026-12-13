# magik/no-unknown-token

`var(--mg-x)` (or `'--mg-x'` as a key or a `setProperty` name) where `--mg-x` is neither a Magik token
nor a component parameter the package CSS reads. An unknown custom property resolves to nothing, so
the style silently falls back. The message suggests the nearest real token (a typo, a shared word,
or the token with that role: `--mg-text-color` -> `--mg-ink`, `--mg-border` -> `--mg-line`), and an
editor suggestion replaces it. Far-off names get no guess.

## Incorrect

```tsx
<div style={{ background: 'var(--mg-colour-bg)' }} />       // -> --mg-bg
<div style={{ borderColor: 'var(--mg-border)' }} />          // -> --mg-line
const css = `.x { color: var(--mg-primary); }`;              // no such token
```

## Correct

```tsx
<div style={{ background: 'var(--mg-bg)', borderColor: 'var(--mg-line)' }} />
```

Options: `{ allow: string[] }` token names (without `--`) to accept.

The token list comes from `manifest/tokens.json` (or `tokens/tokens.json`) of the installed package.
