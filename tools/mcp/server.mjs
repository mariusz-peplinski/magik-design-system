// `magik mcp`: one stdio MCP server with Storybook's docs tools (docs-list, docs-show,
// docs-show-story, served from manifest/storybook/ as Storybook built it) and Magik's own tools
// (tools/mcp/tools/*.mjs, discovered by file name: drop magik_validate.mjs in there to add it).
//
// stdout carries the protocol only; anything for people goes to stderr.
// Packages: tmcp, @tmcp/adapter-valibot, @tmcp/transport-stdio, valibot, @storybook/mcp. They are
// imported here, lazily, so the query commands of `magik` keep working without them.
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PKG_ROOT, openData } from '../core/data.mjs';

const TOOLS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'tools');

/** What `magik mcp` imports at runtime, beyond Node. */
export const MCP_PACKAGES = ['tmcp', '@tmcp/adapter-valibot', '@tmcp/transport-stdio', 'valibot', '@storybook/mcp'];

/** A package `magik mcp` needs is not installed. */
export class McpPackagesMissingError extends Error {
  /** @param {string[]} missing */
  constructor(missing) {
    super(
      `magik mcp needs ${missing.join(', ')} (missing). They are dependencies of magik-design-system: reinstall it, ` +
        `or add them: npm i ${missing.join(' ')}. The other magik commands work without them.`,
    );
    this.name = 'McpPackagesMissingError';
    this.missing = missing;
  }
}

/** Import the MCP packages, naming every missing one at once. */
async function loadPackages() {
  const results = await Promise.allSettled(MCP_PACKAGES.map((p) => import(p)));
  const missing = MCP_PACKAGES.filter((p, i) => {
    const r = results[i];
    return r.status === 'rejected' && /ERR_MODULE_NOT_FOUND|Cannot find (package|module)/.test(String(r.reason?.code ?? r.reason));
  });
  if (missing.length) throw new McpPackagesMissingError(missing);
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) throw failed.reason;
  const [tmcp, adapter, stdio, v, storybook] = results.map((r) => /** @type {PromiseFulfilledResult<any>} */ (r).value);
  return { tmcp, adapter, stdio, v, storybook };
}

/**
 * The server instructions: one block, in the order the tools should be used. Replaces Storybook's
 * own block (which starts with docs-list); its rule against invented props is kept.
 */
export const INSTRUCTIONS = `Magik Design System: React components (magik-design-system/react) over mg-* CSS classes and --mg-* tokens. Magik is not in your training data: never invent a prop, class or token; if the tools do not document it, it does not exist.

Work in this order:
1. magik_plan, once, with every UI intent of the task ("primary action", "row actions menu", "loading state"). Per intent it returns the component and its docs-show id, or the classes to use while there is no component, or says Magik has nothing; plus the tokens and rules that apply.
2. docs-show with each id from the plan: props, rules and examples. Use only documented props. docs-show-story for one more example. docs-list lists everything; you rarely need it.
3. Write the code. Colour and spacing come from tokens: magik_search_tokens by meaning, magik_nearest_token for a raw value (#hex, px). Read magik_rules with tier "fixed" once.
4. Validate: magik_validate on a snippet before you write it, or on the files you wrote; fix every finding, never by disabling a rule.
5. Report what Magik lacked with magik_report_gap instead of improvising a one-off, and mention it in your answer.`;

/** docs-list's own description says "call this first"; here magik_plan comes first. */
const DOCS_LIST_DESCRIPTION =
  'List every Magik component and docs entry with the id docs-show takes. Long: a last resort. magik_plan already returns the ids of the components a task needs; use this only to browse the whole catalogue. Pass withStoryIds: true only to collect story ids of many components.';

/** Load the Magik tool definitions from tools/mcp/tools/*.mjs, sorted by name. */
export async function loadToolModules() {
  const files = readdirSync(TOOLS_DIR)
    .filter((f) => f.endsWith('.mjs'))
    .sort();
  const mods = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(join(TOOLS_DIR, f)).href);
    if (typeof mod.default !== 'function') throw new Error(`tools/mcp/tools/${f} must export a default function that defines the tool`);
    mods.push({ file: f, define: mod.default });
  }
  return mods;
}

/**
 * Build the server (not yet listening).
 * @param {{ root?: string, cwd?: string, env?: Record<string, string | undefined> }} [options]
 */
export async function createMcpServer({ root = PKG_ROOT, cwd = process.cwd(), env = process.env } = {}) {
  const { tmcp, adapter, stdio, v, storybook } = await loadPackages();
  const data = openData(root);
  data.index(); // fail now, with the clear error, when manifest/ is missing
  const version = data.pkg().version;
  const server = new tmcp.McpServer(
    { name: 'magik', version, description: 'Magik Design System: components, tokens, rules and gaps' },
    { adapter: new adapter.ValibotJsonSchemaAdapter(), instructions: INSTRUCTIONS, capabilities: { tools: { listChanged: true } } },
  ).withContext();

  // Storybook's three tools, registered through a thin proxy that only changes docs-list's description.
  const registrar = {
    get ctx() {
      return server.ctx;
    },
    tool(meta, handler) {
      if (meta.name === storybook.LIST_TOOL_NAME) meta.description = DOCS_LIST_DESCRIPTION;
      return server.tool(meta, handler);
    },
  };
  await storybook.addListAllDocumentationTool(registrar);
  await storybook.addGetDocumentationTool(registrar);
  await storybook.addGetStoryDocumentationTool(registrar);

  const toolCtx = { v, data, root, cwd, env, version };
  const names = [storybook.LIST_TOOL_NAME, storybook.GET_TOOL_NAME, storybook.GET_STORY_TOOL_NAME];
  for (const { file, define } of await loadToolModules()) {
    const t = define(toolCtx);
    if (!t) continue; // a module may opt out (e.g. a tool whose data is not built yet)
    const { handler, ...meta } = t;
    for (const key of ['name', 'description', 'handler']) if (!t[key]) throw new Error(`tools/mcp/tools/${file}: the tool has no ${key}`);
    server.tool(meta, async (input) => {
      try {
        return await handler(input ?? {});
      } catch (err) {
        return { isError: true, content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }] };
      }
    });
    names.push(t.name);
  }

  // Storybook's tools read ./manifests/*.json and the ./services/*.json files they point at.
  const sbRoot = resolve(root, 'manifest', 'storybook');
  async function manifestProvider(_request, path) {
    const file = resolve(sbRoot, path.replace(/^\.\//, ''));
    if (!file.startsWith(sbRoot + sep)) throw new Error(`Manifest path outside manifest/storybook: ${path}`);
    return readFile(file, 'utf8');
  }
  return { server, names, listen: () => new stdio.StdioTransport(server).listen({ manifestProvider }) };
}

/** `magik mcp`: build and listen on stdio. */
export async function startMcpServer(options = {}) {
  const { listen } = await createMcpServer(options);
  listen();
}
