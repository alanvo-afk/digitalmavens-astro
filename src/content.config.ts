import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const seo = {
  title: z.string(),
  heading: z.string().optional(),
  description: z.string(),
  draft: z.boolean().default(false),
  noindex: z.boolean().default(false),
  canonical: z.url().optional(),
};

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdoc}' }),
  schema: z.object({
    ...seo,
    updatedDate: z.coerce.date().optional(),
  }),
});

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdoc}' }),
  schema: z.object({
    ...seo,
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('Digital Mavens'),
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
  }),
});

const services = defineCollection({
  loader: glob({ base: './src/content/services', pattern: '**/*.{md,mdoc}' }),
  schema: z.object({
    ...seo,
    updatedDate: z.coerce.date().optional(),
  }),
});

const caseStudies = defineCollection({
  loader: glob({
    base: './src/content/caseStudies',
    pattern: '**/*.{md,mdoc}',
  }),
  schema: z.object({
    ...seo,
    client: z.string(),
    pubDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date().optional(),
  }),
});

const reviews = defineCollection({
  loader: glob({ base: './src/content/reviews', pattern: '**/*.{md,mdoc}' }),
  schema: z.object({
    ...seo,
    client: z.string(),
    rating: z.number().min(1).max(5).optional(),
  }),
});

const team = defineCollection({
  loader: glob({ base: './src/content/team', pattern: '**/*.{md,mdoc}' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    description: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  pages,
  posts,
  services,
  caseStudies,
  reviews,
  team,
};
