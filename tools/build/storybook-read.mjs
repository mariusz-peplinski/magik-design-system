// The one module that reads Storybook's build output. Storybook says its manifest schema is "not a
// public API", so every field this repository depends on is read here, through `need()`, and a
// missing field stops the build with a message that names the file and the field. When a Storybook
// upgrade changes the layout, this is the only file to fix.
//
// Reads (all relative to the built Storybook folder):
//   manifests/components.json   v1 index: id, name, summary, description, docgen.$ref, stories.$ref
//   manifests/docs.json         v1 index of stand-alone MDX pages: id, title, summary, mdx.$ref
//   services/core/docgen/<id>.json       jsDocTags, reactComponentMeta.props, subcomponents
//   services/core/story-docs/<id>.json   import line and the manifest stories (snippet, summary)
//   index.json                  every story with its tags and export name (also the !manifest ones)
import { existsSync, readFileSync } from 'node:fs';
import { join, posix, relative, resolve, sep } from 'node:path';

/** Thrown when Storybook's output does not have a field this module depends on. */
export class StorybookSchemaError extends Error {
  /** @param {string} message */
  constructor(message) {
    super(
      `${message}\n` +
        "Storybook's manifest schema is not a public API, so a Storybook upgrade may have changed it. " +
        'Fix the reader in tools/build/storybook-read.mjs (the only module that reads it).',
    );
    this.name = 'StorybookSchemaError';
  }
}

/**
 * Read a required field.
 * @param {any} obj
 * @param {string} path dotted path, e.g. "reactComponentMeta.props"
 * @param {string} where file (and entry) for the error message
 */
function need(obj, path, where) {
  let cur = obj;
  for (const key of path.split('.')) {
    if (cur === null || typeof cur !== 'object' || !(key in cur)) {
      throw new StorybookSchemaError(`Missing field "${path}" in ${where}.`);
    }
    cur = cur[key];
  }
  return cur;
}

const decodePointer = (s) => s.replace(/~1/g, '/').replace(/~0/g, '~');

/**
 * A built Storybook folder and the manifest files in it.
 * @param {string} dir built Storybook (storybook-static or a restricted build)
 */
