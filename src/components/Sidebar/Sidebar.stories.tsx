import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { Count } from '../Count/Count.js';
import { Layer } from '../Layer/Layer.js';
import { Sidebar, SidebarLink, SidebarNav, SidebarUser, SidebarWorkspace } from './Sidebar.js';

const meta = preview.meta({
  component: Sidebar,
  subcomponents: { SidebarWorkspace, SidebarNav, SidebarLink, SidebarUser },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'sidebar',
      reactOnly: {
        'class:mg-indicator': 'the shared hover/current box js/magik.js inserts at init',
      },
    },
  },
  // the sidebar sits on the frame layer, --mg-rail wide, as in the demo's frame
  decorators: [
    (Story) => (
      <Layer level={0} style={{ display: 'flex', width: 'var(--mg-rail)', height: 440, borderRadius: 'var(--mg-radius-panel)' }}>
        <Story />
      </Layer>
    ),
  ],
});

/**
 * An app's sidebar: the workspace switch, the sections (an unread count on the inbox, the current
 * section marked, a view switch as a button) and the signed-in person.
 * @summary App sidebar: workspace switch, section links with the current one marked, and the user.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { label: 'Workspace' },
  render: (args) => (
    <Sidebar {...args}>
      <SidebarWorkspace avatar="PŹ">Pracownia Źdźbło</SidebarWorkspace>
      <SidebarNav label="Workspace sections">
        <SidebarLink href="#sidebar">
          Inbox <Count hiddenLabel="new">3</Count>
        </SidebarLink>
        <SidebarLink href="#sidebar">Tasks</SidebarLink>
        <SidebarLink href="#sidebar" aria-current="page">
          Runs
        </SidebarLink>
        <SidebarLink href="#sidebar">Agents</SidebarLink>
        <SidebarLink href="#sidebar">Log</SidebarLink>
        <SidebarLink>Archive</SidebarLink>
        <SidebarLink href="#sidebar">Settings</SidebarLink>
      </SidebarNav>
      <SidebarUser avatar="ZŻ">Zofia Żak</SidebarUser>
    </Sidebar>
  ),
});

/**
 * A single-page app whose sections are views, not addresses: the items are buttons, and the app
 * state moves `aria-current`. The script's box follows.
 * @summary View switches (buttons) driven by app state; `aria-current` follows the state.
 */
export const ViewSwitch = meta.story({
  tags: ['canonical'],
  args: { label: 'Workspace' },
  render: function Render(args) {
    const [view, setView] = useState('runs');
    const item = (id: string, name: string) => (
      <SidebarLink aria-current={view === id ? 'true' : undefined} onClick={() => setView(id)}>
        {name}
      </SidebarLink>
    );
    return (
      <Sidebar {...args}>
        <SidebarNav label="Workspace sections">
          {item('tasks', 'Tasks')}
          {item('runs', 'Runs')}
          {item('archive', 'Archive')}
        </SidebarNav>
      </Sidebar>
    );
  },
});

/** The shared box lies over `link` (within a pixel), once its slide has ended. */
async function expectBoxOver(nav: HTMLElement, link: HTMLElement) {
  await waitFor(() => {
    const box = nav.querySelector<HTMLElement>(':scope > .mg-indicator');
    expect(box).not.toBeNull();
    expect(box!.style.opacity).toBe('1');
    const a = box!.getBoundingClientRect();
    const b = link.getBoundingClientRect();
    expect(Math.abs(a.top - b.top)).toBeLessThan(1.5);
    expect(Math.abs(a.height - b.height)).toBeLessThan(1.5);
  });
}

/**
 * The script's box follows keyboard focus through the links and returns to the current item when
 * focus leaves the list.
 * @summary Keyboard contract: the box follows focus and returns to the current item.
 */
export const KeyboardFocus = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { label: 'Workspace' },
  render: Default.input.render,
  play: async ({ canvas, userEvent, step }) => {
    const nav = canvas.getByRole('navigation', { name: 'Workspace sections' });
    const runs = canvas.getByRole('link', { name: 'Runs' });

    await step('the box starts over the current item', async () => {
      await expectBoxOver(nav, runs);
    });

    await step('Tab into the links moves the box with the focus', async () => {
      canvas.getByRole('button', { name: /Pracownia/ }).focus();
      await userEvent.tab();
      const inbox = canvas.getByRole('link', { name: /Inbox/ });
      await expect(inbox).toHaveFocus();
      await expectBoxOver(nav, inbox);
      await userEvent.tab();
      await expectBoxOver(nav, canvas.getByRole('link', { name: 'Tasks' }));
    });

    await step('focus leaving the list returns the box to the current item', async () => {
      runs.focus();
      canvas.getByRole('button', { name: /Pracownia/ }).focus();
      await expectBoxOver(nav, runs);
    });
  },
});

// Test harness only: app state owns the current view and can change it from outside the sidebar.
function ViewHarness() {
  const [view, setView] = useState('runs');
  const [renders, setRenders] = useState(0);
  const item = (id: string, name: string) => (
    <SidebarLink aria-current={view === id ? 'true' : undefined} onClick={() => setView(id)}>
      {name}
    </SidebarLink>
  );
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <Sidebar label="Workspace">
        <SidebarNav label="Workspace sections">
          {item('tasks', 'Tasks')}
          {item('runs', 'Runs')}
          {item('archive', 'Archive')}
        </SidebarNav>
      </Sidebar>
      <div>
        <p>
          View {view}, render {renders}
        </p>
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setView('tasks')}>
          Go to tasks
        </button>{' '}
        <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
          Re-render
        </button>
      </div>
    </div>
  );
}

/**
 * Proves the React/script contract under StrictMode: React owns `aria-current`, the script's box
 * follows it after a click, after a change from outside the sidebar and across re-renders, and
 * there is only ever one box.
 * @summary Contract test: the box follows React-owned `aria-current`; re-renders keep one box.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  decorators: [(Story) => <div style={{ width: 520 }}><Story /></div>],
  render: () => <ViewHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const nav = canvas.getByRole('navigation', { name: 'Workspace sections' });
    const boxes = () => canvasElement.querySelectorAll('.mg-indicator');

    await step('StrictMode mounts leave one box, over the current item', async () => {
      await expect(boxes()).toHaveLength(1);
      await expectBoxOver(nav, canvas.getByRole('button', { name: 'Runs' }));
    });
    const box = boxes()[0];

    await step('a click moves aria-current and the box', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Archive' }));
      await expect(canvas.getByRole('button', { name: 'Archive' })).toHaveAttribute('aria-current', 'true');
      await expect(canvas.getByRole('button', { name: 'Runs' })).not.toHaveAttribute('aria-current');
      await expectBoxOver(nav, canvas.getByRole('button', { name: 'Archive' }));
    });

    await step('a change from outside moves the box to the new current item', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Go to tasks' }));
      await expect(canvas.getByRole('button', { name: 'Tasks' })).toHaveAttribute('aria-current', 'true');
      await expectBoxOver(nav, canvas.getByRole('button', { name: 'Tasks' }));
    });

    await step('re-renders keep the current item and the same box', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 2/)).toBeInTheDocument();
      await expect(boxes()).toHaveLength(1);
      await expect(boxes()[0]).toBe(box);
      await expectBoxOver(nav, canvas.getByRole('button', { name: 'Tasks' }));
    });
  },
});
