import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const CONTENT = join(ROOT, 'src', 'content');

function altFromPath(pathname) {
  const file = pathname.split('/').pop() ?? 'image';
  return file
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim();
}

function cleanMarkdown(markdown) {
  let body = markdown.replace(/\r\n/g, '\n');

  body = body.replace(
    /\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)\[\s*#+\s*([^\]]+?)\s*\]\(\3\)/g,
    '[![$1]($2) $4]($3)',
  );
  body = body.replace(
    /!\[\]\(([^)]+)\)/g,
    (_, src) => `![${altFromPath(src)}](${src})`,
  );
  body = body.replace(/(?<!!)\[\s*\]\(([^)]+)\)/g, '');
  body = body.replace(
    /!\[[^\]]*\]\((\/wp-content\/uploads\/[^)]+)\)/g,
    (match, src) => {
      const filePath = join(ROOT, 'public', src.replace(/^\//, ''));
      return existsSync(filePath) ? match : '';
    },
  );
  body = body.replace(/^!$/gm, '');
  body = body.replace(/^# /gm, '## ');
  body = body.replace(/\n{3,}/g, '\n\n');
  return body.trim() + '\n';
}

function splitFrontmatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error('Missing frontmatter');
  }
  return { frontmatter: match[1], body: match[2] };
}

async function cleanCollection(collection) {
  const directory = join(CONTENT, collection);
  const files = (await readdir(directory)).filter((file) =>
    file.endsWith('.mdoc'),
  );
  for (const file of files) {
    const path = join(directory, file);
    const raw = await readFile(path, 'utf8');
    const { frontmatter, body } = splitFrontmatter(raw);
    let nextBody = cleanMarkdown(body);

    if (collection === 'pages' && file === 'blog.mdoc') {
      nextBody = [
        'Digital Mavens Knowledge Hub',
        '',
        'Welcome to the Digital Mavens Blog — your go-to for insights, trends, and tips on ecommerce, digital marketing, and customer experience.',
        '',
      ].join('\n');
    }

    if (collection === 'pages' && file === 'work.mdoc') {
      const logos = [
        ...nextBody.matchAll(/!\[[^\]]*\]\((\/wp-content\/uploads\/[^)]+)\)/g),
      ]
        .slice(0, 12)
        .map((match) => match[0]);
      nextBody = [
        'Driving Success for Our Clients',
        '',
        'Over the last 18 years, we’ve brought countless marketing campaigns and digital solutions to life. Large or small. Big budget or tiny. We’re proud to have played a role in the success of our clientele. Take a look at some of our favourites below.',
        '',
        ...logos,
        '',
      ].join('\n');
    }

    if (collection === 'pages' && file === 'legal.mdoc') {
      nextBody = nextBody.replace(/^Legal\n+/, '');
    }

    if (collection === 'pages' && file === 'contact-us.mdoc') {
      nextBody = nextBody.replace(/^## Contact Us\n+/, '');
    }

    await writeFile(path, `---\n${frontmatter}\n---\n${nextBody}`, 'utf8');
  }
}

for (const collection of [
  'pages',
  'posts',
  'services',
  'caseStudies',
  'reviews',
]) {
  await cleanCollection(collection);
}

console.log('Cleaned migrated Markdown.');
