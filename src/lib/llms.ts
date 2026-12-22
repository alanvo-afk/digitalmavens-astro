import { site } from './site';
import { absoluteUrl, postPath, projectPath, reviewPath } from './urls';

export type LlmsEntry = {
  title: string;
  path: string;
  description: string;
  body?: string;
};

function stripMarkdown(value: string): string {
  return value
    .replace(/!\[[^\]]*]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/[#*_`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function excerpt(body: string | undefined, limit = 600): string {
  const text = stripMarkdown(body ?? '');
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).trim()}…`;
}

function list(entries: LlmsEntry[]): string {
  return entries
    .map(
      (entry) =>
        `- [${entry.title}](${absoluteUrl(entry.path)}): ${entry.description}`,
    )
    .join('\n');
}

export function buildLlmsTxt(collections: {
  services: LlmsEntry[];
  projects: LlmsEntry[];
  posts: LlmsEntry[];
  reviews: LlmsEntry[];
}): string {
  return `# ${site.name}

> ${site.description} Digital Mavens is an Australian-owned ecommerce, AI, and digital strategy agency based in St Leonards, Sydney.

Digital Mavens helps organisations plan and deliver ecommerce platforms, websites, digital marketing, and practical AI. The public site is written in Australian English. Preferred citation: ${site.name} (${site.url}).

- Website: ${site.url}
- Contact: ${absoluteUrl(site.contactPath)}
- Email: ${site.publicEmail}
- Location: ${site.address}
- LinkedIn: ${site.linkedin}
- AI practice: ${site.mavensAi}

## Services

${list(collections.services)}

## Case studies

${list(collections.projects)}

## Articles

${list(collections.posts)}

## Reviews

${list(collections.reviews)}

## Optional

- [Full content index](${absoluteUrl('/llms-full.txt')}): longer summaries of services, case studies, and articles
- [Sitemap](${absoluteUrl('/sitemap-index.xml')})
- [RSS](${absoluteUrl('/rss.xml')})
`;
}

export function buildLlmsFullTxt(collections: {
  services: LlmsEntry[];
  projects: LlmsEntry[];
  posts: LlmsEntry[];
  reviews: LlmsEntry[];
}): string {
  const sections = [
    ['Services', collections.services],
    ['Case studies', collections.projects],
    ['Articles', collections.posts],
    ['Reviews', collections.reviews],
  ] as const;

  const body = sections
    .map(([heading, entries]) => {
      const items = entries
        .map((entry) => {
          const extra = excerpt(entry.body);
          return `### ${entry.title}

URL: ${absoluteUrl(entry.path)}
Summary: ${entry.description}${extra ? `\n\n${extra}` : ''}`;
        })
        .join('\n\n');
      return `## ${heading}\n\n${items}`;
    })
    .join('\n\n');

  return `# ${site.name} full content index

> Machine-readable summaries of Digital Mavens services, case studies, articles, and reviews.

${body}
`;
}

export { postPath, projectPath, reviewPath };
