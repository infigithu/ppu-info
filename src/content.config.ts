import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const NOTICE_CATEGORIES = ['exam', 'admission', 'result', 'scholarship', 'general'] as const;

// Accepts a YouTube watch / share / shorts URL or a bare 11-character video id.
const youtubeField = z
  .string()
  .regex(
    /^(?:[A-Za-z0-9_-]{11}|https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/)|youtu\.be\/)[A-Za-z0-9_-]{11}\S*)$/,
    'Video must be a YouTube link (youtube.com/watch?v=..., youtu.be/..., shorts/...)',
  );

const notices = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/notices' }),
  schema: z.object({
    title: z.string().min(5, 'Title must be at least 5 characters'),
    titleHi: z.string().optional(),
    category: z.enum(NOTICE_CATEGORIES),
    publishedAt: z.coerce.date(),
    lastVerifiedAt: z.coerce.date(),
    sourceUrl: z
      .string()
      .url('sourceUrl must be a valid official URL (e.g. https://ppup.ac.in/...)'),
    sourceLabel: z.string().default('PPU Official Notice'),
    // Where students actually do the task (form portal, admit card page). Shown as the main button.
    applyUrl: z.string().url('applyUrl must be a valid URL').optional().or(z.literal('')),
    applyLabel: z.string().optional(),
    // Session ids from src/data/sessions.json, or "all".
    sessions: z
      .array(z.string())
      .default(['all'])
      .transform((list) => (list.length ? list : ['all'])),
    session: z.string().optional(),
    lastDate: z.preprocess(
      (v) => (v === '' || v === null ? undefined : v),
      z.coerce.date().optional(),
    ),
    fee: z.string().optional(),
    videoUrl: youtubeField.optional().or(z.literal('')),
    // Files uploaded from the admin (public/files/uploads), shown as download buttons.
    attachments: z
      .array(z.object({ label: z.string().min(1), file: z.string().min(1) }))
      .default([]),
    importantDates: z
      .array(z.object({ label: z.string().min(1), date: z.string().min(1) }))
      .default([]),
    summary: z.string().min(10, 'Summary must be at least 10 characters'),
    summaryHi: z.string().optional(),
    isPinned: z.boolean().default(false),
    isAutoSynced: z.boolean().default(false),
    isSample: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { notices };
