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
  /** With `neutral`, a colour with OKLab chroma below 0.04 (or below the number given) returns 'neutral'.
   *  Store --mg-c-neutral-fill (#8a8f98) for a neutral choice: it comes back as 'neutral'. */
  nearest(hex: string, options: MagikNearestOptions): MagikPaletteName | 'neutral' | null;
}

export interface MagikNearestOptions {
  /** true: greys (chroma below 0.04) return 'neutral'; a number sets that chroma limit; false/0: off. */
  neutral?: boolean | number;
}

export interface MagikMenuApi {
  /** Place an open .mg-menu's list again inside the window and any clipping ancestor (the script
   *  already does this on open, when the list changes size, on window resize and on scroll). Takes
   *  the menu, its button or its list; returns the list, or null when there is no menu. Menus with
   *  --static or data-mg-place="off", and closed ones, are left as they are. An open list keeps its
   *  top-left corner (its rows do not move under the pointer); data-mg-opened="up|down" on it says
   *  which way it opened. */
  place(menu: MagikTarget): HTMLElement | null;
}

/** One string per layer (<pre>), a single string for one layer, or null to keep what is there. */
export type MagikAsciiFrame = string | ReadonlyArray<string | null | undefined> | null | undefined;

export interface MagikAsciiOptions {
  /** Frames per second, 1–12. Default 8. */
  fps?: number;
}

export interface MagikAsciiStats {
  /** Frames drawn so far (not counting frame 0). */
  frames: number;
  /** Cells in the grid (rows × widest line). */
  cells: number;
  /** Share of cells changed by the last frame, 0–1. */
  last: number;
  /** Mean share changed per frame; aim for under 0.05. */
  mean: number;
  max: number;
}

export interface MagikAsciiHandle {
  /** Stop ticking; the last frame stays. */
  stop(): void;
  stats(): MagikAsciiStats;
}

export interface MagikAsciiApi {
  /** Animate a piece of your own on Magik's clock: the layers are the element's <pre> children
   *  (or the element itself if it is a <pre>), the markup is frame 0, and frame(t) gets the running
   *  time in seconds. Pauses off-screen, in a hidden tab, under reduced motion and inside
   *  [data-mg-paused]; writes a layer only when it changed. Null if the element or its layers are missing. */
  animate(el: MagikTarget, frame: (t: number) => MagikAsciiFrame, options?: MagikAsciiOptions): MagikAsciiHandle | null;
}

/** Built-in spinner presets; Magik.spinner.define adds more. */
export type MagikSpinnerName = 'sand' | 'braille' | 'line' | 'arrows' | 'letters' | 'eq' | 'dots';

export interface MagikSpinnerPreset {
  /** One string per frame; all of one length (in characters) so the text after it does not move. */
  frames: string[];
  /** Milliseconds per frame. At least 84 (≤ 12 fps). Default 120. */
  ms?: number;
}

export interface MagikSpinnerApi {
  /** Add or replace a preset, used with data-mg-spinner="name". */
  define(name: string, preset: MagikSpinnerPreset): void;
  names(): string[];
  frames(name: MagikSpinnerName | string): string[] | null;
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
  readonly menu: MagikMenuApi;
  readonly ascii: MagikAsciiApi;
  readonly spinner: MagikSpinnerApi;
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
