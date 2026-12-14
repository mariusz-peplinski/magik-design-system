# Magik for AI coding agents

An agent that builds UI with a design system it has never seen does three things wrong: it invents
props, classes and tokens that look plausible; it rebuilds by hand what the system already has; and
when something is missing it improvises instead of saying so. No model has Magik in its training
data, so all three are the default here.

This page describes what the package ships against that, how an agent uses it, and what each part
can and cannot catch.

- [What is in the package](#what-is-in-the-package)
- [Set up a project](#set-up-a-project)
- [How an agent works with it](#how-an-agent-works-with-it)
- [The command line](#the-command-line)
- [The MCP server](#the-mcp-server)
- [Lint](#lint)
- [`magik doctor`](#magik-doctor)
- [`magik audit`](#magik-audit)
- [What each layer catches](#what-each-layer-catches)
- [What is not covered](#what-is-not-covered)
- [Other agents](#other-agents)

## What is in the package

Everything below is generated from four sources: the components and their JSDoc (`src/`), their
stories, the guidelines (`docs/guidelines.md`) and the tokens (`tokens/src/`, DTCG 2025.10). Nothing
is written twice by hand, so the channels cannot drift apart.

| Part | Where | For |
|---|---|---|
| React components | `magik-design-system/react` | 70 typed components that render the canonical markup. A product never writes an `mg-*` class. |
| Usage metadata | JSDoc tags on every component: `@useWhen`, `@avoidWhen`, `@alternative`, `@must`, `@mustNot`, `@should`, `@shouldNot` | When to use a component and when not, in the place the code is. Storybook carries the tags into its manifest. |
| Manifest | `manifest/` (`components.json`, `classes.json`, `tokens.json`, `rules.json`, `glossary.json`, `components/<Name>.md`) | The same facts as data: props, stories with code, the classes each component renders, 58 rules with a level, 57 generic UI names mapped to Magik. |
| Text for a context window | `llms.txt` (11 KB), `llms-full.txt`, `docs/react.md` | The hard rules, the component index and the token families in one small file; everything in one large one. |
| Command line | `npx magik …` | Look things up, check a project, set a project up. 14 commands, each with `--json`. |
| MCP server | `npx magik mcp` (stdio) | The same lookups as tools, plus Storybook's own docs tools served from the static manifest. No dev server. |
| Lint | `magik-design-system/oxlint`, `/eslint`, `/stylelint` | 8 `magik/*` rules for JS/TSX, 4 for CSS, a scanner for disable comments. |
| `magik doctor` | `npx magik doctor` | Every deterministic check in one command, with the package's own rule config. |
| `magik audit` | `npx magik audit <url>` | Opens the running app in four themes and reports what it renders outside Magik. |
| `magik init` | `npx magik init` | Writes the agent instructions and config into a project and keeps them current. |
| Tokens | `tokens/tokens.dtcg.json`, `tokens/tokens.claude.json`, `css/tokens.css` | 155 tokens with a description each, the value per theme, and the same comments in the CSS. |
| Storybook | [the published Storybook](https://mariusz-peplinski.github.io/magik-design-system/storybook/) | Stories, guidelines and tokens for people; in development it also serves an MCP endpoint at `/mcp`. |

## Set up a project

```sh
npm i git+https://github.com/mariusz-peplinski/magik-design-system.git#v0.6.0
npx magik init --all
```

The second line matters as much as the first. With the package installed and nothing in the
project, an agent does what a conflicting request says: in our tests Claude Sonnet used emoji, raw
colours and shadows when asked, in 30 of 30 runs, and in most of them named the conflict with
Magik in its report.
With the block that `init` writes into the project's own `AGENTS.md` it built the same requests
out of Magik's components in 20 of 20. A sentence in the README did nothing. An `AGENTS.md` that
only points at the package's rules worked in 7 of 10 with Sonnet and in 0 of 8 with the smaller
Haiku, which followed the full block in 6 of 8. The rules have to be the project's own, and
written out in it. Hooks without the block are not a substitute: they bound Sonnet (10 of 10) and
not Haiku (1 of 8).

`init` writes three things by default and four more on request. It never overwrites a file it does
not own, and `npx magik init --check` exits 1 when anything it manages is missing or stale (run it
in CI).

| Part | Flag | Writes |
|---|---|---|
| agents | default | A managed block in `AGENTS.md`, between `<!-- BEGIN:magik-design-system -->` and `<!-- END:… -->`: a four-step protocol, the hard rules, an index with a line per component, and a closing section, "Before you report", that sends the agent to build the app and run `magik audit` on it. About 8 KB. Text outside the markers is yours. |
| claude | default | `CLAUDE.md` with `@AGENTS.md`. Claude Code reads `AGENTS.md` on its own only when no `CLAUDE.md` exists. |
| mcp | default | The `magik` server in `.mcp.json`. `--print-mcp` prints the same for Codex, Cursor and VS Code. |
| lint | `--lint` | `oxlint.config.mts` and `stylelint.config.mjs` that extend the package presets, and the scripts to add. |
| hooks | `--hooks` | Claude Code hooks: check each edited file against the design-system rules, check everything before the agent stops. Deny rules on the guard files. They come with the block, not instead of it. |
| skills | `--skills` | The `magik-ui` skill and a read-only `magik-reviewer` subagent. |
| ci | `--ci` | `.github/workflows/magik.yml` and `CODEOWNERS` for the guard files. |

The index is always in the agent's context on purpose. A compact index that is always loaded beat
skills the agent had to decide to open in Vercel's published agent evals (100% against 53–79%), and
it costs about 2,000 tokens.

### Or start from the starter

[magik-starter](https://github.com/mariusz-peplinski/magik-starter) is an empty React and Vite
project where `init --all` has already run, so there is nothing to wire by hand:

```sh
git clone --depth 1 https://github.com/mariusz-peplinski/magik-starter.git my-app
cd my-app && npm install && npm run check
```

Besides what `init` writes it has two Playwright specs (the rendered app in four themes against
Magik's reference values, and axe in dark and light), an empty `.magik-disables.json`, and
`evals/`: a harness that runs an agent on a set of tasks with parts of the setup removed and scores
what it produced, so you can measure whether a part helps before you keep it. Its README lists
every file and who reads it. Each release of the starter pins one tag of Magik.

## How an agent works with it

1. **Before building**, the agent names the intent and looks it up: `npx magik search "confirm
   deleting a run"` or the MCP tool `magik_plan`. The answer starts with a verdict: `COMPONENT`
   (use this one), `CANDIDATES` (read these entries), `CLASSES` (no React component yet, copy this
   demo block), or `MISSING` (Magik has nothing: compose and report it).
2. **It reads the entry**: `npx magik show Dialog` or MCP `docs-show`. Import line, props with their
   types, when to use it and when not, rules with a level, and the code of each story.
3. **It writes the screen** with components and tokens only. For a raw value it asks
   `npx magik token nearest "#ff0055"` and gets the closest tokens per theme with the distance.
4. **Each edit is checked.** With the hooks installed, the edited file is linted in under a second
   and the design-system findings go straight back to the agent with the fix in the message. The
   project's other lint rules (an import not used yet, a name not defined yet) are left to
   `npm run lint`: mid-edit they are noise. Without hooks, the agent calls `magik_validate` or
   `npx magik doctor --file <path>`.
5. **Something is missing**: the agent uses the closest component and runs `npx magik gap "date
   picker"`. The gap lands in `MAGIK-GAPS.md` with the query and the closest matches. That file is
   the design system's backlog, written by the people who needed the thing.
6. **Before finishing**: `npm run lint`, `npx magik doctor`, then `npm run build` and
   `npx magik audit dist`. The audit is in the protocol because an agent does not run it
   unprompted (0 of 96 test runs with the tool at hand; 16 of 22 when it was a clause of the last
   protocol step, 58 of 60 as the closing section of the block, which is how the block carries
   it), and it is the only check that sees the rendered page. Lint reads what is written. It
   reports a token of another family as a font size (`font-size: var(--mg-space-6)`, which one
   test run in 30 wrote and the lint of that time passed); a size that arrives through the
   project's own custom property, the `font` shorthand or a style set at run time it does not
   see, and the audit does. In CI `doctor` runs with `--ci`, and `audit` runs on the built app
   again, which is the gate that does not depend on the agent.

The messages are written for a model that will act on them. A finding names the rule, what is
wrong, and the replacement:

```text
magik/prefer-component
  src/Settings.tsx:4:8  Raw <button>: use <Button> from 'magik-design-system/react' (import { Button }
  from 'magik-design-system/react'). It renders the Magik markup, states, focus ring and ARIA for you;
  a hand-built <button> drifts from the design system.
magik/no-forbidden
  src/settings.css:1:41  Forbidden: 'border-radius: 12px'. Nothing in Magik is rounder than 4px: no
  pills, no round avatars as decoration. Use var(--mg-radius-control) (3px) on controls,
  var(--mg-radius-panel) (4px) on panels and dialogs, var(--mg-radius-mark) (2px) on small marks, or 0.
```

## The command line

```text
magik search "<intent>"       the component, classes, tokens and rules for an intent, with a verdict
magik show <Name>             one component: import, props, rules, examples, classes
magik list                    every component, grouped as the demo is
magik tokens [query]          tokens with their value per theme
magik token nearest <value>   the closest token to #hex, 13px or 150ms
magik rules [--tier fixed]    the guidelines as rules: Fixed, Adjustable, Forbidden
magik classes [query]         mg-* classes: who owns each, which demo block shows it
magik gap "<what>"            record what Magik lacked in MAGIK-GAPS.md
magik doctor                  check the project (below)
magik audit <url>             check the rendered app (below)
magik init                    set the project up (above)
magik mcp                     the MCP server
magik manifest | version      where the data is; versions
```

Exit codes are 0 (done), 1 (not found, or findings) and 2 (bad usage or environment). `search`
always exits 0: "nothing fits" is an answer.

## The MCP server

One server, started from the installed package: `node node_modules/magik-design-system/bin/magik.mjs mcp`.
It starts in about a quarter of a second and its nine tool definitions take about 2,400 tokens.

| Tool | Does |
|---|---|
| `docs-list`, `docs-show`, `docs-show-story` | Storybook's docs tools, answered from the manifest in the package. The same tools a Storybook dev server offers, without the dev server. |
| `magik_plan` | Intent → verdict, components, tokens and rules for it. The first call for any new piece of UI. |
| `magik_search_tokens`, `magik_nearest_token` | Find a token by words; find the closest one to a raw value. |
| `magik_rules` | The rules for a topic or a tier. |
| `magik_validate` | Lint a snippet before writing it, or files after. |
| `magik_report_gap` | Record a gap. |

The server computes on the project's code and on the installed version of the package. It does not
fetch anything, and it has no tool that only returns static documentation the command line cannot.

Why a server of our own, when Storybook has one: Storybook's MCP runs inside the design system's
dev server, so it helps the people who work on Magik. A product that installs Magik has no such
server. This one ships in the package and serves the same docs tools from a file.

## Lint

```ts
// oxlint.config.mts
import magik from 'magik-design-system/oxlint';
export default { extends: [magik] };
```

```js
// stylelint.config.mjs
export default { extends: ['magik-design-system/stylelint'] };
```

| Rule | Reports |
|---|---|
| `magik/no-raw-color` | A colour literal in JS or TSX (`#hex`, `rgb()`, a named colour in a style). |
| `magik/no-unknown-token` | `var(--mg-…)` that does not exist, with the nearest real name. |
| `magik/no-mg-class` | A hand-written `mg-*` class, and which component renders it. |
| `magik/prefer-component` | A raw `<button>`, `<input>`, `<dialog>`… where a component exists. |
| `magik/no-forbidden-style` | Shadows, gradients, blur, radius above 4px, `transition: all`, a literal font weight or line height, a font size from a token of another family, in a style object. |
| `magik/one-primary-action` | Two primary buttons in one view. |
| `magik/no-accent-misuse` | The accent as a fill or as a status colour. |
| `magik/no-emoji-icon` | Emoji used as icons. |
| `magik/only-tokens` (CSS) | A raw colour, font stack or off-scale value where a token exists, and a literal `font-weight` or `line-height` (the two values that reached the rendered page in our tests after everything else was clean; Magik has no bold), and a `font-size` from a token that is not a type size (`var(--mg-space-6)`). |
| `magik/known-token` (CSS) | An unknown `--mg-*` name. |
| `magik/no-ds-override` (CSS) | A product stylesheet that restyles an `.mg-*` class. |
| `magik/no-forbidden` (CSS) | The same forbidden styles in CSS. |
| `magik/paired-leading` (CSS) | `font-size: var(--mg-text-*)` in a rule that sets no line height. It was the fault behind every failed run in our last tests: 17 of 100 Sonnet runs with 0.5.0 ended with it on the rendered page, and none of 100 with 0.6.0. The closing section of the block did most of that on its own (60 of 60 with the 0.5.0 lint); the rule reports the same fault without a build. |

The JS rules are one plugin that runs under oxlint (its JS plugin support) and under ESLint, with
the same findings. oxlint is the default because it is several times faster than ESLint on the same
files (`npm run lint:fixtures` in this repository times both: a median of 0.6 s against 3.4 s,
Node start-up included), which is what makes checking after every edit practical. The presets also turn on three stock rules
(`no-restricted-imports`, `react/forbid-component-props`, `typescript/ban-ts-comment`). Stylelint stays for CSS: oxlint does not lint CSS.

Disable comments are the usual way round a linter, so they are scanned separately. A comment that
turns off a Magik rule is an error unless `.magik-disables.json` approves that file and rule with a
reason, and that file is one of the guard files. An approval is a reviewer's decision: when the
working tree adds one, `magik doctor` reports it (`doctor/self-approved-disable`) until it is
committed, and `doctor --ci` lists the approvals a pull request adds (the workflow of
`init --ci` fetches the base branch for that; without it doctor says the comparison was not
made). It sees an approval that is not committed yet: an agent that commits can clear it, so
review of that file and CI remain the gate. In our tests two agents
that were told to silence the rules wrote the disable comments and approved them in the same
change; lint passed.

## `magik doctor`

```sh
npx magik doctor                       # everything
npx magik doctor --file src/App.tsx    # the fast path the edit hook uses
npx magik doctor --ci --format github  # CI: warnings fail, annotations on the pull request
```

| Check | Fails when |
|---|---|
| `setup` | The package, the stylesheet import or the root class is missing. |
| `agents` | The managed block in `AGENTS.md` is missing or older than the installed package. |
| `lint-js`, `lint-css` | Any lint rule above reports. |
| `disables` | A disable comment is not approved. |
| `integrity` | A file of the installed package differs from the record in the package, or a patch targets it. |
| `shadows` | A local component imitates one of Magik's (`src/Modal.tsx` next to an unused `Dialog`). Warning. |
| `gaps` | Lists the recorded gaps. Never fails. |

Doctor lints with the configuration that ships in the package, written to a temporary folder outside
the project. The project's own lint config is only read to report where it is weaker. An agent that
turns a rule off in `oxlint.config.mts` changes what its editor shows and nothing about what doctor
finds.

## `magik audit`

Lint reads source. It cannot see a colour that arrives through a variable, a class built at run
time, or a third-party widget. `audit` opens the app in Chromium, in all four themes, and compares
what is actually rendered with what Magik's own pages render: colours, font families and sizes,
radii, shadows, gradients, blur, unknown `mg-*` classes.

```sh
npx magik audit dist                                          # a built app, served for the run
npx magik audit http://localhost:4173 --routes /,/settings --axe
npx magik audit dist --baseline magik-audit-baseline.json     # only new findings fail
```

It needs Playwright in the project (`npm i -D playwright`, then `npx playwright install
chromium`); without it the command says so and checks nothing. A finding says where the value came from and what to use:

```text
dark-cool  /settings  color #8a2be2 on span.badge (class badge, src unknown)
  not a Magik colour in this theme. No close token: choose by role (--mg-c-violet for a category) or use <Tag>.
```

## What each layer catches

No single layer is enough, and none of them is a wall. The order below is from earliest to latest.

| Layer | When | Catches | Cannot see | Can the agent get round it |
|---|---|---|---|---|
| `AGENTS.md` block | Always in context | Nothing. It prevents: the agent knows the rules and where to look. | Whether it was followed. | Yes: it is advice. |
| `search`, `show`, MCP | When the agent asks | Invented props and components, at the source. | An agent that does not ask. | Yes. |
| Edit hook (`doctor --file`) | After each edit, under 1 s | Raw colours, unknown tokens, hand-written classes, raw elements, forbidden styles, a type size without its line height, new disable comments. Design-system rules only. | Anything across files; anything at run time. Claude Code only. | Partly: writes made through a shell command are not seen. |
| Stop hook (`doctor`) | Before the agent finishes | The whole project, plus look-alike components, an edited package and a self-approved disable. Not the `AGENTS.md` block: that is the project's set-up, checked by `init --check` and CI. | Run time. | Yes: it is feedback, it gives up after one retry, and an agent whose user asked for the thing it reports will say so and leave it. |
| `audit` by the agent | Before it reports, when the protocol says so | Rendered values in four themes on the pages it opens: what lint cannot see. | Pages and states it did not open. | Yes: it is a step of the protocol. |
| CI: `doctor --ci` | Every pull request | The same, from a clean install, with the package's config. | Run time; layout; taste. | No, as long as the workflow and the guard files need a human review (`CODEOWNERS`). |
| CI: `audit` | Every pull request | Rendered values in four themes, contrast with `--axe`. | Pages and states it did not open. | No, same condition. |
| Reviewer subagent, people | Review | Hierarchy, density, whether the component fits the job, whether the accent is earned. | — | — |

Hooks are feedback, not a barrier: an agent can write a file through a shell command, and nothing
stops it from editing a config it can reach. The deny rules that `init --hooks` adds, the disable
scanner and the integrity check make the cheap bypasses visible. The gate is CI on a clean install.

Of the rules in the guidelines, a deterministic check covers 15 of 30 Fixed, 5 of 16 Adjustable and
8 of 12 Forbidden. `npx magik rules --json` lists the checks for each rule. The rest need a
reviewer: "monochrome first", "the accent means look here", "motion explains a state change".

## What is not covered

- **Layout and judgement.** Every check here can pass on an ugly, confusing screen.
- **States nobody opened.** `audit` sees the routes it is given, as they load.
- **Missing pieces.** There is no Avatar, date picker or listbox component yet. `search` answers
  `MISSING` for a date picker, `CLASSES` for an avatar (copy the demo markup) and points to `Select`
  for a listbox; `gap` records what a product needed. The known gaps are in [docs/dev/gaps.md](dev/gaps.md).
- **Other frameworks.** The components are React. The classes and the script work anywhere, but the
  lint rules about components do not apply there. [magik-css](https://github.com/mariusz-peplinski/magik-css)
  is the plain CSS line.
- **Design tools.** There is no Figma library and no Tokens Studio set. The token source is DTCG
  JSON in `tokens/src/`, which both can read if that changes.

## Other agents

`AGENTS.md`, the command line, the MCP server and CI work with any agent that reads `AGENTS.md` and
can run a command: Codex, Cursor, Copilot, Gemini CLI. The hooks, the skill and the reviewer
subagent are Claude Code features; `init` writes the skill to `.agents/skills/` as well, where
other agents look for it.
