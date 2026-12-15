<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Nav/Nav.tsx or its stories. -->
# Nav

Site navigation: wordmark, page links (current one marked with `aria-current`), end actions; collapses below 760px.

`import { Nav } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-nav`

The site navigation: the wordmark, the links, and actions at the end.

## Use when

- The top navigation of a site or a documentation page: a wordmark, a few pages, one or two actions.
- A small site with a few links, a language switch and a theme toggle: add `inline`.

## Avoid when

- Navigating the sections of an app: use Sidebar.

## Alternatives

- **Sidebar**: the sections of an app, in a column.
- **TabNav**: the sections of one object, as link tabs.

## Rules

- MUST: Mark the current page's link with `aria-current` (`"page"`, or `"true"`).
- SHOULD: Keep a site's own logo in place of the wordmark.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The accessible name of the navigation (`aria-label` on the `nav`), such as "Main" or "Site". |
| inline | `boolean` | `false` | The short form for small sites: the links stay beside the wordmark at every width (scrolling sideways if they must) and the end wraps below them when it does not fit. |
| wordmark | `ReactNode` |  | The wordmark at the start, linked to the home page (a `Wordmark`), or the site's own logo in its place. |
| end | `ReactNode` |  | The end of the row: actions such as one primary `Button` ("Start a log"), a `NavLangs` language switch, a `ThemeToggle`. |
| toggleLabel | `string` | `'Menu'` | The label of the toggle that shows and hides the links below 760px. |
| children | `ReactNode` |  | `NavLink` elements: the site's pages. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Site navigation: wordmark, pages with the current one marked, a primary action.

```tsx
const Default = () => <Nav
  label="Main"
  wordmark={<Wordmark href="#nav">gżegżółka</Wordmark>}
  end={<Button variant="primary" size="sm" href="#nav">
    Start a log
  </Button>}
>
  <NavLink href="#nav" aria-current="page">
    Product
  </NavLink>
  <NavLink href="#nav">Changelog</NavLink>
  <NavLink href="#nav">Docs</NavLink>
  <NavLink href="#nav">Pricing</NavLink>
</Nav>;
```

### Inline

Inline nav for a small site, with a language switch and a theme toggle.

```tsx
const Inline = () => <Nav
  label="Site"
  inline
  wordmark={<Wordmark href="#nav">pracownia</Wordmark>}
  end={<>
    <NavLangs label="Language">
      <NavLink href="#nav" hrefLang="en" lang="en" aria-current="true">
        English
      </NavLink>
      <NavLink href="#nav" hrefLang="pl" lang="pl">
        Polski
      </NavLink>
    </NavLangs>
    <ThemeToggle />
  </>}
>
  <NavLink href="#nav" aria-current="true">
    Notes
  </NavLink>
  <NavLink href="#nav">Projects</NavLink>
  <NavLink href="#nav">About</NavLink>
</Nav>;
```

## More stories

- Survives Rerender: Contract test: the script-owned toggle survives re-renders; links collapse below 760px. (variant, no snippet)

## NavLink

One link of a Nav or NavLangs; the current page or language has `aria-current`.

`import { NavLink } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The page's name, in Sans. |

## NavLangs

Language switch for the end of a Nav: one NavLink per language, the current one marked.

`import { NavLangs } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The accessible name of the switch (`aria-label`), such as "Language". |
| children | `ReactNode` |  | `NavLink` elements, one per language, with `hrefLang` and `lang`. |

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--primary`, `mg-btn--sm`, `mg-caret`, `mg-js-only`, `mg-nav`, `mg-nav--inline`, `mg-nav__end`, `mg-nav__langs`, `mg-nav__link`, `mg-nav__links`, `mg-nav__toggle`, `mg-wordmark`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#site-nav
