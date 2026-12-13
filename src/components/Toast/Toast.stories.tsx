import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { ToastRegion, toast } from './Toast.js';

/** Removes every toast js/magik.js left on the page, so stories do not see each other's. */
function clearToasts() {
  for (const t of document.querySelectorAll('.mg-toast')) t.remove();
}

const meta = preview.meta({
  component: ToastRegion,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'toast',
      demoOnly: {
        'attr:data-mg-toast': 'the declarative trigger of the static demo; in React the button calls toast() in onClick',
        'attr:data-mg-toast-tone': 'the declarative trigger of the static demo; in React the tone is toast()’s second argument',
      },
    },
  },
  beforeEach: () => {
    clearToasts();
    return clearToasts;
  },
});

/**
 * A short confirmation after an action, which leaves by itself: call `toast()` in the handler,
 * with a tone for a result (`ok`, `warn`, `error`) or none for plain news. Import it with the
 * components: `import { toast } from 'magik-design-system/react';`.
 * @summary Show a toast from a click handler with `toast(message, tone)`.
 */
export const ShowToast = meta.story({
  tags: ['canonical'],
  render: () => (
    <>
      <Button size="sm" onClick={() => toast('Paused run GŻ-412.')}>
        Plain toast
      </Button>{' '}
      <Button size="sm" onClick={() => toast('Link to GŻ-412 copied.', 'ok')}>
        OK
      </Button>{' '}
      <Button size="sm" onClick={() => toast('Rate limit at 82%.', 'warn')}>
        Warning
      </Button>{' '}
      <Button size="sm" onClick={() => toast('Could not copy the link.', 'error')}>
        Error
      </Button>
    </>
  ),
});

/**
 * The region mounted once at the root of the app, so it is in the page before the first toast
 * and screen readers announce that one too.
 * @summary Mount `ToastRegion` once at the app root; `toast()` fills it.
 */
export const AtTheRoot = meta.story({
  render: () => (
    <>
      <ToastRegion />
      <Button size="sm" onClick={() => toast('Exported the log as a numbered text file.')}>
        Export log
      </Button>
    </>
  ),
});

/**
 * A toast that stays until the work it reports is over: `timeout: 0`, then `dismiss()` on the
 * handle.
 * @summary A toast that stays (`timeout: 0`) until you call `dismiss()`.
 */
export const UntilDismissed = meta.story({
  render: function Render() {
    const [handle, setHandle] = useState<ReturnType<typeof toast>>(null);
    return (
      <>
        <Button size="sm" disabled={handle !== null} onClick={() => setHandle(toast('Exporting the log…', { timeout: 0 }))}>
          Export log
        </Button>{' '}
        <Button
          size="sm"
          disabled={handle === null}
          onClick={() => {
            handle?.dismiss();
            setHandle(null);
          }}
        >
          Finish
        </Button>
      </>
    );
  },
});

// Test harness only: the region re-renders with its parent while the script's toasts are in it.
function RegionHarness() {
  const [renders, setRenders] = useState(0);
  return (
    <>
      <ToastRegion data-testid="region" />
      <p>render {renders}</p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>
    </>
  );
}

/**
 * Proves the React/script contract: `toast()` lands in the React-rendered region (the live region
 * is in the page first), the script's toasts survive the region's re-renders, the oldest leaves
 * past `max`, and `dismiss()` removes one.
 * @summary Contract test: toasts fill the React region, survive re-renders, cap at `max`, dismiss.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RegionHarness />,
  play: async ({ canvas, userEvent, step }) => {
    const region = canvas.getByTestId('region');

    await step('the region is a polite live region before the first toast', async () => {
      await expect(region).toHaveAttribute('role', 'status');
      await expect(region).toHaveAttribute('aria-live', 'polite');
      await expect(region).toBeEmptyDOMElement();
      await expect(document.querySelectorAll('.mg-toasts')).toHaveLength(1);
    });

    await step('toast() fills the React region, with the tone glyph', async () => {
      const handle = toast('Link to GŻ-412 copied.', { tone: 'ok', timeout: 0 });
      await expect(handle).not.toBeNull();
      await expect(handle!.el.parentElement).toBe(region);
      await expect(handle!.el).toHaveClass('mg-toast', 'mg-toast--ok');
      await expect(handle!.el.querySelector('.mg-toast__glyph')).toHaveTextContent('✓');
      await expect(handle!.el).toHaveTextContent('Link to GŻ-412 copied.');
    });

    await step('re-renders of the region keep the script’s toasts', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText('render 2')).toBeInTheDocument();
      await expect(region.querySelectorAll('.mg-toast')).toHaveLength(1);
    });

    await step('past max the oldest leaves; dismiss() removes one', async () => {
      toast('Two.', { timeout: 0 });
      toast('Three.', { timeout: 0 });
      const last = toast('Four.', { timeout: 0, max: 3 });
      await expect(region.querySelectorAll('.mg-toast')).toHaveLength(3);
      await expect(region).not.toHaveTextContent('Link to GŻ-412 copied.');
      last!.dismiss();
      await waitFor(() => expect(region.querySelectorAll('.mg-toast')).toHaveLength(2));
    });
  },
});
