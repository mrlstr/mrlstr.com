import { execFileSync } from 'node:child_process';
import { access, mkdir, mkdtemp, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function withFrontmatter(content, filename) {
  if (/^(?:\uFEFF)?---\r?\n/.test(content)) return content;
  const title = content.match(/^#\s+(.+?)\s*#*\s*$/m)?.[1];
  if (!title) throw new Error(`Missing H1 in ${filename}`);
  return `---\ntitle: ${JSON.stringify(title)}\n---\n\n${content}`;
}

async function markdownFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(path));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(path);
  }
  return files;
}

export async function syncDocs() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const destination = join(root, 'src/content/docs');
  let source = resolve(root, '../mrlstr-app');
  if (process.env.MRLSTR_APP_DIR) source = resolve(process.env.MRLSTR_APP_DIR);
  let clone = Boolean(process.env.CI) && !process.env.MRLSTR_APP_DIR;
  try { await access(join(source, 'README.md')); }
  catch {
    if (process.env.MRLSTR_APP_DIR) throw new Error(`Missing app checkout: ${source}`);
    clone = true;
  }
  if (clone) {
    source = join(await mkdtemp(join(tmpdir(), 'mrlstr-docs-')), 'app');
    execFileSync('git', ['clone', '--depth', '1', 'https://github.com/mrlstr/mrlstr', source], { stdio: 'inherit' });
  }
  const docsRoot = join(source, 'docs');
  const sources = [
    ...await markdownFiles(docsRoot),
    join(source, 'README.md'),
    join(source, 'GLOSSARY.md'),
  ];
  // Read and validate every source before replacing generated files.
  const pages = await Promise.all(sources.map(async (path) => {
    const relative = path.startsWith(docsRoot + '\\') || path.startsWith(docsRoot + '/')
      ? path.slice(docsRoot.length + 1)
      : path.slice(source.length + 1).toLowerCase();
    if (relative.toLowerCase() === 'index.md') throw new Error('App docs index conflicts with the site landing page');
    return [join(destination, relative), withFrontmatter(await readFile(path, 'utf8'), path)];
  }));
  await mkdir(destination, { recursive: true });
  for (const path of await markdownFiles(destination)) await unlink(path);
  for (const [path, content] of pages) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content, 'utf8');
  }
  console.log(`Imported ${pages.length} app documentation pages from ${source}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await syncDocs();
