'use client';
import { Fragment, forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../internal/cx.js';
import { Kbd } from '../Kbd/Kbd.js';

export interface SearchProps extends Omit<ComponentPropsWithoutRef<'input'>, 'size' | 'type'> {
  /**
   * What is searched ("Search runs"): the field's accessible name (`aria-label`), and its
   * placeholder unless you give another. A search field shows no label of its own.
   */
  label: string;
  /**
   * A key hint at the right end of the field (`/`), as a key cap hidden from screen readers. It
   * only shows the key; bind it yourself.
   */
  shortcut?: string;
  /**
   * Classes for the wrapper (`mg-search`), the box you lay out. Every other prop, and `ref`, go to
   * the native `<input type="search">`.
   */
  className?: string;
  /** Inline style of the wrapper, like `className` (a width: `{ width: 280 }`). */
  style?: ComponentPropsWithoutRef<'div'>['style'];
}

/**
 * A search field with an optional key hint. It is a native `<input type="search">`: `value` and
 * `onChange` (controlled) or `defaultValue` (uncontrolled) work as usual; the browser's own clear
 * button is hidden.
 *
 * @summary Search field (native type="search") with an optional key hint such as `/`.
 * @useWhen People filter or search a list, a table or a log in place.
 * @alternative SearchTrigger: a button that looks like a search field and opens the command palette.
 * @alternative Input: a filter that is not a search, inside a Field with a visible label.
 * @see docs/components.md#search
 * @import import { Search } from 'magik-design-system/react';
 */
export const Search = forwardRef<HTMLInputElement, SearchProps>(function Search(props, ref) {
  const { label, shortcut, placeholder, className, style, ...rest } = props;
  return (
    <div className={cx('mg-search', className)} style={style}>
      <input
        {...rest}
        ref={ref}
        type="search"
        className="mg-input"
        placeholder={placeholder ?? label}
        aria-label={label}
      />
      {shortcut !== undefined && (
        <Kbd aria-hidden="true">{shortcut}</Kbd>
      )}
    </div>
  );
});

export interface SearchTriggerProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * The id of the command palette (or dialog) it opens, bare, without `#` (`data-mg-open`).
   * js/magik.js opens it with `showModal()` and returns focus here when it closes. (Named
   * `opens`, not `open`: on `Dialog`, `Drawer` and `CommandPalette`, `open` is their own state.)
   */
  opens?: string;
  /**
   * The word for what it does. The visible text is this word with `…`; the accessible name is
   * the word and the keys ("Search, Ctrl K"), so it contains the visible text, as speech input
   * needs.
   * @default 'Search'
   */
  label?: string;
  /**
   * The palette's shortcut, one entry per key: `['Ctrl', 'K']`. Shown as key caps; it does not
   * bind the keys (put `data-mg-hotkey` on the palette for that).
   */
  shortcut?: readonly string[];
}

/**
 * A button that looks like a search field and opens the command palette. Clicking it opens the
 * palette named in `opens` through js/magik.js; without the script it does nothing.
 *
 * Its accessible name is the label and the keys ("Search, Ctrl K"), not "Search, shortcut
 * Ctrl K" as in the HTML docs: the name must contain the visible text, key caps included, which
 * the documented name does not (axe `label-content-name-mismatch`).
 *
 * @summary Button styled as a search field that opens the command palette (`opens="palette"`, a bare id).
 * @useWhen An app has a command palette: put this trigger in the header or sidebar.
 * @alternative Search: a real search field that filters in place.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it opens the palette; without it the trigger does nothing.
 * @see docs/components.md#search
 * @see docs/components.md#command-palette
 * @import import { SearchTrigger } from 'magik-design-system/react';
 */
export const SearchTrigger = forwardRef<HTMLButtonElement, SearchTriggerProps>(function SearchTrigger(props, ref) {
  const { opens, label = 'Search', shortcut, type = 'button', className, ...rest } = props;
  const keys = shortcut ?? [];
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx('mg-search-trigger', className)}
      data-mg-open={opens}
      aria-label={rest['aria-label'] ?? (keys.length ? `${label}, ${keys.join(' ')}` : undefined)}
    >
      <span className="mg-search-trigger__text">{label}…</span>
      {/* the spaces keep the keys apart in the accessible text; the flex layout does not render them */}
      {keys.map((key, i) => (
        <Fragment key={`${key}-${i}`}>
          {' '}
          <Kbd>{key}</Kbd>
        </Fragment>
      ))}
    </button>
  );
});
