import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button.js';
import { KeyValueItem, KeyValueList } from '../KeyValueList/KeyValueList.js';
import { Prose } from '../Prose/Prose.js';
import { Status } from '../Status/Status.js';
import { Tag } from '../Tag/Tag.js';
import { Card, CardActions, CardBody, CardHead, CardMeta, CardTitle } from './Card.js';

const meta = preview.meta({
  component: Card,
  subcomponents: { CardHead, CardTitle, CardMeta, CardBody, CardActions },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'card' } },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
});

/**
 * An agent's answer as one item: title and who answered when, the answer as dense prose, and two
 * small ghost actions on the rule at the foot.
 * @summary An answer: title, meta, prose body, small ghost actions on a rule.
 */
export const Answer = meta.story({
  tags: ['canonical'],
  args: {},
  render: (args) => (
    <Card {...args}>
      <CardHead>
        <CardTitle as="h4">Answer · migration plan</CardTitle>
        <CardMeta>sójka-2 · 14:03</CardMeta>
      </CardHead>
      <CardBody>
        <Prose dense>
          <p>
            Copy <code>faktury</code> in batches of 50 000, then swap the view. About 15 minutes, no downtime.
          </p>
        </Prose>
      </CardBody>
      <CardActions>
        <Button variant="ghost" size="sm">
          Copy
        </Button>
        <Button variant="ghost" size="sm">
          Retry
        </Button>
      </CardActions>
    </Card>
  ),
});

/**
 * A record lifted onto the raised plane (`raised`), with its state as a status label in the head
 * and its fields as a key–value list.
 * @summary A record on the raised plane: status in the head, fields as a key–value list.
 */
export const Record = meta.story({
  tags: ['canonical'],
  args: { raised: true },
  render: (args) => (
    <Card {...args}>
      <CardHead>
        <CardTitle as="h4">GŻ-412</CardTitle>
        <Status tone="run">Running</Status>
      </CardHead>
      <CardBody>
        <KeyValueList>
          <KeyValueItem label="Executor">agent · sójka-2</KeyValueItem>
          <KeyValueItem label="Requested by">Łukasz Dąb</KeyValueItem>
          <KeyValueItem label="Progress" mono>
            47/59
          </KeyValueItem>
        </KeyValueList>
      </CardBody>
    </Card>
  ),
});

/**
 * A person in the title as an inline tag, and an ID and time in Mono (`mono` on the meta).
 * @summary A person as an inline tag in the title; ID and time in Mono.
 */
export const Review = meta.story({
  tags: ['canonical'],
  args: {},
  render: (args) => (
    <Card {...args}>
      <CardHead>
        <CardTitle as="h4">
          Review by{' '}
          <Tag inline color="cyan">
            Zofia Żak
          </Tag>
        </CardTitle>
        <CardMeta mono>GŻ-411 · 13:58</CardMeta>
      </CardHead>
      <CardBody>Two tables still use the old collation; the rest can ship.</CardBody>
    </Card>
  ),
});
