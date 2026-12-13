// magik_validate: lint code against Magik (the agent presets of the installed package) before or
// after writing it: project files (the `magik doctor --file` fast path) or a snippet (written to a
// temporary file with the right extension; positions map back to the snippet).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { firstSentence } from '../../core/render.mjs';

const MAX = 30;

/** Findings that only say a snippet is an excerpt (its imports and callers are elsewhere). */
const EXCERPT = new Set(['react/jsx-no-undef', 'no-undef', 'no-unused-vars', 'typescript/no-unused-vars', '@typescript-eslint/no-unused-vars']);

/** Findings of a snippet: excerpt noise dropped, lines shifted back by offset, totals recounted. */
function ofSnippet(r, offset, n) {
  const findings = r.findings
    .filter((f) => !EXCERPT.has(f.rule) && (!f.line || (f.line > offset && f.line <= offset + n)))
    .map((f) => (f.line ? { ...f, line: f.line - offset } : f));
  const errors = findings.filter((f) => f.severity === 'error').length;
  return { ...r, findings, summary: { ...r.summary, errors, warnings: findings.length - errors } };
}

/** Compact lines: the first message of a rule in full, the rest as their first sentence. */
function lines(findings) {
  const seen = new Set();
  const out = findings.slice(0, MAX).map((f) => {
    const where = f.file ? `${f.file}${f.line ? `:${f.line}${f.column ? `:${f.column}` : ''}` : ''}` : '';
    const text = seen.has(f.rule) ? firstSentence(f.message, 160) : f.message;
    seen.add(f.rule);
    return `- ${where} ${f.rule}: ${text}`;
  });
  if (findings.length > MAX) out.push(`- +${findings.length - MAX} more`);
  return out;
}

/** The verdict line. */
function verdict(r, what) {
  const { errors, warnings } = r.summary;
  const broken = r.checks.filter((c) => c.status === 'error' || c.status === 'skipped');
  if (errors || warnings) return `${errors + warnings} finding(s) in ${what}: fix each (the message says how); never disable a rule.`;
  if (broken.length) return `Not checked: ${broken.map((c) => `${c.id}: ${c.error ?? c.skippedReason}`).join('; ')}.`;
  return `Clean: no Magik lint finding in ${what}. (Lint does not judge layout or whether a component fits: that is docs-show and review.)`;
}

/** @param {{ v: any, cwd: string, env: Record<string, string | undefined> }} ctx */
export default function define({ v, cwd, env }) {
  return {
    name: 'magik_validate',
    title: 'Validate code against Magik',
    description:
      'Lint UI code with Magik\'s rules (raw colours, invented tokens or classes, hand-written mg-* markup, raw elements a component replaces, forbidden styles, disable comments). ' +
      'Pass code + language to check a snippet before you write it, or files (project paths) after you wrote them. Fix every finding; never disable a rule. ' +
      'Raw values: magik_nearest_token. What to use instead: magik_plan, docs-show.',
    schema: v.object({
      files: v.optional(v.pipe(v.array(v.pipe(v.string(), v.minLength(1))), v.minLength(1), v.maxLength(50), v.description('Project files to check, relative to the project root.'))),
      code: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(200_000), v.description('A snippet to check instead of files.'))),
      language: v.optional(v.pipe(v.picklist(['tsx', 'css']), v.description('Language of code (default tsx).'))),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
    handler: async ({ files, code, language = 'tsx' }) => {
      const { runDoctor } = await import('../../core/doctor/index.mjs');
      const { findPackageDir, findRoot, PACKAGE } = await import('../../core/doctor/project.mjs');
      if (!files === !code) throw new Error('Give either files (project paths) or code (+ language), not both.');
      if (files) {
        const r = await runDoctor({ cwd, files, env });
        return { content: [{ type: 'text', text: [verdict(r, files.join(', ')), ...lines(r.findings)].join('\n') }] };
      }
      // a snippet: the project's installed package decides the rules (else this server's own)
      let pkgRoot;
      try {
        pkgRoot = findPackageDir(PACKAGE, findRoot(cwd)) ?? undefined;
      } catch {
        pkgRoot = undefined;
      }
      const dir = mkdtempSync(join(tmpdir(), 'magik-validate-'));
      const file = `snippet.${language}`;
      try {
        writeFileSync(join(dir, 'package.json'), '{ "name": "magik-validate-snippet", "private": true }\n');
        const check = async (text) => {
          writeFileSync(join(dir, file), text);
          return runDoctor({ cwd: dir, files: [file], env, pkgRoot });
        };
        const n = code.split('\n').length;
        let r = ofSnippet(await check(code), 0, n);
        // JSX that is not one expression (several roots, a bare attribute list…): check it inside a fragment
        if (language === 'tsx' && r.findings.some((f) => f.rule === 'parse-error')) {
          const wrapped = await check(`export const Snippet = () => (\n<>\n${code}\n</>\n);\n`);
          if (!wrapped.findings.some((f) => f.rule === 'parse-error')) r = ofSnippet(wrapped, 2, n);
        }
        const text = [verdict(r, `the ${language} snippet`), ...lines(r.findings.map((f) => ({ ...f, file: f.file === file ? 'snippet' : f.file })))].join('\n');
        return { content: [{ type: 'text', text }] };
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
  };
}
