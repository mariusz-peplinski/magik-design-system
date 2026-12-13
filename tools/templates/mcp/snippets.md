The same `magik` MCP server for other agents (printed by `magik init --print-mcp`; not written):

Codex, ~/.codex/config.toml (a user-wide file, so the path is absolute and points at this project):
```toml
[mcp_servers.magik]
command = "node"
args = ["{{scriptAbs}}", "mcp"]
```

Cursor, .cursor/mcp.json:
```json
{
  "mcpServers": {
    "magik": { "command": "node", "args": ["${workspaceFolder}/{{script}}", "mcp"] }
  }
}
```

VS Code, .vscode/mcp.json:
```json
{
  "servers": {
    "magik": { "type": "stdio", "command": "node", "args": ["${workspaceFolder}/{{script}}", "mcp"] }
  }
}
```
