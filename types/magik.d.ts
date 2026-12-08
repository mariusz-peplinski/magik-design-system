// Type declarations for js/magik.js (Magik Design System). Hand-written; keep in step with the script.
// The script is a classic side-effect script: importing it defines window.Magik and exports nothing.
//
//   import 'magik-design-system';            // runs js/magik.js
//   window.Magik?.toast('Saved', 'ok');
//   el.addEventListener('magik:select', (e) => e.detail.row);

export type MagikTheme = 'dark' | 'light';
export type MagikTemp = 'cool' | 'warm';
export type MagikToastTone = 'ok' | 'warn' | 'error' | 'info';

/** An element, or a CSS selector resolved with document.querySelector. */
export type MagikTarget = Element | string;

export interface MagikThemeState {
  theme: MagikTheme;
  temp: MagikTemp;
}

export interface MagikThemeApi {
  /** Current theme, read from data-theme / data-mg-temp on <html>. */
  get(): MagikThemeState;
  /** Set or toggle either part; stored in localStorage when <html data-mg-remember>. */
  set(next: { theme?: MagikTheme | 'toggle'; temp?: MagikTemp | 'toggle' }): MagikThemeState;
  /** Toggle dark / light. */
  toggle(): MagikThemeState;
}

export interface MagikToastOptions {
  tone?: MagikToastTone;
  /** Milliseconds before it leaves; 0 keeps it until dismissed. Default 4000. */
  timeout?: number;
  /** Most toasts shown at once; older ones are removed. Default 3. */
  max?: number;
}

export interface MagikToastHandle {
  el: HTMLElement;
  dismiss(): void;
}

export interface MagikDialogApi {
  /** showModal() with the entry animation (.mg-dialog, .mg-palette, .mg-drawer); focuses
   *  [data-mg-autofocus] or [autofocus] inside; focus returns to `opener` (or the active element) on close. */
  open(dialog: MagikTarget, opener?: Element | null): HTMLDialogElement | null;
  /** Close with the exit animation; `value` becomes the dialog's returnValue. The native `close`
   *  event fires afterwards. Closes even while data-mg-busy is set (only user closes are blocked). */
  close(dialog: MagikTarget, value?: string | null): void;
}

/** The seven extended palette colours, in order. */
export type MagikPaletteName = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'violet';

export interface MagikPaletteApi {
  /** ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet'] (frozen). */
  readonly names: readonly MagikPaletteName[];
  /** The palette colour closest to a hex colour ('#e5604f', 'e5604f', '#e56'); null if not a hex colour.
   *  Greys land on the nearest hue. */
  nearest(hex: string): MagikPaletteName | null;
  /** With `neutral`, a colour with OKLab chroma below 0.04 (or below the number given) returns 'neutral'. */
  nearest(hex: string, options: MagikNearestOptions): MagikPaletteName | 'neutral' | null;
}

export interface MagikNearestOptions {
  /** true: greys (chroma below 0.04) return 'neutral'; a number sets that chroma limit; false/0: off. */
  neutral?: boolean | number;
}

export interface MagikApi {
  readonly version: string;
  /** Set up indicators, ASCII renderers, spinners, bars and marks inside root (default: document). Idempotent. */
  init(root?: ParentNode | string | null): MagikApi;
  /** init(root), then re-measure every sliding indicator in or around root. Call after a framework
   *  changed state without an event or attribute change (e.g. a controlled radio's `checked`). */
  refresh(root?: ParentNode | string | null): MagikApi;
  toast(message: string, options?: MagikToastOptions | MagikToastTone): MagikToastHandle | null;
  readonly theme: MagikThemeApi;
  readonly dialog: MagikDialogApi;
  readonly palette: MagikPaletteApi;
  /** True when prefers-reduced-motion: reduce matches. */
  reducedMotion(): boolean;
}

export interface MagikTabChangeDetail {
  tab: HTMLElement;
  index: number;
  panel: HTMLElement | null;
}
export interface MagikSelectDetail {
  row: HTMLTableRowElement;
  previous: HTMLTableRowElement | null;
}
export interface MagikCommandDetail {
  /** The option's data-mg-command ('' when absent). */
  command: string;
  option: HTMLElement;
  palette: HTMLDialogElement;
}
export interface MagikToggleDetail {
  checked: boolean;
}

/** Events dispatched by js/magik.js. All bubble; magik:theme is dispatched on document. */
export interface MagikEventMap {
  'magik:theme': CustomEvent<MagikThemeState>;
  'magik:tabchange': CustomEvent<MagikTabChangeDetail>;
  'magik:select': CustomEvent<MagikSelectDetail>;
  'magik:command': CustomEvent<MagikCommandDetail>;
  'magik:toggle': CustomEvent<MagikToggleDetail>;
  'magik:open': CustomEvent<Record<string, never>>;
}

declare global {
  interface Window {
    Magik?: MagikApi;
  }
  // Typed addEventListener('magik:…') on elements and the document.
  interface HTMLElementEventMap extends MagikEventMap {}
  interface DocumentEventMap extends MagikEventMap {}
}
