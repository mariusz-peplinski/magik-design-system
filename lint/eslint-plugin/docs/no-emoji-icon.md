# magik/no-emoji-icon

Emoji, glyphs the bundled Mono font does not have, and icon-font classes in JSX text, attributes and
UI strings. Guidelines: Forbidden "Emoji or icon fonts as decoration"; "ASCII is drawn in Mono, from
glyphs the bundled font actually contains" (docs/ascii.md).

Reported: any emoji (with variation selectors, skin tones, ZWJ sequences, flags, keycaps); `✕ ⋯ ◇`
(not in the font) and the shades `░ ▒ ▓` (in the font, but forbidden); icon-font classes (`fa-check`,
`bi-trash`, `material-symbols-outlined`…; a short base like `fa`/`far` only next to an icon name).
Allowed: the covered set (ASCII, `▁…█`, `▏…▉`, quadrants, `▪ ▫ ■ □ ● ○ ◦ •`, braille, box drawing,
`← ↑ → ↓ ✓ × » · …`), `© ® ™` as text, `⌘` in shortcuts, letters of any script. Strings passed to
`console.*`, `Error` and test helpers are not UI and are skipped. The message suggests the covered
glyph to use where there is one (`✅` -> `✓`, `✕` -> `×`, `⋯` -> `…`).

## Incorrect

```tsx
<h1>🚀 Launch</h1>
<button aria-label="Close ✕">✕</button>
<i className="fa fa-check" />
const STATUS_ICON = { ok: '✅', failed: '❌' };
```

## Correct

```tsx
<h1>Launch</h1>
<Button glyph="×" aria-label="Close" />
<p><span aria-hidden>✓</span> Done</p>
```

Icon packages (`react-icons`, `lucide-react`, `@heroicons/*`…) are reported by the presets'
`no-restricted-imports`.
