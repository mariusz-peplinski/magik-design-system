// Check `integrity`: the installed package has not been edited (manifest/integrity.json against
// the files on disk), and the project does not patch or redirect it (patches/, overrides,
// resolutions, pnpm.patchedDependencies).
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PACKAGE, readJsonSafe, relTo } from '../project.mjs';
import { INTEGRITY_FILE, verifyIntegrity } from '../integrity.mjs';

/** Keys (at any depth) of an overrides/resolutions object that name the package. */
function targets(obj, path = []) {
  const out = [];
  if (!obj || typeof obj !== 'object') return out;
  for (const [k, v] of Object.entries(obj)) {
    const p = [...path, k];
    if (k.replace(/^.*\//, '').startsWith(PACKAGE) || k.startsWith(PACKAGE) || k.includes(`/${PACKAGE}`) || k.includes(`>${PACKAGE}`)) out.push({ key: p.join(' > '), value: v });
    else if (typeof v === 'object') out.push(...targets(v, p));
  }
  return out;
}

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function integrityCheck(ctx) {
  const { root, pkg } = ctx;
  const findings = [];
  const notes = [];
  const f = (severity, file, message) => findings.push({ rule: 'doctor/integrity', severity, file, line: null, column: null, message });

  // patches and redirects in the project
  const pj = readJsonSafe(join(root, 'package.json')) ?? {};
  for (const [field, obj] of [
    ['overrides', pj.overrides],
    ['resolutions', pj.resolutions],
    ['pnpm.overrides', pj.pnpm?.overrides],
  ]) {
    for (const t of targets(obj)) f('warn', 'package.json', `package.json "${field}" redirects ${t.key} to ${JSON.stringify(t.value)}: use the released package as it is, and ask the design system for what you need (magik gap).`);
  }
  for (const k of Object.keys(pj.pnpm?.patchedDependencies ?? {})) if (k.startsWith(PACKAGE)) f('error', 'package.json', `package.json "pnpm.patchedDependencies" patches ${k}: do not patch the design system; record what it lacks with magik gap.`);
  for (const dir of ['patches', '.yarn/patches']) {
    const abs = join(root, ...dir.split('/'));
    if (!existsSync(abs)) continue;
    let names = [];
    try {
      names = readdirSync(abs);
    } catch {
      names = [];
    }
    for (const n of names.filter((x) => x.startsWith(PACKAGE)).sort()) f('error', `${dir}/${n}`, `${dir}/${n} patches magik-design-system: do not patch the design system; delete the patch and record what it lacks with magik gap.`);
  }

  if (pkg.how === 'self') {
    notes.push('this is magik-design-system itself: the installed-package check does not apply (node tools/build/integrity.mjs --check compares the working tree)');
    return { findings, notes, detail: 'self' };
  }
  const r = verifyIntegrity(pkg.pkgRoot);
  if (r.status === 'no-record') return { skippedReason: `magik-design-system ${pkg.version} ships no ${INTEGRITY_FILE}`, findings, notes };
  if (r.status === 'bad-record') {
    f('error', relTo(root, join(pkg.pkgRoot, ...INTEGRITY_FILE.split('/'))), `${INTEGRITY_FILE} of the installed package is unreadable (${r.error}): it was edited; reinstall magik-design-system.`);
    return { findings, notes };
  }
  const at = (rel) => relTo(root, join(pkg.pkgRoot, ...rel.split('/')));
  const fix = 'Reinstall the package (npm ci) and never edit it: ask the design system for the change instead (magik gap).';
  for (const rel of r.changed) f('error', at(rel), `Edited after install: ${rel} of magik-design-system differs from the released file. ${fix}`);
  for (const rel of r.missing) f('error', at(rel), `Deleted after install: ${rel} of magik-design-system is missing. ${fix}`);
  for (const rel of r.extra) f('error', at(rel), `Added after install: ${rel} is not part of the released magik-design-system. ${fix}`);
  if (r.version && r.version !== pkg.version) f('error', at('package.json'), `${INTEGRITY_FILE} is for ${r.version} but package.json says ${pkg.version}: the package was edited. ${fix}`);
  notes.push(`${r.total} files of the installed package checked against ${INTEGRITY_FILE}`);
  return { findings, notes, detail: `${r.total} files` };
}
