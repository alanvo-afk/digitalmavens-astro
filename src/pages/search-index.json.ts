import { getCollection } from 'astro:content';
import { postPath, projectPath, reviewPath } from '../lib/urls';

export const prerender = true;

export async function GET() {
  const [pages, posts, services, projects, reviews] = await Promise.all([
    getCollection('pages', ({ data }) => !data.draft),
    getCollection('posts', ({ data }) => !data.draft),
    getCollection('services', ({ data }) => !data.draft),
    getCollection('caseStudies', ({ data }) => !data.draft),
    getCollection('reviews', ({ data }) => !data.draft),
  ]);

  const items = [
    ...pages.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      href: entry.id === 'home' ? '/' : `/${entry.id}/`,
      description: entry.data.description,
    })),
    ...services.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      href: postPath(entry.id),
      description: entry.data.description,
    })),
    ...posts.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      href: postPath(entry.id),
      description: entry.data.description,
    })),
    ...projects.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      href: projectPath(entry.id),
      description: entry.data.description,
    })),
    ...reviews.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      href: reviewPath(entry.id),
      description: entry.data.description,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json' },
  });
}
