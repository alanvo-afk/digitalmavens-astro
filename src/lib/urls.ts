export function withTrailingSlash(path: string): string {
  if (path === '/') {
    return '/';
  }

  const [pathname, hash] = path.split('#');
  if (/\.[a-z0-9]+$/i.test(pathname)) {
    return hash ? `${pathname}#${hash}` : pathname;
  }
  const normalised = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return hash ? `${normalised}#${hash}` : normalised;
}

export function absoluteUrl(
  path: string,
  site = 'https://digitalmavens.com.au',
): string {
  return new URL(withTrailingSlash(path), site).href;
}

export function postPath(slug: string): string {
  return withTrailingSlash(`/${slug}`);
}

export function projectPath(slug: string): string {
  return withTrailingSlash(`/project/${slug}`);
}

export function reviewPath(slug: string): string {
  return withTrailingSlash(`/review/${slug}`);
}
