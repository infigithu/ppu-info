import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const feedsPath = path.join(root, 'src/data/feeds.json');
const noticesDir = path.join(root, 'src/content/notices');

fs.mkdirSync(noticesDir, { recursive: true });

function decodeEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function toIsoDate(rawDate) {
  if (!rawDate) return new Date().toISOString().slice(0, 10);
  // Handle DD-MM-YYYY from ppup.ac.in
  const dmy = rawDate.match(/(\d{2})-(\d{2})-(\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  const d = new Date(rawDate);
  return Number.isNaN(d.getTime())
    ? new Date().toISOString().slice(0, 10)
    : d.toISOString().slice(0, 10);
}

function parsePpuHtml(html, baseUrl) {
  const sectionMatch = html.match(/<ul\s+class=["']notice["'][^>]*>([\s\S]*?)<\/ul>/i);
  const scope = sectionMatch ? sectionMatch[1] : html;
  const items = [];
  const liMatches = [...scope.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];

  for (const m of liMatches) {
    const li = m[1];
    const hrefMatch = li.match(/href=["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    let href = hrefMatch[1].trim();
    if (href.startsWith('/')) href = new URL(href, baseUrl).toString();
    if (!href.startsWith('http')) continue;

    // ppup.ac.in sometimes omits closing '>' on <a> before <strong>, or adds target="_blank"
    const titlePart = li.replace(/<span>[\s\S]*?<\/span>/gi, '');
    const afterHref = titlePart.replace(/^[\s\S]*?<a\b[^>]*?(?:>|\b(?=<strong))/i, '');
    const title = decodeEntities(afterHref.replace(/^(?:target=["'][^"']*["']\s*>?\s*)/i, ''));
    const dateMatch = li.match(/Updated On\s*:\s*([0-9-]{10})/i);
    const publishedAt = toIsoDate(dateMatch ? dateMatch[1] : '');

    if (title.length >= 5) {
      items.push({ title, link: href, publishedAt });
    }
  }
  return items;
}

function yamlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function loadExisting(dir) {
  const urls = new Set();
  const videoIds = new Set();
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.md') || file.startsWith('_')) continue;
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const src = raw.match(/^sourceUrl:\s*["']?([^\s"']+)["']?/m);
    if (src) urls.add(src[1]);
    const vid = raw.match(/^videoUrl:.*?([A-Za-z0-9_-]{11})["']?\s*$/m);
    if (vid) videoIds.add(vid[1]);
  }
  return { urls, videoIds };
}

// ---- YouTube channel feed (public RSS, no API key needed) ----
function parseYouTube(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
    const block = m[1];
    const get = (tag) =>
      decodeEntities(block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))?.[1] ?? '');
    return {
      id: get('yt:videoId'),
      title: get('title'),
      publishedAt: toIsoDate(get('published')),
      description: get('media:description'),
    };
  });
}

function guessCategory(text) {
  const t = text.toLowerCase();
  if (/scholarship|nsp|छात्रवृत्ति|post matric/.test(t)) return 'scholarship';
  if (/result|marksheet|cgpa|परिणाम/.test(t)) return 'result';
  if (/registration|admission|enrol|id card|नामांकन/.test(t)) return 'admission';
  if (/exam|admit card|routine|परीक्षा/.test(t)) return 'exam';
  return 'general';
}

function guessSessions(text) {
  const map = {
    '2026-30': 'ug-2026-30',
    '2025-29': 'ug-2025-29',
    '2024-28': 'ug-2024-28',
    '2023-27': 'ug-2023-27',
  };
  const semMap = { 1: 'ug-2026-30', 3: 'ug-2025-29', 5: 'ug-2024-28', 7: 'ug-2023-27' };
  const found = new Set();
  for (const [k, v] of Object.entries(map)) {
    if (
      text
        .replace(/\s|to|–/g, '-')
        .replace(/-+/g, '-')
        .includes(k)
    )
      found.add(v);
  }
  if (found.size === 0) {
    const sem = text.match(/sem(?:ester)?\s*-?\s*(\d)/i);
    if (sem && semMap[sem[1]]) found.add(semMap[sem[1]]);
  }
  return found.size ? [...found] : ['all'];
}

function cleanTitle(title) {
  // Video titles repeat keywords after "|"; keep the first part and drop emoji.
  return title
    .split('|')[0]
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/#[\p{L}\p{N}_]+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'PPU-Info-Sync/2.0' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function run() {
  const config = JSON.parse(fs.readFileSync(feedsPath, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  const existing = loadExisting(noticesDir);
  let addedVideos = 0;
  let addedNotices = 0;

  for (const feed of config.feeds || []) {
    if (!feed.enabled) continue;
    try {
      const body = await fetchText(feed.url);
      const maxItems = feed.maxItems || 8;

      if (feed.type === 'youtube') {
        for (const v of parseYouTube(body).slice(0, maxItems)) {
          if (!v.id || existing.videoIds.has(v.id)) continue;
          if (/#shorts/i.test(v.title)) continue; // Shorts repeat full videos; skip them
          const title = cleanTitle(v.title) || v.title;
          const target = path.join(
            noticesDir,
            `${v.publishedAt}-video-${v.id.replace(/[^A-Za-z0-9]/g, '')}.md`,
          );
          if (fs.existsSync(target)) continue;
          const sessions = guessSessions(v.title);
          const firstLine = v.description.split(/\n|(?<=[.!?])\s/)[0]?.trim() || '';
          const summary =
            firstLine.length >= 10
              ? firstLine.slice(0, 200)
              : `${title}. Full steps explained in the video.`;
          const md = `---
title: ${yamlString(title)}
titleHi: ''
category: ${guessCategory(v.title)}
publishedAt: ${v.publishedAt}
lastVerifiedAt: ${today}
sourceUrl: 'https://ppup.ac.in/'
sourceLabel: 'PPU Official Notice'
applyUrl: ''
sessions:
${sessions.map((s) => `  - ${s}`).join('\n')}
videoUrl: 'https://www.youtube.com/watch?v=${v.id}'
summary: ${yamlString(summary)}
summaryHi: ''
isPinned: false
isAutoSynced: true
draft: true
---

Auto-created from a new YouTube video. Before publishing: add the official link, the last date, check the sessions, and write the steps.
`;
          fs.writeFileSync(target, md);
          existing.videoIds.add(v.id);
          addedVideos++;
        }
      } else if (feed.type === 'ppu-html') {
        for (const item of parsePpuHtml(body, feed.url).slice(0, maxItems)) {
          if (existing.urls.has(item.link)) continue;
          const idParam = item.link.match(/id=(\d+)/)?.[1];
          const target = path.join(
            noticesDir,
            `${item.publishedAt}-ppu-${idParam || slugify(item.title)}.md`,
          );
          if (fs.existsSync(target)) continue;
          const md = `---
title: ${yamlString(item.title)}
titleHi: ''
category: ${feed.category || 'general'}
publishedAt: ${item.publishedAt}
lastVerifiedAt: ${today}
sourceUrl: ${yamlString(item.link)}
sourceLabel: 'PPU Official Notice'
sessions:
  - all
summary: ${yamlString(`New circular on ppup.ac.in (${item.publishedAt}). Open the official link for details.`)}
summaryHi: ''
isPinned: false
isAutoSynced: true
draft: ${feed.autoPublish ? 'false' : 'true'}
---

Auto-detected from [${feed.url}](${feed.url}). Read the official PDF and add a short summary before publishing.
`;
          fs.writeFileSync(target, md);
          existing.urls.add(item.link);
          addedNotices++;
        }
      }
    } catch (err) {
      console.warn(`Feed sync warning (${feed.id}): ${err.message}`);
    }
  }

  console.log(`Sync complete: +${addedVideos} video drafts, +${addedNotices} PPU notice drafts.`);
}

run();
