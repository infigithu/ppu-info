import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import site from '../data/site.json';

export const GET: APIRoute = async (context) => {
  const notices = (await getCollection('notices', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );

  return rss({
    title: `${site.name} — PPU updates (Unofficial)`,
    description: site.tagline,
    site: context.site ?? site.siteUrl,
    items: notices.map((notice) => ({
      title: notice.data.title,
      pubDate: notice.data.publishedAt,
      description: `${notice.data.summary} (Official source: ${notice.data.sourceUrl})`,
      link: `/notices/${notice.id}/`,
    })),
  });
};
