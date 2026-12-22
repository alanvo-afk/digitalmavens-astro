import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WP = 'https://digitalmavens.com.au';
const CONTENT = join(ROOT, 'src', 'content');
const PUBLIC = join(ROOT, 'public');
const REPORT = join(ROOT, 'docs', 'migration-report.md');

const SERVICE_SLUGS = new Set([
  'digital-strategy',
  'web-development',
  'ecommerce-development',
  'shopify-solutions',
  'shopify-b2b',
  'digital-marketing',
  'ecommerce-audit',
  'ecommerce-copilot-program',
  'digital-marketing-copilot-program',
  'wordpress-website-performance',
  'ai-implementation',
  'ai-agent',
  'klaviyo-premium-partner',
  'gorgias-partner',
  'virtual-shopping',
  'ai-powered-tenders-pricing-portal',
  'corporate-policy-agent',
]);

const SKIP_PAGE_SLUGS = new Set([
  'ai-demo',
  'web-assistant',
  'floorplan-reader',
  'api-v1',
  'pricing-templates',
  'asset-master-list',
  'pricing-calculator',
  'test',
  'sample-page',
  'service-page',
  'tags',
]);

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  emDelimiter: '*',
});

turndown.remove(['script', 'style', 'noscript', 'svg', 'form', 'iframe']);
turndown.addRule('images', {
  filter: 'img',
  replacement(_content, node) {
    const element = /** @type {HTMLElement} */ (node);
    const src = element.getAttribute('src') ?? '';
    const alt = (element.getAttribute('alt') ?? '').replace(/[[\]]/g, '');
    if (!src) return '';
    return `![${alt}](${src})`;
  },
});

const mediaQueue = new Map();
const failures = [];
const notes = [];

function decodeEntities(value) {
  return cheerio.load(`<textarea>${value}</textarea>`)('textarea').text();
}

function yamlString(value) {
  return JSON.stringify(value ?? '');
}

function yamlList(values) {
  if (!values.length) return '[]';
  return `\n${values.map((value) => `  - ${yamlString(value)}`).join('\n')}`;
}

function isoDate(value) {
  return value ? value.slice(0, 10) : undefined;
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function excerptFrom(text, fallback) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return fallback;
  if (clean.length <= 160) return clean;
  return `${clean.slice(0, 157).replace(/\s+\S*$/, '')}...`;
}

function decodeCfEmail(hex) {
  const key = Number.parseInt(hex.slice(0, 2), 16);
  let email = '';
  for (let index = 2; index < hex.length; index += 2) {
    email += String.fromCharCode(
      Number.parseInt(hex.slice(index, index + 2), 16) ^ key,
    );
  }
  return email;
}

function rewriteUploadUrl(url) {
  try {
    const parsed = new URL(url, WP);
    if (!parsed.pathname.startsWith('/wp-content/uploads/')) {
      return url;
    }
    mediaQueue.set(parsed.pathname, `${WP}${parsed.pathname}`);
    return parsed.pathname;
  } catch {
    return url;
  }
}

function rewriteHtml(html) {
  const $ = cheerio.load(`<div id="migrate-root">${html}</div>`, null, false);
  $('[data-cfemail]').each((_, element) => {
    const hex = $(element).attr('data-cfemail');
    if (hex) $(element).replaceWith(decodeCfEmail(hex));
  });
  $('a[href*="/cdn-cgi/l/email-protection"]').each((_, element) => {
    const href = $(element).attr('href') ?? '';
    const hex = href.split('#')[1];
    if (hex) {
      const email = decodeCfEmail(hex);
      $(element).attr('href', `mailto:${email}`);
      if (
        !$(element).text().trim() ||
        $(element).text().includes('protected')
      ) {
        $(element).text(email);
      }
    }
  });
  $('img').each((_, element) => {
    const src = $(element).attr('src');
    if (src) $(element).attr('src', rewriteUploadUrl(src));
    const srcset = $(element).attr('srcset');
    if (srcset) {
      const first = srcset.split(',')[0]?.trim().split(/\s+/)[0];
      if (first) $(element).attr('src', rewriteUploadUrl(first));
    }
    $(element).removeAttr('srcset');
  });
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href') ?? '';
    if (href.includes('/wp-content/uploads/')) {
      $(element).attr('href', rewriteUploadUrl(href));
      return;
    }
    try {
      const parsed = new URL(href, WP);
      if (
        parsed.hostname.replace(/^www\./, '') === 'digitalmavens.com.au' &&
        !parsed.pathname.startsWith('/ai-demo')
      ) {
        const path = parsed.pathname.endsWith('/')
          ? parsed.pathname
          : `${parsed.pathname}/`;
        $(element).attr('href', `${path}${parsed.hash}`);
      }
    } catch {
      // Keep the original href when it is not a valid URL.
    }
  });
  return $('#migrate-root').html() ?? html;
}

