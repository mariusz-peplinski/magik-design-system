// Errors the CLI maps to exit codes. UsageError (exit 2) lives in tools/core/tokens.mjs so the
// MCP server can share it.
export { UsageError } from '../core/tokens.mjs';

/** A failure with an exit code (default 1) and a kind for --json output. */
export class CliError extends Error {
  /**
   * @param {string} message
   * @param {{ code?: number, kind?: string, details?: object }} [options]
   */
  constructor(message, { code = 1, kind = 'error', details } = {}) {
    super(message);
    this.name = 'CliError';
    this.code = code;
    this.kind = kind;
    this.details = details;
  }
}
