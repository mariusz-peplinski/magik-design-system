import preview from '../../../.storybook/preview';
import { Prose, ProseFine, ProseMeta, ProseTitle } from './Prose.js';

const meta = preview.meta({
  component: Prose,
  subcomponents: { ProseTitle, ProseMeta, ProseFine },
  tags: ['autodocs'],
  parameters: {
    magik: {
      // parity: Prose covers two demo blocks, Prose and Dense prose
      demo: ['prose', 'dense'],
    },
  },
});

/**
 * An article: meta line, title, paragraphs, a list with a nested level, a quote and the small
 * print. The plain elements are styled by Prose; only the title, meta and small print are parts.
 * @summary Article or release notes: title, meta, headings, lists, quote, small print.
 */
export const Article = meta.story({
  tags: ['canonical'],
  args: { as: 'article' },
  render: (args) => (
    <Prose {...args}>
      <ProseMeta>6 December 2026 · release 0.9 “Źdźbło” · 4 min read</ProseMeta>
      <ProseTitle>Search finally understands diacritics</ProseTitle>
      <p>
        Until now the query “zolc” did not find “żółć”, and “Lodz” missed “Łódź”. From 0.9 the search compares text after
        folding characters to their base form, so both spellings find both.
      </p>
      <p>
        The API filters changed too: <code>?q=</code> accepts either spelling. The details, with the list of exceptions, are
        in the <a href="#prose">search documentation</a>.
      </p>
      <h3>What else changed</h3>
      <ul>
        <li>Runs longer than 10 minutes get a progress marker.</li>
        <li>
          An agent can mark an entry as “needs a human”.
          <ul>
            <li>The entry moves to the Inbox with the agent’s question.</li>
          </ul>
        </li>
        <li>Exporting the log to a text file keeps the line numbers.</li>
      </ul>
      <blockquote>
        <p>“Zażółć gęślą jaźń” now passes the whole pipeline without a single question mark.</p>
        <footer>— from the release notes</footer>
      </blockquote>
      <ProseFine>Pchnąć w tę łódź jeża lub ośm skrzyń fig. 0123456789 → ← ↑ ↓ — „ ” ‚ ’ … × § &amp;</ProseFine>
    </Prose>
  ),
});

/**
 * A chat answer or tool output: dense prose, 14/22, headings in small steps, compact code and
 * tables, grey carets. It fills its container, so the container sets the width.
 * @summary Chat answer or tool output in dense prose; the container sets the width.
 */
export const Dense = meta.story({
  tags: ['canonical'],
  args: { dense: true, style: { maxWidth: 640 } },
  render: (args) => (
    <Prose {...args}>
      <h1>
        Migration plan for <code>faktury</code>
      </h1>
      <p>
        The table has 2.1 M rows. Copy it in batches so no lock lasts longer than a second, then switch reads with{' '}
        <code>CREATE OR REPLACE VIEW</code>. The night export reads through the view, so it keeps working.
      </p>
      <h2>Steps</h2>
      <ol>
        <li>
          Create <code>faktury_v2</code> with the new <code>waluta</code> column.
        </li>
        <li>
          Copy in batches of 50 000:
          <ul>
            <li>
              ordered by <code>id</code>, so a restart resumes where it stopped;
            </li>
            <li>
              with <code>statement_timeout</code> at 1 s.
            </li>
          </ul>
        </li>
        <li>Swap the view and keep the old table for a week.</li>
      </ol>
      <h3>Batch query</h3>
      <pre>
        <code>{"INSERT INTO faktury_v2 (id, kwota, waluta)\nSELECT id, kwota, 'PLN' FROM faktury\nWHERE id > $1 ORDER BY id LIMIT 50000;"}</code>
      </pre>
      <h4>Expected timing</h4>
      <table>
        <thead>
          <tr><th>Step</th><th>Rows</th><th>Time</th></tr>
        </thead>
        <tbody>
          <tr><td>Copy</td><td>2 140 000</td><td>~11 min</td></tr>
          <tr><td>Index</td><td>2 140 000</td><td>~3 min</td></tr>
          <tr><td>Swap</td><td>–</td><td>&lt; 1 s</td></tr>
        </tbody>
      </table>
      <blockquote>
        <p>Run it outside 02:00–04:00: the export job locks the same table.</p>
      </blockquote>
      <hr />
      <ul>
        <li>
          Backup: <code>faktury-2026-12-08.dump</code>, 2.1 GB ✓
        </li>
        <li>
          Rollback: drop <code>faktury_v2</code>; nothing else changes.
        </li>
      </ul>
    </Prose>
  ),
});

/**
 * The output of a Markdown renderer as an HTML string, set with `html`. Sanitize it first when a
 * person or a model wrote the Markdown.
 * @summary Rendered Markdown passed as an HTML string (`html`).
 */
export const RenderedMarkdown = meta.story({
  args: {
    dense: true,
    html: '<p>Three steps. The export reads through the view, so it keeps working.</p><ol><li>Create <code>faktury_v2</code> on Postgres 17.</li><li>Copy in batches of 50 000 rows.</li><li>Swap the view <code>faktury</code> to the new table.</li></ol>',
  },
});

/**
 * A document page in reading mode: running text 16/27 and the wider measure. Leave `reading` off
 * when the page root already has `mg-reading`.
 * @summary Article in reading mode (16/27, 760px measure) for sites and documents.
 */
export const Reading = meta.story({
  tags: ['!manifest'],
  args: { as: 'article', reading: true },
  render: Article.input.render,
});
