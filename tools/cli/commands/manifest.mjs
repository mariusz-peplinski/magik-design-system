import { join } from 'node:path';
import { table } from '../../core/render.mjs';

export const name = 'manifest';
export const summary = 'Where the machine-readable manifest is, and what it holds.';
export const usage = 'magik manifest [--path]';
export const options = [{ name: 'path', summary: 'Print only the absolute path of manifest/.' }];
export const examples = ['magik manifest', 'magik manifest --path', 'magik manifest --json'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ opts }, { data, json, print, printJson }) {
  if (opts.path) return json ? printJson({ path: data.dir }) : print(data.dir);
  const index = data.index();
  const files = Object.fromEntries(Object.entries(index.files).map(([k, v]) => [k, join(data.dir, v)]));
  if (json) return printJson({ path: data.dir, schemaVersion: index.schemaVersion, package: index.package, storybook: index.storybook, counts: index.counts, files });
  print(`${index.package.name} ${index.package.version}, manifest schema ${index.schemaVersion}, Storybook ${index.storybook.version}`);
  print(`${data.dir}\n`);
  print(table(Object.entries(index.counts).map(([k, v]) => [`  ${k}`, String(v)])));
  print('');
  print(table(Object.entries(index.files).map(([k, v]) => [`  ${k}`, v])));
}
