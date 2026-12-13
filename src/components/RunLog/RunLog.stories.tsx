import preview from '../../../.storybook/preview';
import { CharacterBar } from '../CharacterBar/CharacterBar.js';
import { Spinner } from '../Spinner/Spinner.js';
import { RunLog, RunLogEntry, RunLogMark } from './RunLog.js';

const meta = preview.meta({
  component: RunLog,
  subcomponents: { RunLogEntry, RunLogMark },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'log' } },
});

/**
 * What a run did, step by step: time, kind and message on every line, lined up in Mono. A `✓`
 * after a finished step and a warning kind for a step a person should look at.
 * @summary The steps of a run with times; a ✓ mark and a warning kind.
 */
export const Default = meta.story({
  tags: ['canonical'],
  render: (args) => (
    <RunLog {...args}>
      <RunLogEntry time="14:02:11" kind="start">sójka-2 took the task</RunLogEntry>
      <RunLogEntry time="14:02:40" kind="backup">
        dump of “faktury” (2.1 GB) <RunLogMark tone="ok">✓</RunLogMark>
      </RunLogEntry>
      <RunLogEntry time="14:06:03" kind="migrate">38/59 tables</RunLogEntry>
      <RunLogEntry time="14:09:55" kind="note" tone="warn">index “żądania_idx” rebuilt by hand</RunLogEntry>
      <RunLogEntry time="14:14:58" kind="migrate">47/59 tables …</RunLogEntry>
    </RunLog>
  ),
});

/**
 * The four tones on kinds: `ok` for a step that passed, `warn` for one a person should look at,
 * `error` for a failure, `info` for a note from the system.
 * @summary Kinds coloured by outcome: ok, warn, error, info.
 */
export const Tones = meta.story({
  render: (args) => (
    <RunLog {...args}>
      <RunLogEntry time="03:12:01" kind="export" tone="info">night invoice export started</RunLogEntry>
      <RunLogEntry time="03:12:09" kind="check" tone="ok">1 204 invoices read</RunLogEntry>
      <RunLogEntry time="03:12:40" kind="retry" tone="warn">connection dropped, retrying</RunLogEntry>
      <RunLogEntry time="03:13:10" kind="error" tone="error">
        connection refused <RunLogMark tone="error">×</RunLogMark>
      </RunLogEntry>
    </RunLog>
  ),
});

/**
 * An entry added while the log is on screen rises in. Only entries that arrive later get it, not
 * the ones the log opens with.
 * @summary An entry that arrives while the log is shown rises in.
 */
export const NewEntry = meta.story({
  tags: ['!manifest'],
  render: (args) => (
    <RunLog {...args}>
      <RunLogEntry time="14:14:58" kind="migrate">47/59 tables …</RunLogEntry>
      <RunLogEntry time="14:16:20" kind="migrate" isNew>52/59 tables …</RunLogEntry>
    </RunLog>
  ),
});

/**
 * The documented run still in progress: it ends with a live line, a `Spinner` in the time column,
 * no kind, and a `CharacterBar` with the count.
 * @summary Run in progress: ends with a live line (spinner, bar, count).
 */
export const LiveRun = meta.story({
  tags: ['canonical', '!manifest'],
  render: (args) => (
    <RunLog {...args}>
      <RunLogEntry time="14:02:11" kind="start">sójka-2 took the task</RunLogEntry>
      <RunLogEntry time="14:02:40" kind="backup">
        dump of “faktury” (2.1 GB) <RunLogMark tone="ok">✓</RunLogMark>
      </RunLogEntry>
      <RunLogEntry time="14:14:58" kind="migrate">47/59 tables …</RunLogEntry>
      <RunLogEntry time={<Spinner />}>
        <CharacterBar value={79.66} cells={16} /> 47/59
      </RunLogEntry>
    </RunLog>
  ),
});
