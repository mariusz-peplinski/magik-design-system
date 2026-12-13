import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Chip } from './Chip.js';
import { Select } from '../Select/Select.js';
import { Stepper } from '../Stepper/Stepper.js';
import { Button } from '../Button/Button.js';

const meta = preview.meta({
  component: Chip,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'chip' } },
  decorators: [(Story) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}><Story /></div>],
});

/**
 * Items attached to a task or a message (files, tables), each with a count or a size and a
 * remove `×`. Remove the item from your list in `onRemove`.
 * @summary Attached items with meta and a remove ×.
 */
export const Removable = meta.story({
  tags: ['canonical'],
  render: () => (
    <>
      <Chip color="cyan" label="database" meta="12" onRemove={() => {}} />
      <Chip color="violet" label="schema.sql" meta="4.2 kB" onRemove={() => {}} />
    </>
  ),
});

/**
 * A row of filters that toggle on and off: each chip is a button with `aria-pressed`. Flip
 * `pressed` in `onClick`.
 * @summary Toggle chips (`pressed`) for a row of filters.
 */
export const Toggle = meta.story({
  tags: ['canonical'],
  render: () => (
    <>
      <Chip color="yellow" label="Needs review" meta="2" pressed onClick={() => {}} />
      <Chip color="blue" label="api" meta="5" pressed={false} onClick={() => {}} />
      <Chip color="red" label="blocked" pressed={false} onClick={() => {}} />
    </>
  ),
});

/**
 * Settings tuned in place: an extra-small select, stepper or button after the label. Each
 * control is named by its own `aria-label`, since the chip's label is not a `<label>`.
 * @summary Chips with inline xs controls: a select, a stepper, a button.
 */
export const WithControls = meta.story({
  tags: ['canonical'],
  render: () => (
    <>
      <Chip color="orange" label="Model">
        <Select size="xs" aria-label="Model">
          <option>large</option>
          <option>small</option>
        </Select>
      </Chip>
      <Chip color="green" label="Retries">
        <Stepper size="xs" label="Retries" decrementLabel="Fewer retries" incrementLabel="More retries" defaultValue={3} min={0} max={9} />
      </Chip>
      <Chip label="Context">
        <Button variant="ghost" size="xs">
          Edit
        </Button>
      </Chip>
    </>
  ),
});

/**
 * Chips that cannot be changed right now: grey, never dashed. A disabled toggle is a disabled
 * button; a chip with controls takes `aria-disabled`, and a remove button inside keeps working.
 * @summary Disabled chips: grey, a remove button inside still works.
 */
export const Disabled = meta.story({
  tags: ['canonical', '!manifest'],
  render: () => (
    <>
      <Chip color="green" label="Disabled" meta="0" pressed={false} disabled />
      <Chip color="violet" label="archive.sql (locked)" disabled onRemove={() => {}} />
    </>
  ),
});

/**
 * Every palette colour of the tag square, and the neutral grey without `color`.
 * @summary The seven palette colours and the neutral tag.
 */
export const Colours = meta.story({
  tags: ['!manifest'],
  render: () => (
    <>
      {(['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet'] as const).map((c) => (
        <Chip key={c} color={c} label={c} />
      ))}
      <Chip label="neutral" />
    </>
  ),
});

/**
 * 28px, as in a composer's row of attachments and settings.
 * @summary Small (28px) chips, as in the composer.
 */
export const Small = meta.story({
  tags: ['!manifest'],
  render: () => (
    <>
      <Chip size="sm" color="green" label="Agents">
        <Stepper
          size="xs"
          label="Agents"
          inputLabel="Agents (times)"
          decrementLabel="Fewer agents"
          incrementLabel="More agents"
          prefix="×"
          defaultValue={2}
          min={1}
          max={8}
        />
      </Chip>
      <Chip size="sm" color="cyan" label="notes.md" onRemove={() => {}} />
    </>
  ),
});

// Test harness only: a filter row whose parent owns the pressed state, and a removable list.
const removed = fn();
function Harness({ onRemove }: { onRemove: (name: string) => void }) {
  const [review, setReview] = useState(false);
  const [files, setFiles] = useState(['database', 'schema.sql']);
  return (
    <>
      <Chip color="yellow" label="Needs review" pressed={review} onClick={() => setReview((v) => !v)} />
      {files.map((f) => (
        <Chip
          key={f}
          color="cyan"
          label={f}
          onRemove={() => {
            setFiles((list) => list.filter((x) => x !== f));
            onRemove(f);
          }}
        />
      ))}
    </>
  );
}

/**
 * The toggle is a button (Space or Enter flips it) and the remove `×` is a button named after
 * the chip.
 * @summary Keyboard contract: Space toggles a filter chip, Enter on × removes a chip.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    removed.mockClear();
    return <Harness onRemove={removed} />;
  },
  play: async ({ canvas, userEvent, step }) => {
    const review = canvas.getByRole('button', { name: 'Needs review' });
    await step('Tab to the filter chip, Space turns it on', async () => {
      await userEvent.tab();
      await expect(review).toHaveFocus();
      await expect(review).toHaveAttribute('aria-pressed', 'false');
      await userEvent.keyboard(' ');
      await expect(review).toHaveAttribute('aria-pressed', 'true');
    });
    await step('Tab to the first remove button, Enter removes that chip', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Remove database' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(canvas.queryByText('database')).not.toBeInTheDocument();
      await expect(removed).toHaveBeenCalledWith('database');
    });
  },
});
