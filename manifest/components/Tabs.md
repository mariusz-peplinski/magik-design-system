<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Tabs/Tabs.tsx or its stories. -->
# Tabs

Tabs that switch panels of content (role="tablist"); React owns the selection, the script slides the accent line.

`import { Tabs } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-tabs`

Tabs: a row of tabs that switch between panels of content, with a 2px accent line under the selected tab.

## Use when

- Switching between panels of related content in one place: filters of a list, sections of a run.

## Avoid when

- Each tab is its own page with its own address: use TabNav with TabLink.
- Choosing a value or a mode (a range, a view) rather than showing a panel: use SegmentedControl.

## Alternatives

- **TabNav**: link tabs, each a page, marked with `aria-current`.
- **SegmentedControl**: a few short options, one chosen, without panels.

## Rules

- SHOULD: Show how many items a tab holds with a `Count` after its label.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| value | `string` |  | The selected tab's `value`, for controlled tabs. |
| defaultValue | `string` |  | The tab selected at first, for uncontrolled tabs. |
| onValueChange | `(value: string) => void` |  | Called with the new value when a person selects a tab (click, arrow keys, Home, End). |
| children | `ReactNode` |  | A `TabList` with `Tab` elements, and one `TabPanel` per tab. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Tabs over panels (filters of a list), with counts and a disabled tab.

```tsx
const Default = () => <Tabs defaultValue="all">
  <TabList label="Run filter" rule>
    <Tab value="all">
      All <Count>6</Count>
    </Tab>
    <Tab value="run">
      Running <Count>1</Count>
    </Tab>
    <Tab value="human">
      Need a human <Count>2</Count>
    </Tab>
    <Tab value="archived" disabled>
      Archived
    </Tab>
  </TabList>
  <TabPanel value="all">Six runs in Pracownia Źdźbło, newest first.</TabPanel>
  <TabPanel value="run">GŻ-412 · Migrate database to Postgres 17 · 64%.</TabPanel>
  <TabPanel value="human">GŻ-411 waits for review; GŻ-409 failed at 03:12.</TabPanel>
</Tabs>;
```

### Link Tabs

Link tabs (TabNav): each tab a page; the current one has `aria-current="page"`.

```tsx
const LinkTabs = () => (
  <TabNav label="Run sections" size="sm">
    <TabLink href="#tabs" aria-current="page">
      Overview
    </TabLink>
    <TabLink href="#tabs">Log</TabLink>
    <TabLink href="#tabs">Files</TabLink>
  </TabNav>
);
```

### Controlled

Controlled tabs: `value` + `onValueChange`, switchable from elsewhere in the app.

```tsx
const Controlled = function Render() {
  const [tab, setTab] = useState('run');
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabList label="Run filter" rule>
        <Tab value="all">All</Tab>
        <Tab value="run">Running</Tab>
      </TabList>
      <TabPanel value="all">Six runs, newest first.</TabPanel>
      <TabPanel value="run">GŻ-412 · 64%.</TabPanel>
    </Tabs>
  );
};
```

## More stories

- Keyboard Navigation: Keyboard contract: arrows, Home, End move one step, skip disabled tabs; panel and line follow. (variant, no snippet)
- Survives Rerender: Contract test: controlled tabs survive clicks, outside changes, re-renders and new tabs. (variant, no snippet)
- Refused Change: Contract test: a refused change leaves the old tab, panel and line in place. (variant, no snippet)

## TabList

The row of Tab elements (role="tablist"), inside Tabs; needs a `label`.

`import { TabList } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The accessible name of the tab list (`aria-label`): what the tabs switch, such as "Run filter". |
| size | `'md'\|'sm'` | `'md'` | Height of the tabs: `md`, or `sm` at the height of a medium control. |
| rule | `boolean` | `false` | A 1px line under the whole row of tabs, for tabs that sit above a panel without a frame. |
| children | `ReactNode` |  | `Tab` elements. |

## Tab

One tab of a TabList; `disabled` tabs are skipped by the arrow keys.

`import { Tab } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| value (required) | `string` |  | The value this tab stands for; matches the `value` of its `TabPanel`. |
| children | `ReactNode` |  | The label, in Sans, optionally followed by a `Count` ("Running 1"). |

## TabPanel

The content shown while its Tab is selected (role="tabpanel").

`import { TabPanel } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| value (required) | `string` |  | The value of the `Tab` that shows this panel. |
| children | `ReactNode` |  | The panel's content. |

## TabNav

Link tabs (a `nav` of links styled as tabs); the current page has `aria-current="page"`.

`import { TabNav } from 'magik-design-system/react';`

- MUST: Mark the current page's link with `aria-current="page"`.

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The accessible name of the navigation (`aria-label`), such as "Run sections". |
| size | `'md'\|'sm'` | `'md'` | Height of the tabs: `md`, or `sm` at the height of a medium control. |
| rule | `boolean` | `false` | A 1px line under the whole row of tabs. |
| children | `ReactNode` |  | `TabLink` elements. |

## TabLink

One link tab of a TabNav; the current one takes `aria-current="page"`.

`import { TabLink } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The section's name, in Sans. |

## Classes

Renders `mg-count`, `mg-indicator`, `mg-tabpanel`, `mg-tabs`, `mg-tabs--rule`, `mg-tabs--sm`, `mg-tabs__tab`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#tabs
- docs/install.md#react-and-the-sliding-indicators
