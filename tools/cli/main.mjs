// The `magik` command line: auto-discovers tools/cli/commands/*.mjs, parses options from each
// command's table, generates --help, prints text or --json, and maps errors to exit codes.
// Node built-ins only; data comes from the package's manifest/, never from the cwd.
//
// A command module exports:
//   name, summary, usage            strings
//   options                         [{ name, value?: '<placeholder>', summary }] (no value = boolean)
//   examples?                       string[]
//   run(args, ctx)                  args = { positional: string[], opts: {} }; returns an exit code or nothing
//
// Exit codes: 0 done, 1 not found / nothing matched / failed, 2 bad usage (text and --json alike).
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ManifestMissingError, PKG_ROOT, openData } from '../core/data.mjs';
import { table } from '../core/render.mjs';
import { CliError, UsageError } from './errors.mjs';

export { CliError, UsageError };

const COMMANDS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'commands');

/** Options every command takes. */
export const GLOBAL_OPTIONS = [
  { name: 'json', summary: 'Print JSON (a stable shape per command) instead of text.' },
  { name: 'help', summary: 'Show the help of the command.' },
];

/** Load every command module, sorted by name. */
export async function loadCommands() {
  const files = readdirSync(COMMANDS_DIR)
    .filter((f) => f.endsWith('.mjs'))
    .sort();
  const list = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(join(COMMANDS_DIR, f)).href);
    const cmd = mod.default ?? mod;
    for (const key of ['name', 'summary', 'usage', 'run']) {
      if (!cmd[key]) throw new Error(`tools/cli/commands/${f} does not export "${key}"`);
    }
    list.push({ options: [], examples: [], ...cmd });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Parse argv against a command's options: --name value, --name=value, --flag, -h.
 * @param {string[]} argv
 * @param {{ name: string, value?: string }[]} options
 */
export function parseOptions(argv, options) {
  const spec = new Map([...GLOBAL_OPTIONS, ...options].map((o) => [o.name, o]));
  /** @type {Record<string, string | boolean>} */
  const opts = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (a === '-h') {
      opts.help = true;
      continue;
    }
    // a token name (--mg-surface) is an argument, not an option
    if (!a.startsWith('--') || a.startsWith('--mg-')) {
      positional.push(a);
      continue;
    }
    const [key, inline] = a.slice(2).split(/=(.*)/s);
    const o = spec.get(key);
    if (!o) throw new UsageError(`Unknown option --${key}.`);
    if (!o.value) {
      if (inline !== undefined) throw new UsageError(`--${key} takes no value.`);
      opts[key] = true;
    } else if (inline !== undefined) {
      opts[key] = inline;
    } else if (i + 1 < argv.length) {
      opts[key] = argv[++i];
    } else {
      throw new UsageError(`--${key} needs a value: --${key} ${o.value}`);
    }
  }
  return { positional, opts };
}

/** Help of the whole tool, from the command table. */
export function generalHelp(commands, version) {
  return [
    `magik ${version}: look up the Magik Design System from the terminal, or serve it to an agent over MCP.`,
    '',
    'Usage: magik <command> [arguments] [--json]',
    '',
    'Commands:',
    table(
      commands.map((c) => ['  ' + c.name, c.summary]),
      { gap: 3 },
    ),
    '',
    'Every command takes --json (a stable JSON shape) and --help.',
    'Exit codes: 0 done, 1 not found, nothing matched or failed, 2 bad usage. `search` always answers (0), with a verdict.',
    'Run `magik <command> --help` for its options.',
    '',
  ].join('\n');
}

/** Help of one command. */
export function commandHelp(cmd) {
  const opts = [...cmd.options, ...GLOBAL_OPTIONS];
  return [
    `magik ${cmd.name}: ${cmd.summary}`,
    '',
    `Usage: ${cmd.usage}`,
    '',
    'Options:',
    table(
      opts.map((o) => [`  --${o.name}${o.value ? ` ${o.value}` : ''}`, o.summary]),
      { gap: 3 },
    ),
    ...(cmd.examples.length ? ['', 'Examples:', ...cmd.examples.map((e) => `  ${e}`)] : []),
    '',
  ].join('\n');
}

/**
 * Run the CLI.
 * @param {string[]} argv arguments after `magik`
 * @param {{ cwd?: string, root?: string, env?: Record<string, string | undefined>,
 *   stdout?: { write(s: string): unknown }, stderr?: { write(s: string): unknown } }} [io]
 * @returns {Promise<number>} the exit code
 */
export async function main(argv, { cwd = process.cwd(), root = PKG_ROOT, env = process.env, stdout = process.stdout, stderr = process.stderr } = {}) {
  const json = argv.includes('--json');
  const print = (text) => stdout.write(text.endsWith('\n') ? text : `${text}\n`);
  const printJson = (value) => stdout.write(`${JSON.stringify(value, null, 2)}\n`);
  const fail = (err) => {
    const code = err instanceof CliError ? err.code : err instanceof UsageError ? 2 : 1;
    const kind = err instanceof CliError ? err.kind : err instanceof UsageError ? 'usage' : err instanceof ManifestMissingError ? 'manifest-missing' : 'error';
    if (json) printJson({ error: { kind, message: err.message, ...(err.details ?? {}) } });
    else stderr.write(`magik: ${err.message}\n`);
    return code;
  };

  const data = openData(root);
  const version = (() => {
    try {
      return data.pkg().version;
    } catch {
      return '?';
    }
  })();

  let commands;
  try {
    commands = await loadCommands();
  } catch (err) {
    return fail(err);
  }
  const [first, ...rest] = argv.filter((a) => a !== '--json');
  if (!first || first === '--help' || first === '-h' || first === 'help') {
    const target = first === 'help' ? rest[0] : undefined;
    const cmd = target && commands.find((c) => c.name === target);
    if (target && !cmd) return fail(new UsageError(`Unknown command "${target}". Run \`magik --help\`.`));
    if (json) printJson(cmd ? commandJson(cmd) : { version, commands: commands.map(commandJson), globalOptions: GLOBAL_OPTIONS });
    else print(cmd ? commandHelp(cmd) : generalHelp(commands, version));
    return 0;
  }
  if (first === '--version' || first === '-v') argv = ['version', ...(json ? ['--json'] : [])];
  const name = first === '--version' || first === '-v' ? 'version' : first;
  const cmd = commands.find((c) => c.name === name);
  if (!cmd) {
    const near = commands.filter((c) => c.name.startsWith(name.slice(0, 2))).map((c) => c.name);
    return fail(new UsageError(`Unknown command "${name}".${near.length ? ` Did you mean ${near.join(', ')}?` : ''} Run \`magik --help\`.`));
  }
  try {
    const args = parseOptions(
      argv.slice(argv.indexOf(first) + 1).filter((a) => a !== '--json'),
      cmd.options,
    );
    if (args.opts.help) {
      if (json) printJson(commandJson(cmd));
      else print(commandHelp(cmd));
      return 0;
    }
    const code = await cmd.run(args, { data, root, cwd, env, json, version, print, printJson });
    return typeof code === 'number' ? code : 0;
  } catch (err) {
    return fail(err);
  }
}

const commandJson = (c) => ({ name: c.name, summary: c.summary, usage: c.usage, options: c.options, examples: c.examples });
