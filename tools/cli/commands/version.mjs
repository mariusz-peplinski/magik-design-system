export const name = 'version';
export const summary = 'The package version, manifest schema and the Storybook the manifest was built from.';
export const usage = 'magik version';
export const options = [];

/** @type {(args: any, ctx: any) => number | void} */
export function run(_args, { data, json, version, print, printJson }) {
  let index = null;
  try {
    index = data.index();
  } catch {
    // the version still prints without a manifest
  }
  const out = {
    name: data.pkg().name,
    version,
    schemaVersion: index?.schemaVersion ?? null,
    storybook: index?.storybook?.version ?? null,
    node: process.versions.node,
  };
  if (json) return printJson(out);
  print(`${out.name} ${out.version} (manifest schema ${out.schemaVersion ?? 'missing'}, Storybook ${out.storybook ?? '?'}, Node ${out.node})`);
}
