import { create } from 'storybook/theming';

// Storybook's own chrome (sidebar, toolbar, docs pages) in Magik's dark, cool theme. Storybook's
// theme takes plain values, not custom properties, so these repeat tokens: --mg-bg, --mg-panel,
// --mg-raised, --mg-ink, --mg-ink-2, --mg-mute, --mg-line, the accent. Stories themselves load the
// real stylesheet and follow the Theme toolbar.
export default create({
  base: 'dark',
  brandTitle: '^ magik',
  brandUrl: 'https://github.com/mariusz-peplinski/magik-design-system',

  fontBase: '"IBM Plex Sans", system-ui, sans-serif',
  fontCode: '"Source Code Pro", ui-monospace, monospace',

  colorPrimary: '#ff0066',
  colorSecondary: '#ff0066',

  appBg: '#0f1012',
  appContentBg: '#0f1012',
  appPreviewBg: '#0f1012',
  appBorderColor: '#282b30',
  appBorderRadius: 4,

  textColor: '#eceef1',
  textInverseColor: '#0f1012',
  textMutedColor: '#8a8f98',

  barBg: '#16181b',
  barTextColor: '#c5cad3',
  barSelectedColor: '#eceef1',
  barHoverColor: '#eceef1',

  inputBg: '#16181b',
  inputBorder: '#282b30',
  inputTextColor: '#eceef1',
  inputBorderRadius: 3,

  buttonBg: '#1e2024',
  buttonBorder: '#282b30',
  booleanBg: '#16181b',
  booleanSelectedBg: '#1e2024',
});
