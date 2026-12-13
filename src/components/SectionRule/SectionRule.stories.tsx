import preview from '../../../.storybook/preview';
import { SectionRule } from './SectionRule.js';

const meta = preview.meta({
  component: SectionRule,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'rule' } },
  // a rule opens a section: inside one, its <header> is not the page's banner landmark
  decorators: [(Story) => <section><Story /></section>],
});

/**
 * The opening of a page section, with a short reference at the end of the line: an ID and a
 * period, a count. The meta is decorative; what a reader needs is in the section.
 * @summary Section heading with a short Mono meta at the end of the line.
 */
export const WithMeta = meta.story({
  tags: ['canonical'],
  args: { children: 'Three moments of work', meta: 'GŻ-412 · 6.12.2026 → 6.2027' },
});

/**
 * A section heading with nothing to add: the line runs to the end.
 * @summary Label only; the line runs to the end.
 */
export const LabelOnly = meta.story({
  tags: ['canonical'],
  args: { children: 'Changelog' },
});

/**
 * The small heading of a group inside a panel: micro size, mute, a quiet line after it, no
 * notches.
 * @summary Small group heading inside a panel (`sub`).
 */
export const Sub = meta.story({
  tags: ['canonical'],
  args: { children: 'Parameters', sub: true, level: 4 },
  decorators: [(Story) => <div style={{ maxWidth: 340 }}><Story /></div>],
});

/**
 * A section number as the meta: on a narrow screen it stays, without its notches.
 * @summary Section number as the meta.
 */
export const Numbered = meta.story({
  tags: ['canonical', '!manifest'],
  args: { children: 'Projects', meta: '02' },
});
