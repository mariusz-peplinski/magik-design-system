// Emoji and glyphs outside the bundled Mono font (docs/ascii.md, "Covered glyphs"), shared by
// magik/no-emoji-icon (JSX) and the stylelint rule magik/no-forbidden (`content: "…"`).
//
// Flagged:
//   - emoji: any Extended_Pictographic character or sequence (with VS16, skin tones, ZWJ, flags,
//     keycaps), except the covered squares ▪ ▫ and the text marks © ® ™ written without VS16
//   - glyphs the docs name as not in the font or forbidden: ✕ ⋯ ◇ and the shades ░ ▒ ▓
// Not flagged: the covered set (ASCII, ▁…█ ▏…▉, quadrants, ▪▫■□●○◦•, braille, box drawing,
// ← ↑ → ↓ ✓ × » · …), and ordinary text (letters, punctuation, ⌘ for shortcuts).
//
// Invisible code points are built with String.fromCodePoint so this file shows what it matches.

const cp = (...points) => String.fromCodePoint(...points);
const VS16 = cp(0xfe0f); // variation selector 16: "show as emoji"
const ZWJ = cp(0x200d); // zero-width joiner
const KEYCAP = cp(0x20e3);
const TONES = `${cp(0x1f3fb)}-${cp(0x1f3ff)}`; // skin-tone modifiers
const NOT_IN_FONT = [0x2715, 0x22ef, 0x25c7, 0x2591, 0x2592, 0x2593].map((c) => cp(c)).join(''); // ✕ ⋯ ◇ ░ ▒ ▓

const SEQ = new RegExp(
  `(?:\\p{Regional_Indicator}{2}|[#*0-9]${VS16}?${KEYCAP}|\\p{Extended_Pictographic}(?:${VS16}|[${TONES}])*(?:${ZWJ}\\p{Extended_Pictographic}(?:${VS16}|[${TONES}])*)*|[${NOT_IN_FONT}])`,
  'gu',
);
const GLYPH = new RegExp(`[${NOT_IN_FONT}]`, 'u');
const NON_ASCII = /[^\x00-\x7f]/;

// Extended_Pictographic characters that are fine as plain text: the covered squares and © ® ™
const COVERED_PICTOGRAPHIC = new Set(['▪', '▫', '©', '®', '™']);

/** What to write instead, for the usual suspects. */
export const GLYPH_SUBSTITUTES = {
  '✕': '×', '✖': '×', '❌': '×', '❎': '×', '✗': '×', '✘': '×',
  '✔': '✓', '✅': '✓', '☑': '✓',
  '⋯': '…', '◇': '▫', '◆': '▪', '⚫': '●', '⚪': '○', '🔴': '●', '🟢': '●', '🟡': '●',
  '▶': '→', '➡': '→', '⬅': '←', '⬆': '↑', '⬇': '↓', '↗': '→', '↘': '→', '↖': '←', '↙': '←',
  '░': '▫ or a ramp glyph ( .:-=+*#%@)', '▒': '▪ or a ramp glyph ( .:-=+*#%@)', '▓': '▪ or a ramp glyph ( .:-=+*#%@)',
  '⚠': '! with the word', 'ℹ': 'i with the word', '🔍': 'the word "Search"', '⭐': '^ or ▪',
};

/**
 * Emoji and uncovered glyphs in `text`: [{ value, index, kind: 'emoji'|'glyph', substitute? }].
 */
export function findEmoji(text) {
  const out = [];
  if (!text || !NON_ASCII.test(text)) return out;
  for (const m of text.matchAll(SEQ)) {
    const value = m[0];
    if (COVERED_PICTOGRAPHIC.has(value)) continue;
    const first = cp(value.codePointAt(0));
    const kind = GLYPH.test(value) ? 'glyph' : 'emoji';
    out.push({ value, index: m.index, kind, substitute: GLYPH_SUBSTITUTES[value] ?? GLYPH_SUBSTITUTES[first] });
  }
  return out;
}

/**
 * Icon-font class names (Font Awesome, Bootstrap Icons, Material Icons/Symbols, Glyphicons,
 * Ionicons, Codicons, Tabler, Line Awesome, MDI, Remix, Boxicons…). An icon name (`fa-check`,
 * `bi-trash`) or an unambiguous base (`material-icons`, `glyphicon`) is enough on its own; a short
 * base (`fa`, `far`, `bi`, `ti`…) is also an English word or a project class, so it counts only
 * next to an icon name in the same class list.
 */
export const ICON_FONT_NAME = /^(?:fa-[a-z0-9-]+|bi-[a-z0-9-]+|material-icons(?:-[a-z]+)?|material-symbols-[a-z]+|glyphicon|glyphicon-[a-z0-9-]+|ion-[a-z0-9-]+|ionicons|codicon-[a-z0-9-]+|ti-[a-z0-9-]+|la-[a-z0-9-]+|mdi-[a-z0-9-]+|ri-[a-z0-9-]+|bx-[a-z0-9-]+|bxs-[a-z0-9-]+|bxl-[a-z0-9-]+|icofont-[a-z0-9-]+|feather-[a-z0-9-]+|octicon-[a-z0-9-]+|lucide-[a-z0-9-]+)$/;
export const ICON_FONT_BASE = new Set(['fa', 'fas', 'far', 'fal', 'fat', 'fad', 'fab', 'bi', 'ion', 'codicon', 'ti', 'la', 'las', 'lar', 'lab', 'mdi', 'bx', 'bxs', 'bxl', 'feather', 'octicon', 'lucide', 'iconify']);

/** Icon-font classes in a list of class names. */
export function iconFontClasses(names) {
  if (!names.some((n) => ICON_FONT_NAME.test(n))) return [];
  return names.filter((n) => ICON_FONT_NAME.test(n) || ICON_FONT_BASE.has(n));
}
