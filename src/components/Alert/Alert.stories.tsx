import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button.js';
import { Alert, AlertList } from './Alert.js';

const meta = preview.meta({
  component: Alert,
  subcomponents: { AlertList },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'alerts' } },
  decorators: [(Story) => <AlertList><Story /></AlertList>],
});

/**
 * Information the person may want, such as a new version: a `status`, read out politely.
 * @summary Information (`role="status"`): glyph `i`, key word, message.
 */
export const Info = meta.story({
  tags: ['canonical'],
  args: { tone: 'info', children: 'Version 0.9 is out: search now understands diacritics.' },
});

/**
 * An error that needs attention now: `role="alert"`, which screen readers announce at once. Say
 * what failed and what is still fine.
 * @summary Urgent error (`role="alert"`, the default for `tone="error"`): say what failed and what is fine.
 */
export const ErrorState = meta.story({
  name: 'Error',
  tags: ['canonical'],
  args: { tone: 'error', children: 'Night invoice export failed at 03:12. The previous file is intact.' },
});

/**
 * A warning the person can act on in place: small buttons at the end of the row, below the
 * message on narrow screens.
 * @summary Alert with small action buttons (Retry, Dismiss) at the end of the row.
 */
export const WithActions = meta.story({
  tags: ['canonical'],
  args: {
    tone: 'warn',
    children: 'The model list could not be refreshed.',
    actions: (
      <>
        <Button size="sm">Retry</Button>
        <Button variant="ghost" size="sm">
          Dismiss
        </Button>
      </>
    ),
  },
});

/**
 * Work that finished, reported in place.
 * @summary Done (`tone="ok"`): ✓ and the key word "Done".
 */
export const Done = meta.story({
  tags: ['canonical', '!manifest'],
  args: { tone: 'ok', children: 'Dependencies updated (week 49), 14 packages.' },
});

/**
 * Something close to a limit, not yet failing.
 * @summary Warning (`tone="warn"`): ! and the key word "Warning".
 */
export const Warning = meta.story({
  tags: ['canonical', '!manifest'],
  args: { tone: 'warn', children: '/api/szukaj is at 82% of its rate limit.' },
});

/**
 * The key word in the product's language.
 * @summary Own key word (`label`), for a product in another language.
 */
export const OwnLabel = meta.story({
  tags: ['!manifest'],
  args: { tone: 'ok', label: 'Gotowe', children: 'Zależności zaktualizowane, 14 pakietów.' },
});
