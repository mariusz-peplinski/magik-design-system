import { CliError } from '../errors.mjs';

export const name = 'mcp';
export const summary = "Serve Magik to an agent over MCP (stdio): Storybook's docs tools plus magik_plan, tokens, rules and gaps.";
export const usage = 'magik mcp';
export const options = [];
export const examples = ['claude mcp add magik -- npx magik mcp', '{ "mcpServers": { "magik": { "command": "npx", "args": ["magik", "mcp"] } } }'];

/** @type {(args: any, ctx: any) => Promise<number | void>} */
export async function run(_args, { root, cwd, env, json }) {
  if (json) throw new CliError('magik mcp speaks MCP on stdout; --json does not apply.', { code: 2, kind: 'usage' });
  // imported only here: the MCP packages are not needed by the other commands
  const { startMcpServer, McpPackagesMissingError } = await import(new URL('../../mcp/server.mjs', import.meta.url).href);
  try {
    await startMcpServer({ root, cwd, env });
  } catch (err) {
    if (err instanceof McpPackagesMissingError) throw new CliError(err.message, { kind: 'missing-packages', details: { missing: err.missing } });
    throw err;
  }
}
