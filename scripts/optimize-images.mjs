import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const uploads = join(root, 'public', 'wp-content', 'uploads');
const metaFile = join(root, 'src', 'generated', 'image-meta.json');
const raster = new Set(['.png', '.jpg', '.jpeg']);
const maxWidth = 1920;

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(path)));
    } else {
      files.push(path);
    }
  }
  return files;
}

function publicPath(file) {
  return `/${relative(join(root, 'public'), file).replaceAll('\\', '/')}`;
}

async function optimizeFile(file, meta) {
  const extension = extname(file).toLowerCase();
  if (!raster.has(extension)) return { converted: 0, skipped: 1 };

  const sourceStat = await stat(file);
  const image = sharp(file, { failOn: 'none' });
  const info = await image.metadata();
  const width = info.width ?? 0;
  const height = info.height ?? 0;
  const webpFile = file.replace(/\.(png|jpe?g)$/i, '.webp');
  const webpPublic = publicPath(webpFile);

  let converted = 0;
  try {
    const webpStat = await stat(webpFile);
    if (webpStat.mtimeMs < sourceStat.mtimeMs) {
      throw new Error('stale');
    }
  } catch {
    let pipeline = sharp(file, { failOn: 'none' }).rotate();
    if (width > maxWidth) {
      pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true });
    }
    await pipeline.webp({ quality: 78, effort: 4 }).toFile(webpFile);
    converted = 1;
  }

  const output = await sharp(webpFile).metadata();
  meta[publicPath(file)] = {
    width: output.width ?? width,
    height: output.height ?? height,
    webp: webpPublic,
  };
  return { converted, skipped: converted ? 0 : 1 };
}

const files = await walk(uploads);
const meta = {};
let converted = 0;
let skipped = 0;

for (const file of files) {
  const result = await optimizeFile(file, meta);
  converted += result.converted;
  skipped += result.skipped;
}

await mkdir(dirname(metaFile), { recursive: true });
await writeFile(metaFile, `${JSON.stringify(meta, null, 2)}\n`);
console.log(
  `Optimised images: ${converted} written, ${skipped} already current, ${Object.keys(meta).length} mapped.`,
);
