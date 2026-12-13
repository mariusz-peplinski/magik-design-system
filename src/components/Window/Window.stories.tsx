import preview from '../../../.storybook/preview';
import { BreadcrumbItem, Breadcrumbs } from '../Breadcrumbs/Breadcrumbs.js';
import { Button } from '../Button/Button.js';
import { Kbd, Keys } from '../Kbd/Kbd.js';
import { KeyValueItem, KeyValueList } from '../KeyValueList/KeyValueList.js';
import { SectionRule } from '../SectionRule/SectionRule.js';
import { Sidebar, SidebarLink, SidebarNav, SidebarUser, SidebarWorkspace } from '../Sidebar/Sidebar.js';
import { Status } from '../Status/Status.js';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, TableRowButton } from '../Table/Table.js';
import { Tag } from '../Tag/Tag.js';
import { Detail, DetailGroup, DetailNote, DetailRow, Window } from './Window.js';

const meta = preview.meta({
  component: Window,
  subcomponents: { Detail, DetailGroup, DetailRow, DetailNote },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'window',
      reactOnly: {
        'class:mg-indicator': 'the shared hover/current box js/magik.js inserts at init into the SidebarNav',
      },
    },
    layout: 'padded',
  },
});

const sidebar = (
  <Sidebar label="Workspace">
    <SidebarWorkspace avatar="PŹ" chevron={false}>
      Pracownia Źdźbło
    </SidebarWorkspace>
    <SidebarNav label="Workspace sections">
      <SidebarLink href="#window">Tasks</SidebarLink>
      <SidebarLink href="#window" aria-current="page">
        Runs
      </SidebarLink>
      <SidebarLink href="#window">Agents</SidebarLink>
    </SidebarNav>
    <SidebarUser avatar="ZŻ">Zofia Żak</SidebarUser>
  </Sidebar>
);

const crumbs = (
  <Breadcrumbs label="Breadcrumbs">
    <BreadcrumbItem href="#window">Pracownia Źdźbło</BreadcrumbItem>
    <BreadcrumbItem>Runs</BreadcrumbItem>
  </Breadcrumbs>
);

const runs = (
  <Table caption="Runs" interactive cards select>
    <TableHead>
      <TableRow>
        <TableHeaderCell>ID</TableHeaderCell>
        <TableHeaderCell>Task</TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow defaultCurrent>
        <TableCell variant="id">GŻ-412</TableCell>
        <TableCell card="title">
          <TableRowButton>Migrate database to Postgres 17</TableRowButton>
        </TableCell>
        <TableCell card="end">
          <Status tone="run">Running</Status>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell variant="id">GŻ-409</TableCell>
        <TableCell card="title">
          <TableRowButton>Night invoice export</TableRowButton>
        </TableCell>
        <TableCell card="end">
          <Status tone="error">Error</Status>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
);

const detail = (
  <Detail
    aria-label="Run details"
    itemId="GŻ-412"
    title="Migrate database to Postgres 17"
    titleAs="h4"
    badges={
      <>
        <Status tone="run" size="lg">
          Running
        </Status>
        <Tag color="cyan">database</Tag>
      </>
    }
    actions={
      <>
        <Button size="sm">Pause</Button>
        <Button variant="danger" size="sm">
          Abort run
        </Button>
      </>
    }
    style={{ minHeight: 360 }}
  >
    <DetailGroup>
      <SectionRule sub level={5}>
        Parameters
      </SectionRule>
      <KeyValueList>
        <KeyValueItem label="Executor">agent · sójka-2</KeyValueItem>
        <KeyValueItem label="Progress" mono>
          64%
        </KeyValueItem>
      </KeyValueList>
    </DetailGroup>
  </Detail>
);

/**
 * The app screen: workspace navigation on the frame, the runs on the panel with the view's one
 * primary button in the top row, and the selected run's detail raised beside them. Narrow the
 * canvas to watch the window answer to its own width.
 * @summary App screen: sidebar on the frame, list panel with top row and foot, raised detail of the selected run.
 */
export const Runs = meta.story({
  tags: ['canonical'],
  args: {
    sidebar,
    top: (
      <>
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem href="#window">Pracownia Źdźbło</BreadcrumbItem>
          <BreadcrumbItem>Runs</BreadcrumbItem>
        </Breadcrumbs>
        <Button variant="primary" size="sm" glyph="+">
          New task
        </Button>
      </>
    ),
    foot: (
      <>
        <span>2 runs</span>
        <Keys aria-hidden="true">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> select
        </Keys>
      </>
    ),
    detail,
    children: runs,
  },
});

/**
 * The selected item's detail on its own, beside a list of your own layout: ID and tools at the
 * top, title, badges, groups of fields, a note, actions at the foot.
 * @summary A Detail panel on its own: ID, title, badges, a group, a row, a note, actions.
 */
export const DetailPanel = meta.story({
  args: {},
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Detail
        itemId="GŻ-409"
        title="Night invoice export"
        tools={<Button variant="ghost" size="sm" iconOnly glyph="#" aria-label="Copy link" />}
        actions={<Button size="sm">Retry</Button>}
      >
        <DetailGroup>
          <DetailRow>Last run 02:00 · 4 min 12 s</DetailRow>
        </DetailGroup>
        <DetailNote>The run log is kept for 30 days.</DetailNote>
      </Detail>
    </div>
  ),
});

/**
 * A window without a detail panel, for a view that is only a list; the list keeps the whole panel.
 * @summary List-only window: no detail panel.
 */
export const ListOnly = meta.story({
  tags: ['!manifest'],
  args: { sidebar, top: crumbs, foot: <span>2 runs</span>, children: runs },
});
