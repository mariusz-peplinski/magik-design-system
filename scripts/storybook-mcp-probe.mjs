// Probe a Storybook MCP server: initialize, list the tools, call docs-list and docs-show.
//
//   node scripts/storybook-mcp-probe.mjs                                   the dev server, http://localhost:6006/mcp
//   node scripts/storybook-mcp-probe.mjs http://localhost:6007/mcp         any MCP URL
//   node scripts/storybook-mcp-probe.mjs --stdio                           spawns scripts/storybook-mcp-static.mjs --stdio
//   option --id <component or docs id>                                     what docs-show fetches (default components-button)
//   option --full                                                          print tool results untrimmed
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const id = option('--id') ?? 'components-button';
const full = args.includes('--full');
const url = args.find((a) => /^https?:\/\//.test(a)) ?? 'http://localhost:6006/mcp';

const transport = args.includes('--stdio')
  ? new StdioClientTransport({ command: process.execPath, args: ['scripts/storybook-mcp-static.mjs', '--stdio'], stderr: 'inherit' })
  : new StreamableHTTPClientTransport(new URL(url));

const trim = (text, lines = 40) => {
  if (full) return text;
  const all = text.split('\n');
  return all.length <= lines ? text : `${all.slice(0, lines).join('\n')}\n… (${all.length - lines} more lines)`;
};
const textOf = (result) => result.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n');

const client = new Client({ name: 'magik-mcp-probe', version: '0.0.0' });
const started = Date.now();
await client.connect(transport); // sends initialize and notifications/initialized
const server = client.getServerVersion();
console.log(`# initialize: ${server?.name} ${server?.version} (${args.includes('--stdio') ? 'stdio' : url})`);
console.log(`instructions: ${client.getInstructions() ? `${client.getInstructions().length} chars` : 'none'}`);

const { tools } = await client.listTools();
console.log(`\n# tools/list: ${tools.length} tools`);
for (const tool of tools) {
  const input = Object.keys(tool.inputSchema?.properties ?? {}).join(', ');
  console.log(`- ${tool.name}(${input}): ${(tool.description ?? '').split('\n')[0].slice(0, 110)}`);
}

let failed = false;
for (const [name, toolArgs] of [
  ['docs-list', {}],
  ['docs-show', { id }],
]) {
  if (!tools.some((t) => t.name === name)) {
    console.log(`\n# ${name}: not offered by this server`);
    failed = true;
    continue;
  }
  const result = await client.callTool({ name, arguments: toolArgs });
  console.log(`\n# ${name} ${JSON.stringify(toolArgs)}${result.isError ? ' (isError)' : ''}`);
  console.log(trim(textOf(result)));
  if (result.isError) failed = true;
}

await client.close();
console.log(`\n# done in ${Date.now() - started} ms`);
// no process.exit(): on Windows, exiting while the HTTP transport's handles close trips a libuv
// assertion (UV_HANDLE_CLOSING) and the process dies with 0xC0000409
process.exitCode = failed ? 1 : 0;
