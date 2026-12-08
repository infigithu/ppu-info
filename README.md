# PPU Info: unofficial Patliputra University student updates

> Independent, student-run site. **Not** affiliated with Patliputra University (`ppup.ac.in`).

Companion website for the **Rankers Riya** YouTube channel. Students open it from a video description or a WhatsApp forward, and get the official link, the last date, and the steps for their own semester.

## What's in v1 (kept small on purpose)

| Feature                   | What students get                                                                                                                                          |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Updates** (core)        | Exam forms, admit cards, routines, results, admissions, scholarships. Each has a summary, last date with countdown, official link button, video and steps. |
| **"Showing updates for"** | Pick your session once (e.g. UG 2023–27 · Sem 7); the phone remembers it and hides the rest. No login.                                                     |
| **Important links**       | Official portals plus every upcoming last date, soonest first.                                                                                             |

Also: search (Pagefind), Hindi/English switch (Hindi default), dark mode, WhatsApp/Telegram share, offline support, RSS feed.

Removed in the Dec 2026 redesign: jobs feed, PYQs, course directory, timetables, results tracker and academic calendar. Old URLs redirect via `public/_redirects`.

## Stack (all free)

| Part     | Choice                                      | Why                                                         |
| -------- | ------------------------------------------- | ----------------------------------------------------------- |
| Site     | **Astro 5**, static pages                   | Fast on cheap phones; almost no JavaScript                  |
| Hosting  | **Cloudflare Pages**                        | Free, unlimited bandwidth for result-day traffic            |
| Editing  | **Decap CMS** at `/admin/`                  | Phone-friendly forms; saves straight to GitHub              |
| Search   | **Pagefind**                                | Search with no server                                       |
| Fonts    | Lexend + Noto Sans Devanagari (self-hosted) | Easy reading; Hindi support                                 |
| Database | **None needed**                             | Every update is a small text file in `src/content/notices/` |

### Automatic drafts

`.github/workflows/sync-feeds.yml` runs every 6 hours (`scripts/sync-feeds.mjs`):

- **New YouTube video** on the channel → a draft update with the video, title and a guessed category/session. Uses YouTube's public RSS feed; no API key needed. Shorts are skipped.
- **New circular on ppup.ac.in** (exam and admission pages) → a draft with the official link.

Drafts never go live until an editor turns Draft off.

## Folder map

```text
src/
  content/notices/        one .md file per update (_template.md shows every field)
  data/sessions.json      sessions students can pick
  data/links.json         Important links page
  data/site.json          name, URLs, YouTube link, ads flag
  data/pages.json         About / Contact / Privacy / Disclaimer text
  components/             SessionPicker, PinnedCard, UpdateItem, Countdown, VideoEmbed, ...
  pages/                  /, /notices/, /notices/[category]/, /notices/[slug]/, /links/, /search/
  styles/                 tokens.css (colours/fonts), global.css, components.css
public/admin/config.yml   the editor's form fields
scripts/                  validate-content.mjs (runs before every build), sync-feeds.mjs
```

## Run locally

```bash
npm install
npm run dev          # http://localhost:4321 (search needs a build)
npm run build        # checks content, type-checks, builds, indexes search
npm run preview      # test the real build, including search
npm run cms          # in a second terminal: edit at http://localhost:4321/admin/ without GitHub
```

## Deploy (Cloudflare Pages + admin login)

1. Push to GitHub. In `public/admin/config.yml`, set `repo:` to your `owner/repo` and `base_url:` to your domain.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git. Build command `npm run build`, output `dist`, env `NODE_VERSION=20`.
3. GitHub → Settings → Developer settings → OAuth Apps → New. Callback URL `https://YOUR-SITE/api/callback`.
4. In Cloudflare Pages env vars add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`, then redeploy.
5. Open `https://YOUR-SITE/admin/`. Give editors **Write** access to the repo.

Daily editing steps for non-technical editors: see **EDITOR_GUIDE.md**. Colours, fonts and components: see **DESIGN.md**.
