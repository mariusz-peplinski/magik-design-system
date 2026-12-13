import preview from '../../../.storybook/preview';
import { BreadcrumbItem, Breadcrumbs } from './Breadcrumbs.js';

const meta = preview.meta({
  component: Breadcrumbs,
  subcomponents: { BreadcrumbItem },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'crumbs' } },
});

/**
 * The way back up from a page deep in the hierarchy: links to the levels above, then the current
 * page as plain text.
 * @summary Links to the levels above, ending with the current page (no `href`).
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { label: 'Breadcrumbs' },
  render: (args) => (
    <Breadcrumbs {...args}>
      <BreadcrumbItem href="#crumbs">Pracownia Źdźbło</BreadcrumbItem>
      <BreadcrumbItem href="#crumbs">Runs</BreadcrumbItem>
      <BreadcrumbItem>GŻ-412</BreadcrumbItem>
    </Breadcrumbs>
  ),
});
