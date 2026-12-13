# Known gaps

What the React line does not have yet, found while the components were ported and their stories
rewritten to use each other. Each gap names the canonical markup that has no component form, so a
product that needs it today can still copy the demo block. New gaps found in products arrive in
their `MAGIK-GAPS.md` (`npx magik gap`).

## No component

| Gap | Canonical markup | Today |
|---|---|---|
| Avatar | `mg-avatar` (2px corners, initials) | Rendered only inside `SidebarWorkspace` and `SidebarUser`. |
| Listbox and split menu | `mg-menu` with `role="listbox"`, `mg-menu--split` | `Menu` covers action menus only. Choosing a value is `Select`. |
| Empty table body | `mg-table-empty` | Not ported. Use `EmptyState` under the table. |
| Standalone error hint | `<p class="mg-hint mg-hint--error">` | Only `Field` renders the hint, under a control. |
| Family-only mono | `<span class="mg-mono">` | `Text variant="mono"` also sets a size. `mg-mono` is a utility a product may write. |

## A component lacks a form

| Component | Missing | Today |
|---|---|---|
| `Dialog` | A slot for the ASCII figure (`mg-dialog__figure`) | Pass `AsciiFigure` with `className="mg-dialog__figure"`. |
| `CardBody` | Being the prose element itself (`mg-card__body mg-prose`) | Nest `Prose` inside it: one extra `div`. |
| `Sidebar` | The drawer form (`nav.mg-sidebar > div.mg-sidebar__nav`) | Always `aside > nav`: one extra landmark inside a drawer. |
| `Stepper` | A `span` label with `aria-labelledby` on the group | Inside `Field` it gets `label[for]`; the accessible name is the same. |
| `TabNav`, `TabList`, `SegmentedControl`, `SidebarNav` | A prop for `data-mg-indicator="off"` | Pass the attribute. |
| `NavLink`, `SidebarLink`, `TabLink`, `BreadcrumbItem` | A router link (`asChild` or `as`) | Always an `<a>`. With a client router, handle `onClick` and call the router. |
| `Button` | A typed `toast` prop for `data-mg-toast` | Pass the attribute, or call `toast()`. |

## Behaviour

- `Stepper`, `Menu`, `Tooltip`, `CommandPalette` and the ASCII pieces need `js/magik.js`. Without the
  script they render and do nothing.
- A component given no value for a required prop renders a class such as `mg-status--undefined`.
  TypeScript reports the missing prop; `magik audit` reports the class.

## Names

- `Range`, `Text` and `Window` shadow DOM globals. A module that also uses the DOM `Range` imports
  the component under another name.
- Severity is `error` on `Alert`, `Status`, `RunLog` and `Toast`, and `danger` on `Progress` and
  `CharacterBar`. The props mirror the CSS modifiers.
- `Dialog` sizes are `default`, `md`, `lg`, `xl`: `md` is a step up from the default.
