import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string().optional(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    seriesId: z.string().regex(/^[a-z0-9-]+$/).optional(),
    featured: z.boolean().default(false),
    related: z.array(z.string()).default([]),
    attachments: z.array(z.object({ label: z.string(), file: z.string().regex(/^\/downloads\//) })).default([]),
    revisions: z.array(z.object({ date: z.coerce.date(), note: z.string() })).default([]),
    seriesOrder: z.number().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    wordCount: z.number().optional(),
    readingMinutes: z.number().optional(),
    figureCount: z.number().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    description: z.string(),
    updatedDate: z.coerce.date().optional(),
    wordCount: z.number().optional(),
  }),
});

export const collections = { posts, pages };