export function openStorybook(dir) {
  const root = resolve(dir);
  const componentsPath = join(root, 'manifests', 'components.json');
  if (!existsSync(componentsPath)) {
    throw new Error(
      `No Storybook manifest at ${componentsPath}.\n` +
        'Build Storybook first (npm run build:storybook, or a restricted build with MAGIK_SB_ONLY), ' +
        'and point the builder at it with --storybook <dir> or MAGIK_STORYBOOK_STATIC.',
    );
  }
  /** @type {Map<string, any>} */
  const cache = new Map();
  /** @param {string} rel path relative to the Storybook root, posix */
  const readJson = (rel) => {
    if (!cache.has(rel)) {
      const file = resolve(root, rel);
      if (!file.startsWith(root + sep)) throw new Error(`Manifest path outside ${root}: ${rel}`);
      if (!existsSync(file)) throw new StorybookSchemaError(`Referenced file ${rel} does not exist.`);
      cache.set(rel, JSON.parse(readFileSync(file, 'utf8')));
    }
    return cache.get(rel);
  };

  /**
   * Follow a `$ref` written relative to `fromRel` ("../services/core/docgen/x.json#/components/x").
   * @param {string} ref
   * @param {string} fromRel posix path of the file that holds the ref
   */
  const follow = (ref, fromRel) => {
    const [filePart, pointer = ''] = ref.split('#');
    const rel = posix.normalize(posix.join(posix.dirname(fromRel), filePart));
    let cur = readJson(rel);
    for (const key of pointer.split('/').filter(Boolean).map(decodePointer)) {
      if (cur === null || typeof cur !== 'object' || !(key in cur)) {
        throw new StorybookSchemaError(`$ref ${ref} (from ${fromRel}) points at a missing key "${key}".`);
      }
      cur = cur[key];
    }
    return { value: cur, file: rel };
  };

  const componentsIndex = readJson('manifests/components.json');
  if (need(componentsIndex, 'v', 'manifests/components.json') !== 1) {
    throw new StorybookSchemaError(`manifests/components.json has v=${componentsIndex.v}; this reader knows v=1.`);
  }
  const hasDocs = existsSync(join(root, 'manifests', 'docs.json'));
  const docsIndex = hasDocs ? readJson('manifests/docs.json') : { v: 1, docs: {} };
  const storyIndex = existsSync(join(root, 'index.json')) ? readJson('index.json') : null;
  if (!storyIndex) throw new StorybookSchemaError('index.json is missing from the built Storybook.');
  const entries = need(storyIndex, 'entries', 'index.json');

  return {
    root,

    /** Component entries, resolved: docgen + stories + story tags from index.json. */
    components() {
      const list = need(componentsIndex, 'components', 'manifests/components.json');
      return Object.values(list).map((row) => {
        const where = `manifests/components.json (${row?.id ?? '?'})`;
        const id = need(row, 'id', where);
        const name = need(row, 'name', where);
        if (row.error) {
          return { id, name, error: { name: row.error.name, message: row.error.message } };
        }
        const docgenRef = need(row, 'docgen.$ref', where);
        const docgen = follow(docgenRef, 'manifests/components.json');
        const dg = docgen.value;
        const dgWhere = `${docgen.file} (${id})`;
        if (dg.error) return { id, name, error: { name: dg.error.name, message: dg.error.message } };
        const meta = need(dg, 'reactComponentMeta', dgWhere);
        const props = need(meta, 'props', `${dgWhere} reactComponentMeta`);

        let storyDocs = { import: undefined, stories: {} };
        if (row.stories?.$ref) {
          const sd = follow(row.stories.$ref, 'manifests/components.json');
          storyDocs = {
            import: sd.value.import,
            stories: need(sd.value, 'stories', `${sd.file} (${id})`),
          };
        }
        const storyRows = Object.values(storyDocs.stories).map((s) => {
          const sWhere = `story-docs of ${id}`;
          return {
            id: need(s, 'id', sWhere),
            name: need(s, 'name', sWhere),
            summary: s.summary,
            description: s.description,
            snippet: s.snippet,
            error: s.error ? { name: s.error.name, message: s.error.message } : undefined,
          };
        });

        // every story of this component in index.json (manifest or not), in index order
        const prefix = `${id}--`;
        const indexStories = Object.values(entries)
          .filter((e) => e.type === 'story' && typeof e.id === 'string' && e.id.startsWith(prefix))
          .map((e) => ({
            id: e.id,
            name: need(e, 'name', `index.json (${e.id})`),
            exportName: need(e, 'exportName', `index.json (${e.id})`),
            tags: need(e, 'tags', `index.json (${e.id})`),
            importPath: need(e, 'importPath', `index.json (${e.id})`),
            componentPath: e.componentPath,
          }));

        const subcomponents = Object.values(dg.subcomponents ?? {}).map((sc) => {
          const scWhere = `${dgWhere} subcomponent ${sc?.name ?? '?'}`;
          return {
            name: need(sc, 'name', scWhere),
            path: sc.path,
            summary: sc.summary,
            description: sc.description,
            import: sc.import,
            jsDocTags: sc.jsDocTags ?? {},
            props: need(sc, 'reactComponentMeta.props', scWhere),
          };
        });

        return {
          id,
          name,
          summary: row.summary ?? dg.summary,
          description: row.description ?? dg.description,
          storiesPath: dg.path, // ./src/components/X/X.stories.tsx
          componentPath: meta.filePath, // src/components/X/X.tsx
          jsDocTags: dg.jsDocTags ?? {},
          import: storyDocs.import,
          props,
          subcomponents,
          manifestStories: storyRows,
          indexStories,
        };
      });
    },

    /** Stand-alone MDX docs (title, summary). */
    docs() {
      const list = docsIndex.docs ?? {};
      return Object.values(list).map((d) => ({
        id: need(d, 'id', 'manifests/docs.json'),
        title: d.title ?? d.name,
        summary: d.summary,
      }));
    },

    /**
     * Every file the static docs MCP needs: the two index files and every `$ref` target, followed
     * transitively. Paths are posix, relative to the Storybook root.
     */
    manifestFiles() {
      const files = new Set(['manifests/components.json']);
      if (hasDocs) files.add('manifests/docs.json');
      const queue = [...files];
      while (queue.length) {
        const rel = queue.shift();
        const json = readJson(rel);
        const walk = (node) => {
          if (Array.isArray(node)) node.forEach(walk);
          else if (node && typeof node === 'object') {
            for (const [k, v] of Object.entries(node)) {
              if (k === '$ref' && typeof v === 'string') {
                const target = posix.normalize(posix.join(posix.dirname(rel), v.split('#')[0]));
                if (!files.has(target)) {
                  files.add(target);
                  queue.push(target);
                }
              } else walk(v);
            }
          }
        };
        walk(json);
      }
      return [...files].sort();
    },

    /** @param {string} rel */
    readText(rel) {
      return readFileSync(resolve(root, rel), 'utf8');
    },
  };
}

/** Posix path of `file` relative to `root`. */
export const relPosix = (root, file) => relative(root, file).split(sep).join('/');
