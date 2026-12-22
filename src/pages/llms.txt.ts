import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildLlmsTxt, postPath, projectPath, reviewPath } from '../lib/llms';

export const prerender = true;

export const GET: APIRoute = async () => {
  const [services, projects, posts, reviews] = await Promise.all([
    getCollection('services', ({ data }) => !data.draft && !data.noindex),
    getCollection('caseStudies', ({ data }) => !data.draft && !data.noindex),
    getCollection('posts', ({ data }) => !data.draft && !data.noindex),
    getCollection('reviews', ({ data }) => !data.draft && !data.noindex),
  ]);

  const body = buildLlmsTxt({
    services: services.map((entry) => ({
      title: entry.data.title,
      path: postPath(entry.id),
      description: entry.data.description,
    })),
    projects: projects.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      path: projectPath(entry.id),
      description: entry.data.description,
    })),
    posts: posts.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      path: postPath(entry.id),
      description: entry.data.description,
    })),
    reviews: reviews.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      path: reviewPath(entry.id),
      description: entry.data.description,
    })),
  });

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
