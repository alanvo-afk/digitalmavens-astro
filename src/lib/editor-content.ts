import { readdir, readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const contentRoot = resolve(process.cwd(), 'src/content');
const allowedCollections = new Set([
  'pages',
  'posts',
  'services',
  'caseStudies',
  'reviews',
  'team',
]);

export type ContentFile = {
  path: string;
  collection: string;
};

export function assertContentPath(filePath: string): string {
  const normalised = filePath.replaceAll('\\', '/').replace(/^\/+/, '');
  if (
    normalised.includes('..') ||
    !normalised.startsWith('src/content/') ||
    !/\.(md|mdoc)$/.test(normalised)
  ) {
    throw new Error('Only Markdown content files can be edited.');
  }
  const collection = normalised.split('/')[2];
  if (!allowedCollections.has(collection)) {
    throw new Error('That content collection is not editable.');
  }
  return normalised;
}

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(path)));
    } else if (/\.(md|mdoc)$/.test(entry.name)) {
      files.push(path);
    }
  }
  return files;
}

export async function listContentFiles(): Promise<ContentFile[]> {
  const files = await walk(contentRoot);
  return files
    .map((file) => {
      const path = relative(process.cwd(), file).replaceAll('\\', '/');
      return { path, collection: path.split('/')[2] ?? '' };
    })
    .filter((file) => allowedCollections.has(file.collection))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export async function readContentFile(filePath: string): Promise<string> {
  const safePath = assertContentPath(filePath);
  return readFile(resolve(process.cwd(), safePath), 'utf8');
}

export function applyProposedEdit(
  current: string,
  next: string,
): { before: string; after: string } {
  if (!next.trim()) {
    throw new Error('The proposed content is empty.');
  }
  if (
    current.trimStart().startsWith('---') &&
    !next.trimStart().startsWith('---')
  ) {
    throw new Error(
      'The proposed file is missing the frontmatter. Send the full updated file.',
    );
  }
  if (
    current.trim().length > 200 &&
    next.trim().length < current.trim().length * 0.5
  ) {
    throw new Error(
      'The proposed file is much shorter than the current file. Send the full updated file.',
    );
  }
  return { before: current, after: next };
}
