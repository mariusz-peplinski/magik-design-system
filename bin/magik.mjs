#!/usr/bin/env node
// magik: the Magik Design System from the terminal (`magik --help`) and over MCP (`magik mcp`).
import { main } from '../tools/cli/main.mjs';

process.exitCode = await main(process.argv.slice(2));
