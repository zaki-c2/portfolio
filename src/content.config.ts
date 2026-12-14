import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every collection has a `draft` flag.
// draft: true  -> shown in `npm run dev` only, never in the live site.
const draft = z.boolean().default(false);
const date = z.coerce.date(); // write dates as text: "2026-12-07" or "2026-12" or "2026"
const json = (folder: string) =>
  glob({ base: `./src/content/${folder}`, pattern: '**/*.json' });

// 2. Writeups / case files (Markdown)
const writeups = defineCollection({
  loader: glob({ base: './src/content/writeups', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    date,
    type: z.enum(['writeup', 'lab', 'tool']),
    domain: z.enum(['cloud', 'dfir', 'general']),
    platform: z.string(),
    tags: z.array(z.string()).default([]),
    summary: z.string(),
    tools: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft,
  }),
});

// 3. Skills: one file per group of tools
const skills = defineCollection({
  loader: json('skills'),
  schema: z.object({
    group: z.string(),
    items: z.array(z.string()).min(1),
    order: z.number().default(100), // lower number shows first
    draft,
  }),
});

// 4. Certifications
const certifications = defineCollection({
  loader: json('certifications'),
  schema: z.object({
    name: z.string(),
    issuer: z.string(),
    status: z.enum(['earned', 'in-progress']),
    date: date.optional(),
    verifyUrl: z.string().url().optional(),
    draft,
  }),
});

// 5. Stats: edit the numbers by hand and change `updated`
const stats = defineCollection({
  loader: json('stats'),
  schema: z.object({
    platform: z.string(),
    updated: date,
    profileUrl: z.string().url().optional(),
    items: z.array(z.object({ label: z.string(), value: z.union([z.string(), z.number()]) })).min(1),
    draft,
  }),
});

// 6. Museum items (badges and other small things). Images go in public/museum/
const museum = defineCollection({
  loader: json('museum'),
  schema: z.object({
    title: z.string(),
    image: z.string(), // example: "/museum/linux-fundamentals.png"
    alt: z.string().optional(),
    date: date.optional(),
    draft,
  }),
});

// 7. Roadmap
const roadmap = defineCollection({
  loader: json('roadmap'),
  schema: z.object({
    title: z.string(),
    date, // done date, or target date
    status: z.enum(['done', 'in-progress', 'planned']),
    note: z.string().optional(),
    draft,
  }),
});

// 8. CTF and competition results
const competitions = defineCollection({
  loader: json('competitions'),
  schema: z.object({
    event: z.string(),
    date,
    result: z.string().optional(),
    team: z.string().optional(),
    note: z.string().optional(),
    url: z.string().url().optional(),
    draft,
  }),
});

// 9. Volunteering and community
const community = defineCollection({
  loader: json('community'),
  schema: z.object({
    role: z.string(),
    org: z.string(),
    start: date,
    end: date.optional(), // leave out if it is still going
    description: z.string().optional(),
    url: z.string().url().optional(),
    draft,
  }),
});

// 10. Articles and research (links to work published elsewhere)
const articles = defineCollection({
  loader: json('articles'),
  schema: z.object({
    title: z.string(),
    date,
    kind: z.enum(['article', 'research']),
    venue: z.string().optional(),
    url: z.string().url(),
    summary: z.string().optional(),
    draft,
  }),
});

// 11. Education
const education = defineCollection({
  loader: json('education'),
  schema: z.object({
    school: z.string(),
    degree: z.string(),
    start: date,
    end: date.optional(), // expected or real end date
    note: z.string().optional(),
    draft,
  }),
});

// 12. Experience (fields still to be confirmed with Zaki)
const experience = defineCollection({
  loader: json('experience'),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    start: date,
    end: date.optional(),
    description: z.string().optional(),
    draft,
  }),
});

export const collections = {
  writeups, skills, certifications, stats, museum, roadmap,
  competitions, community, articles, education, experience,
};
