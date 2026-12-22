export function firstImage(body: string | undefined): string | undefined {
  return allImages(body)[0]?.src;
}

export function allImages(
  body: string | undefined,
): { src: string; alt: string }[] {
  if (!body) return [];
  return [...body.matchAll(/!\[([^\]]*)]\(([^)\s]+)\)/g)].map((match) => ({
    alt: match[1],
    src: match[2],
  }));
}

export function titleCase(value: string): string {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) =>
      part.toLowerCase() === 'ai'
        ? 'AI'
        : part.charAt(0).toUpperCase() + part.slice(1),
    )
    .join(' ');
}
