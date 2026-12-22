import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const roots = ['dist/client', 'dist'];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(
    () => [],
  );
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(path)));
    } else if (entry.name.endsWith('.html')) {
      files.push(path);
    }
  }
  return files;
}

function prefixInvalidIds(html) {
  return html.replace(/\sid="([0-9][^"]*)"/g, ' id="section-$1"');
}

for (const root of roots) {
  const files = await walk(root);
  for (const file of files) {
    const html = await readFile(file, 'utf8');
    const next = prefixInvalidIds(html);
    if (next !== html) {
      await writeFile(file, next, 'utf8');
    }
  }
}
