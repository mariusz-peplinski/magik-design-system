// Severity of every rule in the shared presets. One table, read by the oxlint preset, the ESLint
// preset and the rules.json test, so the three never drift apart.
// `agent` presets raise every 'warn' to 'error': the agent loop gets no warnings it can ignore
// (Builder.io's advice in the research report: a stricter config for the agent loop).

/** magik/* rules (eslint-plugin). */
export const MAGIK_LEVELS = {
  'no-raw-color': 'error',
  'no-unknown-token': 'error',
  'no-mg-class': 'error',
  'prefer-component': 'error',
  'no-forbidden-style': 'error',
  'no-accent-misuse': 'error',
  'one-primary-action': 'warn',
  'no-emoji-icon': 'warn',
};

/** Icon packages and icon fonts: Magik draws glyphs from its Mono font (docs/guidelines.md, Forbidden). */
export const ICON_IMPORT_PATTERNS = [
  'react-icons', 'react-icons/*', 'lucide-react', 'lucide', '@heroicons/*', '@fortawesome/*', 'font-awesome', 'font-awesome/*',
  '@mui/icons-material', '@mui/icons-material/*', 'react-feather', 'feather-icons', 'phosphor-react', '@phosphor-icons/*',
  '@tabler/icons-react', '@tabler/icons', 'bootstrap-icons', 'bootstrap-icons/*', 'material-icons', 'material-icons/*',
  'material-symbols', 'material-symbols/*', '@material-design-icons/*', 'ionicons', 'ionicons/*', '@radix-ui/react-icons',
  'remixicon', 'remixicon/*', 'boxicons', 'boxicons/*', '@iconify/react', '@iconify/*',
];

export const ICON_IMPORT_MESSAGE =
  'Magik uses no icon packages or icon fonts (docs/guidelines.md, Forbidden: "Emoji or icon fonts as decoration"). ' +
  'Use a glyph from the Mono font instead: <Button glyph="+">, ← ↑ → ↓ ✓ × » · …, braille or box drawing; or a word.';

export const raise = (level, strict) => (strict && level === 'warn' ? 'error' : level);
