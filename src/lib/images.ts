import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type ImageMeta = {
  width: number;
  height: number;
  webp: string;
};

export type ResolvedImage = {
  src: string;
  webp?: string;
  width?: number;
  height?: number;
};

export type CarouselImage = ResolvedImage & {
  alt: string;
};

const publicDir = join(process.cwd(), 'public');
const metaPath = join(process.cwd(), 'src', 'generated', 'image-meta.json');

let cachedMeta: Record<string, ImageMeta> | undefined;

function loadMeta(): Record<string, ImageMeta> {
  if (cachedMeta) return cachedMeta;
  if (!existsSync(metaPath)) {
    cachedMeta = {};
    return cachedMeta;
  }
  cachedMeta = JSON.parse(readFileSync(metaPath, 'utf8')) as Record<
    string,
    ImageMeta
  >;
  return cachedMeta;
}

export function resolveImage(src: string): ResolvedImage {
  if (!src.startsWith('/')) {
    return { src };
  }

  const meta = loadMeta()[src];
  const webpFromMeta = meta?.webp;
  const webpGuess = src.replace(/\.(png|jpe?g)$/i, '.webp');
  const webpCandidate = webpFromMeta ?? webpGuess;
  const webpFile = join(publicDir, webpCandidate.replace(/^\//, ''));
  const webp = existsSync(webpFile) ? webpCandidate : undefined;

  return {
    src,
    webp,
    width: meta?.width,
    height: meta?.height,
  };
}

export function preferredImageSrc(src: string): string {
  return resolveImage(src).webp ?? src;
}

export function toCarouselImage(src: string, alt: string): CarouselImage {
  return { ...resolveImage(src), alt };
}

function escapeAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderImageTag(
  src: string,
  alt: string,
  options: {
    loading?: 'lazy' | 'eager';
    fetchpriority?: 'high' | 'low' | 'auto';
    className?: string;
  } = {},
): string {
  const image = resolveImage(src);
  const loading = options.loading ?? 'lazy';
  const classAttr = options.className
    ? ` class="${escapeAttr(options.className)}"`
    : '';
  const sizeAttr = `${image.width ? ` width="${image.width}"` : ''}${
    image.height ? ` height="${image.height}"` : ''
  }`;
  const priorityAttr = options.fetchpriority
    ? ` fetchpriority="${options.fetchpriority}"`
    : '';
  const img = `<img src="${escapeAttr(image.src)}" alt="${escapeAttr(alt)}"${sizeAttr} loading="${loading}" decoding="async"${priorityAttr}${classAttr} />`;

  if (!image.webp) return img;
  return `<picture><source srcset="${escapeAttr(image.webp)}" type="image/webp" />${img}</picture>`;
}
