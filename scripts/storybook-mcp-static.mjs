// Serve Storybook's docs tools (docs-list, docs-show, docs-show-story) from a built Storybook,
// without the dev server: @storybook/mcp reads storybook-static/manifests/*.json and the
// services/*.json files they point at.
//
//   node scripts/storybook-mcp-static.mjs --stdio              MCP over stdio (for an agent's MCP config)
//   node scripts/storybook-mcp-static.mjs --http [port]        MCP over HTTP at http://localhost:<port>/mcp (default 6007)
//   option --dir <path>                                        built Storybook (default storybook-static)
//
// Build first: npm run build:storybook.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import {
  STORYBOOK_MCP_INSTRUCTIONS,
  addGetDocumentationTool,
  addGetStoryDocumentationTool,
  addListAllDocumentationTool,
  createStorybookMcpHandler,
} from '@storybook/mcp';

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const root = resolve(option('--dir') ?? 'storybook-static');

// The tools ask for './manifests/components.json' and './manifests/docs.json', then follow each
// entry's $ref ('../services/core/docgen/<id>.json#/…'), which they resolve to './services/…'.
// Every path is relative to the root of the built Storybook.
async function manifestProvider(_request, path) {
  const file = resolve(root, path.replace(/^\.\//, ''));
  if (!file.startsWith(root + sep)) throw new Error(`Manifest path outside ${root}: ${path}`);
  return readFile(file, 'utf8');
}

if (args.includes('--stdio')) {
  // @storybook/mcp ships only an HTTP handler; over stdio, build the same tmcp server it builds
  // (same instructions and tools) and give it the stdio transport.
  const [{ McpServer }, { ValibotJsonSchemaAdapter }, { StdioTransport }] = await Promise.all([
    import('tmcp'),
    import('@tmcp/adapter-valibot'),
    import('@tmcp/transport-stdio'),
  ]);
  const server = new McpServer(
    { name: 'magik-storybook-docs', version: '0.0.0', description: 'Magik components and docs from a built Storybook' },
    { adapter: new ValibotJsonSchemaAdapter(), instructions: STORYBOOK_MCP_INSTRUCTIONS, capabilities: { tools: { listChanged: true } } },
  ).withContext();
  await addListAllDocumentationTool(server);
  await addGetStoryDocumentationTool(server);
  await addGetDocumentationTool(server);
  new StdioTransport(server).listen({ manifestProvider });
} else if (args.includes('--http')) {
  const port = Number(option('--http') ?? 6007) || 6007;
  const handler = await createStorybookMcpHandler({ manifestProvider });
  createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://localhost:${port}`);
    if (url.pathname !== '/mcp') {
      res.writeHead(404).end('Not found');
      return;
    }
    // node:http request -> fetch Request -> handler -> fetch Response -> node:http response
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    }
    const body = chunks.length && req.method !== 'GET' && req.method !== 'HEAD' ? Buffer.concat(chunks) : undefined;
    const response = await handler(new Request(url, { method: req.method, headers, body }));
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  }).listen(port, () => console.log(`Storybook docs MCP (static, ${root}) at http://localhost:${port}/mcp`));
} else {
  console.error('Usage: node scripts/storybook-mcp-static.mjs --stdio | --http [port] [--dir storybook-static]');
  process.exit(2);
}
