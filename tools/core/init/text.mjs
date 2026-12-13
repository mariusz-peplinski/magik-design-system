// Text and JSON helpers for `magik init`: keep a file's byte order mark, line ends, indentation
// and final newline when part of it changes. Node built-ins only.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** tools/templates of the package this file is in (never of the cwd or of a test fixture root). */
export const TEMPLATES = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'templates');

/** A template file with LF line ends (a Windows checkout may have converted it to CRLF). */
export function template(rel) {
  return readFileSync(join(TEMPLATES, ...rel.split('/')), 'utf8').replace(/\r\n/g, '\n');
}

/** Replace `{{name}}`; an unknown placeholder is a bug in the template, so it throws. */
export function fill(text, vars) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in vars)) throw new Error(`template placeholder {{${key}}} has no value`);
    return String(vars[key]);
  });
}

/** Split a leading byte order mark off. */
export const splitBom = (text) => (text.startsWith('﻿') ? ['﻿', text.slice(1)] : ['', text]);

/** The line end a file mostly uses ('\n' when it has none). */
export function detectEol(text) {
  const crlf = (text.match(/\r\n/g) ?? []).length;
  const lf = (text.match(/\n/g) ?? []).length - crlf;
  return crlf > lf ? '\r\n' : '\n';
}

/** Convert every line end to `eol`. */
export const toEol = (text, eol) => text.replace(/\r?\n/g, eol);

/** The indentation unit of a JSON text (two spaces when it cannot tell). */
export function detectIndent(text) {
  const m = text.match(/^[{[][^\n]*\r?\n([ \t]+)\S/);
  return m ? m[1] : '  ';
}

/** Deep equality of JSON values. */
export function jsonEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && jsonEqual(a[k], b[k]));
}

/**
 * Merge into a JSON file's text. `mutate(obj)` changes the parsed object in place and returns true
 * when it changed something. The file is rewritten only then, in its own indentation and line ends.
 * @param {string | null} current the file's text, or null when it does not exist
 * @param {(obj: any) => boolean} mutate
 * @returns {{ text: string | null, changed: boolean, error?: string }}
 */
export function mergeJson(current, mutate) {
  if (current === null) {
    const obj = {};
    mutate(obj);
    return { text: `${JSON.stringify(obj, null, 2)}\n`, changed: true };
  }
  const [bom, body] = splitBom(current);
  let obj;
  try {
    obj = body.trim() ? JSON.parse(body) : {};
  } catch (e) {
    return { text: null, changed: false, error: `not valid JSON (${e instanceof Error ? e.message : e}); fix it by hand and run again` };
  }
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) return { text: null, changed: false, error: 'not a JSON object' };
  let changed;
  try {
    changed = mutate(obj);
  } catch (e) {
    return { text: null, changed: false, error: e instanceof Error ? e.message : String(e) };
  }
  if (!changed) return { text: current, changed: false };
  const eol = detectEol(body);
  const finalNewline = !body.trim() || /\r?\n$/.test(body);
  const text = toEol(JSON.stringify(obj, null, detectIndent(body)), eol) + (finalNewline ? eol : '');
  return { text: bom + text, changed: true };
}

/** "2.7 KB" / "980 B". */
export const size = (bytes) => (bytes < 1000 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);
