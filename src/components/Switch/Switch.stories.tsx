import { useEffect, useRef, useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Switch, SwitchButton } from './Switch.js';

const meta = preview.meta({
  component: Switch,
  subcomponents: { SwitchButton },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'switch' } },
});

/**
 * A setting that takes effect at once. The checkbox form works with CSS alone; the state word
 * after the label says on or off.
 * @summary Switch (native checkbox, role="switch") with its label and on/off word.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { defaultChecked: true, children: 'E-mail on failure' },
});

/**
 * The button form, toggled by js/magik.js, which fires `magik:toggle`. Its state belongs to the
 * script: start it with `defaultChecked` and follow it with `onCheckedChange`.
 * @summary Button form (SwitchButton): toggled by the script, fires magik:toggle.
 */
export const ButtonForm = meta.story({
  tags: ['canonical'],
  render: () => <SwitchButton>Night export</SwitchButton>,
});

/**
 * A setting that cannot be changed right now: the track turns dashed and the label grey.
 * @summary Disabled switch: dashed track, grey label.
 */
export const Disabled = meta.story({
  tags: ['canonical'],
  args: { disabled: true, children: 'Disabled' },
});

/**
 * Other state words, for a language or a setting where on and off do not fit.
 * @summary Own state words (`on`, `off` props).
 */
export const StateWords = meta.story({
  tags: ['!manifest'],
  args: { on: 'live', off: 'paused', defaultChecked: true, children: 'Sync' },
});

const stateWord = (label: HTMLElement) =>
  getComputedStyle(label.querySelector('.mg-switch__state')!, '::before').content.replaceAll('"', '');

// Test harness only: a parent that owns the checkbox switch.
function ControlledHarness({ onChange }: { onChange: (checked: boolean) => void }) {
  const [on, setOn] = useState(false);
  return (
    <>
      <Switch
        checked={on}
        onChange={(e) => {
          setOn(e.target.checked);
          onChange(e.target.checked);
        }}
      >
        E-mail on failure
      </Switch>
      <p>Saved: {on ? 'yes' : 'no'}</p>
    </>
  );
}

const switched = fn();

/**
 * The checkbox form is a real control: Tab reaches it, Space toggles it, the state word follows,
 * and controlled use (`checked` + `onChange`) works.
 * @summary Keyboard contract: Space toggles the checkbox switch; the state word follows.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    switched.mockClear();
    return <ControlledHarness onChange={switched} />;
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const sw = canvas.getByRole('switch', { name: 'E-mail on failure' });
    const label = canvasElement.querySelector<HTMLElement>('.mg-switch')!;
    await expect(stateWord(label)).toBe('off');
    await userEvent.tab();
    await expect(sw).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(sw).toBeChecked();
    await expect(canvas.getByText('Saved: yes')).toBeInTheDocument();
    await expect(stateWord(label)).toBe('on');
    await expect(switched).toHaveBeenLastCalledWith(true);
  },
});

// Test harness only: the parent re-renders on every change the script reports, and can change
// the defaultChecked prop, which the button must ignore after the first render.
const toggles: boolean[] = [];
function ButtonHarness() {
  const [on, setOn] = useState(false);
  const [renders, setRenders] = useState(0);
  const labelRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const listener = (e: Event) => toggles.push((e as CustomEvent<{ checked: boolean }>).detail.checked);
    const root = labelRef.current?.parentElement;
    root?.addEventListener('magik:toggle', listener);
    return () => root?.removeEventListener('magik:toggle', listener);
  }, []);
  return (
    <div>
      <span ref={labelRef} />
      <SwitchButton defaultChecked={renders % 2 === 1} onCheckedChange={setOn}>
        Night export
      </SwitchButton>
      <p>
        Script says {on ? 'on' : 'off'}, render {renders}
      </p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>
    </div>
  );
}

/**
 * Proves the React/script contract of the button form under StrictMode: the script toggles
 * `aria-checked` on click and Enter and fires `magik:toggle`; `onCheckedChange` reports it; a
 * parent that re-renders (even with a new `defaultChecked`) does not reset it.
 * @summary Contract test: the script owns aria-checked; onCheckedChange follows; re-renders keep it.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    toggles.length = 0;
    return <ButtonHarness />;
  },
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const sw = canvas.getByRole('switch', { name: 'Night export' });
    const label = canvasElement.querySelector<HTMLElement>('.mg-switch')!;

    await step('starts off, named by its label', async () => {
      await expect(sw).toHaveAttribute('aria-checked', 'false');
      await expect(stateWord(label)).toBe('off');
    });

    await step('a click: the script turns it on, fires magik:toggle, onCheckedChange reports it', async () => {
      await userEvent.click(sw);
      await expect(sw).toHaveAttribute('aria-checked', 'true');
      await expect(toggles).toEqual([true]);
      await expect(canvas.getByText(/Script says on/)).toBeInTheDocument();
      await expect(stateWord(label)).toBe('on');
    });

    await step('parent re-renders (defaultChecked changes too) keep the state the script set', async () => {
      for (let i = 0; i < 2; i++) await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 2/)).toBeInTheDocument();
      await expect(sw).toHaveAttribute('aria-checked', 'true');
    });

    await step('clicking the label text toggles it; Enter on the focused switch toggles it back', async () => {
      await userEvent.click(canvas.getByText('Night export'));
      await expect(sw).toHaveAttribute('aria-checked', 'false');
      sw.focus();
      await userEvent.keyboard('{Enter}');
      await expect(sw).toHaveAttribute('aria-checked', 'true');
      await expect(toggles).toEqual([true, false, true]);
      await expect(canvas.getByText(/Script says on/)).toBeInTheDocument();
    });
  },
});
