// Quick checks that run before every build, so a typo from the admin panel
// is caught before it reaches the live site.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];

const readJson = (rel) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${rel}: ${err.message}`);
    return null;
  }
};

const sessions = readJson('src/data/sessions.json')?.items ?? [];
const sessionIds = new Set(['all', ...sessions.map((s) => s.id)]);

// Links page
for (const group of readJson('src/data/links.json')?.groups ?? []) {
  for (const link of group.links ?? []) {
    if (link.url ? !/^https?:\/\//.test(link.url) : !link.file)
      errors.push(`links.json: "${link.en}" needs a full https:// link or an uploaded file.`);
  }
}

// Updates
const dir = path.join(root, 'src/content/notices');
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
  const rel = `src/content/notices/${file}`;
  const raw = fs.readFileSync(path.join(dir, file), 'utf8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (!fm) {
    errors.push(`${rel}: missing the --- header block.`);
    continue;
  }
  const field = (name) =>
    fm.match(new RegExp(`^${name}:\\s*["']?([^"'\\n]*)["']?\\s*$`, 'm'))?.[1]?.trim();

  const draft = field('draft') === 'true';
  const fail = (msg) => (draft ? warnings : errors).push(draft ? `${msg} (draft)` : msg);

  const published = field('publishedAt');
  const verified = field('lastVerifiedAt');
  if (published && verified && verified < published) {
    fail(`${rel}: lastVerifiedAt (${verified}) is earlier than publishedAt (${published}).`);
  }

  const source = field('sourceUrl');
  if (!source || !/^https?:\/\//.test(source)) {
    fail(`${rel}: sourceUrl must be a full https:// link.`);
  } else if (!/ppup\.ac\.in|samarth\.edu\.in|scholarships\.gov\.in|bih\.nic\.in/.test(source)) {
    warnings.push(
      `${rel}: sourceUrl (${source}) is not an official PPU/government site. Double-check it.`,
    );
  }

  const block = fm.match(/^sessions:\n((?:\s+- .*\n?)+)/m)?.[1] ?? '';
  for (const id of block
    .split('\n')
    .map((l) =>
      l
        .replace(/^\s*-\s*/, '')
        .replace(/["']/g, '')
        .trim(),
    )
    .filter(Boolean)) {
    if (!sessionIds.has(id)) {
      errors.push(
        `${rel}: session "${id}" is not in src/data/sessions.json (use one of: ${[...sessionIds].join(', ')}).`,
      );
    }
  }

  const isPinned = field('isPinned') === 'true';
  if (isPinned && !draft && field('isSample') !== 'true' && /test/i.test(field('title') ?? '')) {
    warnings.push(
      `${rel}: a pinned, published update has "test" in its title. Is it meant to be live?`,
    );
  }
}

if (warnings.length)
  console.warn('\nContent warnings:\n' + warnings.map((w) => `  - ${w}`).join('\n'));
if (errors.length) {
  console.error('\nContent check failed:\n' + errors.map((e) => `  ✖ ${e}`).join('\n'));
  process.exit(1);
}
console.log('Content check passed.');
