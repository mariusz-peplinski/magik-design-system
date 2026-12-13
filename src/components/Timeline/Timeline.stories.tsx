import preview from '../../../.storybook/preview';
import { Timeline, TimelineItem } from './Timeline.js';

const meta = preview.meta({
  component: Timeline,
  subcomponents: { TimelineItem },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'timeline' } },
});

/**
 * How a process works, in three steps on one rule: when, a one-word title, a sentence. On a narrow
 * screen the steps stack.
 * @summary Three steps of a process, each with when, a short title and a sentence.
 */
export const Steps = meta.story({
  tags: ['canonical'],
  args: {},
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem when="6 Dec · 13:58" title="Assign." titleAs="h4">
        Describe the task once. It gets a number, an owner and a place in the queue.
      </TimelineItem>
      <TimelineItem when="14:02 – 14:14" title="Follow." titleAs="h4">
        Every run is an entry: who started it, what changed, how long it took.
      </TimelineItem>
      <TimelineItem when="June 2027" title="Come back." titleAs="h4">
        The log is text. Search it, quote it, and see why the night export was switched off.
      </TimelineItem>
    </Timeline>
  ),
});

/**
 * Dated moments without text, for a short history: only when and what.
 * @summary Short history: when and a title, no text.
 */
export const Milestones = meta.story({
  args: {},
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem when="March 2026" title="First run logged" />
      <TimelineItem when="July 2026" title="Agents join the queue" />
      <TimelineItem when="December 2026" title="0.4: Source Code Pro" />
    </Timeline>
  ),
});