function htmlToMarkdown(html) {
  const rewritten = rewriteHtml(html);
  return turndown
    .turndown(rewritten)
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractSeo(html, fallbackTitle, fallbackDescription) {
  const $ = cheerio.load(html);
  const rawTitle = $('title').first().text().trim();
  const title = decodeEntities(
    rawTitle.replace(/\s+[–|-]\s+Digital Mavens$/i, '').trim() || fallbackTitle,
  );
  const description = decodeEntities(
    $('meta[name="description"]').attr('content')?.trim() ||
      fallbackDescription,
  );
  const canonical = $('link[rel="canonical"]').attr('href') ?? undefined;
  const robots = $('meta[name="robots"]').attr('content') ?? '';
  const ogImage = $('meta[property="og:image"]').attr('content');
  if (ogImage) rewriteUploadUrl(ogImage);
  const heading = decodeEntities(
    $('main h1, main h2, h1.ct-headline')
      .filter((_, element) => $(element).text().trim() !== 'Contact')
      .first()
      .text()
      .replace(/\s+/g, ' ')
      .trim(),
  );
  return {
    title: title || fallbackTitle,
    description: description || excerptFrom(fallbackDescription, fallbackTitle),
    canonical,
    noindex: /\bnoindex\b/i.test(robots),
    heading: heading || undefined,
  };
}

function extractMainHtml(html) {
  const $ = cheerio.load(html);
  $('script, style, noscript, svg').remove();
  const main = $('main.ct-inner-content, main').first();
  if (main.length && main.text().trim()) {
    return main.html() ?? '';
  }
  const post = $(
    '.oxy-post-content, .entry-content, article .ct-section',
  ).first();
  if (post.length && post.text().trim()) {
    return post.html() ?? '';
  }
  return '';
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`${url} -> ${response.status}`);
  }
  return {
    data: await response.json(),
    totalPages: Number(response.headers.get('X-WP-TotalPages') ?? '1'),
  };
}

async function fetchAll(endpoint) {
  const items = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const url = `${WP}/wp-json/wp/v2/${endpoint}?per_page=100&page=${page}&_embed=1`;
    const result = await fetchJson(url);
    items.push(...result.data);
    totalPages = result.totalPages;
    page += 1;
  }
  return items;
}

async function fetchHtml(url) {
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(`${url} -> ${response.status}`);
  }
  return response.text();
}

async function mapPool(items, limit, worker) {
  const results = [];
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

function featuredUrl(entry) {
  return entry._embedded?.['wp:featuredmedia']?.[0]?.source_url;
}

function termSlugs(entry, taxonomy) {
  const groups = entry._embedded?.['wp:term'] ?? [];
  return groups
    .flat()
    .filter((term) => term.taxonomy === taxonomy)
    .map((term) => term.slug);
}

function inferClient(title, slug) {
  const decoded = decodeEntities(title);
  const forMatch = decoded.match(/\bfor\s+(.+)$/i);
  if (forMatch) return forMatch[1].replace(/\.$/, '').trim();
  if (/ventora/i.test(decoded) || /ventora/i.test(slug)) return 'Ventora';
  const known = decoded.match(
    /\b(Ingham'?s|Toys R Us|Babies R Us|Hobby Warehouse|Nestle Purina|Nerada Tea|Dermalogica|BizCover|BizInsure|Caroma|ADF|Single O|PETQuarters|TotalPet|Dogs Connect|Hendricks|Tulloch|GSK|Response Group|Mendoza Legal|Learn Central)\b/i,
  );
  if (known) return known[1];
  return decoded.split(/[:–|-]/)[0].trim() || slug;
}

function frontmatter(fields) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      lines.push(`${key}: ${yamlList(value)}`);
    } else if (typeof value === 'boolean' || typeof value === 'number') {
      lines.push(`${key}: ${value}`);
    } else {
      lines.push(`${key}: ${yamlString(String(value))}`);
    }
  }
  lines.push('---', '');
  return lines.join('\n');
}

