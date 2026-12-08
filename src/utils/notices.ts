import { getCollection, type CollectionEntry } from 'astro:content';

export type Notice = CollectionEntry<'notices'>;

/** Published notices: pinned first, then newest first. */
export async function getPublishedNotices(): Promise<Notice[]> {
  const list = await getCollection('notices', ({ data }) => !data.draft);
  return list.sort((a, b) => {
    if (a.data.isPinned !== b.data.isPinned) return a.data.isPinned ? -1 : 1;
    return b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
  });
}

/** Extracts the 11-character id from any YouTube URL form. */
export function getYouTubeId(value?: string): string | undefined {
  if (!value) return undefined;
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  const m = value.match(/(?:v=|youtu\.be\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
  return m?.[1];
}

export function sessionAttr(notice: Notice): string {
  return notice.data.sessions.join(' ');
}
