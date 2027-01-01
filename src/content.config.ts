import { defineCollection } from 'astro:content';
import type { SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Fields shared by every entry across the site.
const baseSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  // 'year' when only the year is known; the box then shows e.g. "2025".
  datePrecision: z.enum(['month', 'year']).default('month'),
  // Optional: recipes skip it. Used on boxes and as the page's meta description.
  summary: z.string().optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
});

// Article-style entries: Engineering, Product (Builds/Writing), Music, Personal.
// `link` is an optional bottom-of-box CTA — e.g. { label: "View on GitHub", url: "https://…" }
// overriding the default "View more" link to the entry's own page.
const postSchema = ({ image }: SchemaContext) =>
  baseSchema.extend({
    heroImage: image().optional(),
    heroImageAlt: z.string().optional(),
    // Groups entries under a heading on pages that use sections (e.g. Personal → "Recipes").
    section: z.string().optional(),
    // Small square logo shown beside the title, e.g. for a company.
    logo: image().optional(),
    logoAlt: z.string().optional(),
    // Small animated illustration at the top of the box (see ProjectVisual.astro).
    visual: z.enum(['rota', 'fish', 'waveform', 'planner']).optional(),
    link: z
      .object({
        label: z.string(),
        url: z.string(),
      })
      .optional(),
  });

// Food entries are photo-led rather than article-led; body text is an optional recipe.
const foodSchema = ({ image }: SchemaContext) =>
  baseSchema.extend({
    photos: z
      .array(
        z.object({
          src: image(),
          alt: z.string(),
        })
      )
      .min(1),
  });

const postCollection = (dir: string) =>
  defineCollection({
    loader: glob({ pattern: '**/*.md', base: `./src/content/${dir}` }),
    schema: postSchema,
  });

export const collections = {
  engineering: postCollection('engineering'),
  'product-builds': postCollection('product-builds'),
  'product-writing': postCollection('product-writing'),
  music: postCollection('music'),
  personal: postCollection('personal'),
  food: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/food' }),
    schema: foodSchema,
  }),
};