async function writeEntry(collection, slug, fields, body) {
  const directory = join(CONTENT, collection);
  await mkdir(directory, { recursive: true });
  const markdown = `${frontmatter(fields)}${body.trim()}\n`;
  await writeFile(join(directory, `${slug}.mdoc`), markdown, 'utf8');
}

async function clearCollection(collection, keep = new Set()) {
  const directory = join(CONTENT, collection);
  await mkdir(directory, { recursive: true });
  const files = await readdir(directory);
  await Promise.all(
    files
      .filter((file) => file.endsWith('.mdoc') || file.endsWith('.md'))
      .filter((file) => !keep.has(file.replace(/\.(mdoc|md)$/, '')))
      .map((file) => rm(join(directory, file))),
  );
}

async function downloadMedia() {
  const entries = [...mediaQueue.entries()];
  let downloaded = 0;
  await mapPool(entries, 6, async ([pathname, url]) => {
    const destination = join(PUBLIC, pathname.replace(/^\//, ''));
    await mkdir(dirname(destination), { recursive: true });
    try {
      const response = await fetch(url);
      if (!response.ok) {
        failures.push(`Media ${url} -> ${response.status}`);
        return;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      await writeFile(destination, buffer);
      downloaded += 1;
    } catch (error) {
      failures.push(`Media ${url} -> ${error.message}`);
    }
  });
  return downloaded;
}

async function migratePages(pages) {
  const written = [];
  await mapPool(pages, 4, async (page) => {
    if (SKIP_PAGE_SLUGS.has(page.slug) || page.link.includes('/ai-demo')) {
      return;
    }

    const publicUrl = page.slug === 'home-v2' ? `${WP}/` : page.link;
    const html = await fetchHtml(publicUrl);
    const fallbackTitle = decodeEntities(page.title.rendered);
    const seo = extractSeo(html, fallbackTitle, fallbackTitle);
    const mainHtml = extractMainHtml(html);
    let body = htmlToMarkdown(mainHtml);
    const featured = featuredUrl(page);
    if (featured) {
      const local = rewriteUploadUrl(featured);
      if (!body.includes(local)) {
        body = `![${seo.heading || seo.title}](${local})\n\n${body}`.trim();
      }
    }
    if (!body) {
      body = fallbackTitle;
      notes.push(`Page ${page.slug} had no extractable body copy.`);
    }

    const collection = SERVICE_SLUGS.has(page.slug) ? 'services' : 'pages';
    const slug = page.slug === 'home-v2' ? 'home' : page.slug;
    await writeEntry(
      collection,
      slug,
      {
        title: seo.title,
        heading:
          seo.heading && seo.heading !== seo.title ? seo.heading : undefined,
        description: seo.description,
        updatedDate: isoDate(page.modified),
        draft: false,
        noindex: seo.noindex,
        canonical: seo.canonical,
      },
      body,
    );
    written.push({ collection, slug, url: publicUrl });
  });
  return written;
}

async function migratePosts(posts) {
  const written = [];
  await mapPool(posts, 4, async (post) => {
    const html = await fetchHtml(post.link);
    const fallbackTitle = decodeEntities(post.title.rendered);
    const excerpt = stripTags(post.excerpt?.rendered ?? '');
    const seo = extractSeo(html, fallbackTitle, excerpt || fallbackTitle);
    let body = htmlToMarkdown(post.content.rendered);
    const featured = featuredUrl(post);
    if (featured) {
      const local = rewriteUploadUrl(featured);
      if (!body.includes(local)) {
        body = `![${fallbackTitle}](${local})\n\n${body}`.trim();
      }
    }
    if (!body) {
      throw new Error(`Post ${post.slug} is missing body content.`);
    }
    await writeEntry(
      'posts',
      post.slug,
      {
        title: seo.title || fallbackTitle,
        heading: fallbackTitle !== seo.title ? fallbackTitle : undefined,
        description: seo.description,
        pubDate: isoDate(post.date),
        updatedDate: isoDate(post.modified),
        author: 'Digital Mavens',
        categories: termSlugs(post, 'category'),
        tags: termSlugs(post, 'post_tag'),
        draft: false,
        noindex: seo.noindex,
        canonical: seo.canonical,
      },
      body,
    );
    written.push(post.slug);
  });
  return written;
}

async function migrateProjects(projects) {
  const written = [];
  await mapPool(projects, 4, async (project) => {
    const html = await fetchHtml(project.link);
    const fallbackTitle = decodeEntities(project.title.rendered);
    const excerpt = stripTags(project.excerpt?.rendered ?? '');
    const seo = extractSeo(html, fallbackTitle, excerpt || fallbackTitle);
    let body = htmlToMarkdown(project.content.rendered);
    const featured = featuredUrl(project);
    if (featured) {
      const local = rewriteUploadUrl(featured);
      if (!body.includes(local)) {
        body = `![${fallbackTitle}](${local})\n\n${body}`.trim();
      }
    }
    if (!body) {
      throw new Error(`Project ${project.slug} is missing body content.`);
    }
    await writeEntry(
      'caseStudies',
      project.slug,
      {
        title: seo.title || fallbackTitle,
        heading: fallbackTitle !== seo.title ? fallbackTitle : undefined,
        description: seo.description,
        client: inferClient(fallbackTitle, project.slug),
        pubDate: isoDate(project.date),
        updatedDate: isoDate(project.modified),
        draft: false,
        noindex: seo.noindex,
        canonical: seo.canonical,
      },
      body,
    );
    written.push(project.slug);
  });
  return written;
}

async function migrateReviews(reviews) {
  const written = [];
  for (const review of reviews) {
    const html = await fetchHtml(review.link);
    const fallbackTitle = decodeEntities(review.title.rendered);
    const seo = extractSeo(
      html,
      fallbackTitle,
      `Client review from ${fallbackTitle}.`,
    );
    let body = htmlToMarkdown(review.content.rendered || extractMainHtml(html));
    if (!body) {
      body = `This review URL is preserved from WordPress. The live review template did not publish body copy for ${fallbackTitle}.`;
      notes.push(
        `Review ${review.slug} had empty REST and public body content.`,
      );
    }
    await writeEntry(
      'reviews',
      review.slug,
      {
        title: fallbackTitle,
        description: seo.description,
        client: fallbackTitle,
        draft: false,
        noindex: seo.noindex,
        canonical: seo.canonical,
      },
      body,
    );
    written.push(review.slug);
  }
  return written;
}

async function main() {
  console.log('Exporting WordPress collections...');
  const [pages, posts, projects, reviews] = await Promise.all([
    fetchAll('pages'),
    fetchAll('posts'),
    fetchAll('project'),
    fetchAll('review'),
  ]);

  await Promise.all([
    clearCollection('pages'),
    clearCollection('posts'),
    clearCollection('services'),
    clearCollection('caseStudies'),
    clearCollection('reviews'),
  ]);

  console.log(
    `Migrating ${pages.length} pages, ${posts.length} posts, ${projects.length} projects, ${reviews.length} reviews...`,
  );

  const migratedPages = await migratePages(pages);
  const migratedPosts = await migratePosts(posts);
  const migratedProjects = await migrateProjects(projects);
  const migratedReviews = await migrateReviews(reviews);
  const downloaded = await downloadMedia();

  const skipped = pages
    .filter(
      (page) =>
        SKIP_PAGE_SLUGS.has(page.slug) || page.link.includes('/ai-demo'),
    )
    .map((page) => page.link);

  const report = `# WordPress migration report

Generated: ${new Date().toISOString()}

## Imported

- Pages and index copy: ${migratedPages.filter((item) => item.collection === 'pages').length}
- Services: ${migratedPages.filter((item) => item.collection === 'services').length}
- Posts: ${migratedPosts.length}
- Projects: ${migratedProjects.length}
- Reviews: ${migratedReviews.length}
- Referenced media files downloaded: ${downloaded}

## Skipped

${skipped.map((url) => `- ${url}`).join('\n')}
- \`mavensai.com.au\`

## Notes

${notes.length ? notes.map((note) => `- ${note}`).join('\n') : '- None'}

## Failures

${failures.length ? failures.map((failure) => `- ${failure}`).join('\n') : '- None'}
`;

  await writeFile(REPORT, report, 'utf8');
  console.log(report);

  const { spawnSync } = await import('node:child_process');
  const cleanup = spawnSync(
    process.execPath,
    [join(ROOT, 'scripts', 'cleanup-migrated-content.mjs')],
    { stdio: 'inherit' },
  );
  if (cleanup.status !== 0) {
    throw new Error('Markdown cleanup failed.');
  }

  if (migratedPosts.length !== 64) {
    throw new Error(`Expected 64 posts, imported ${migratedPosts.length}`);
  }
  if (migratedProjects.length !== 48) {
    throw new Error(
      `Expected 48 projects, imported ${migratedProjects.length}`,
    );
  }
  if (migratedReviews.length !== 3) {
    throw new Error(`Expected 3 reviews, imported ${migratedReviews.length}`);
  }
}

await main();
