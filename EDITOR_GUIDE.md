# PPU Info — Editor Guide (no coding needed)

Everything is done at **`https://YOUR-SITE/admin/`**, on a laptop or phone. Log in with GitHub.

## Using it on your phone

1. Open `https://YOUR-SITE/admin/` in Chrome (Android) or Safari (iPhone) and log in with GitHub once.
2. Chrome: ⋮ menu → **Add to Home screen**. Safari: Share → **Add to Home Screen**.
3. You now have a **PPU Editor** icon that opens the admin like an app. You stay logged in.

Tips: turn the phone sideways for long forms; upload PDFs straight from your phone's Files / Downloads.

## The golden rule

Never publish from a WhatsApp screenshot alone. Open **ppup.ac.in**, find the real notice, and copy its link.

## Daily flow: posting an update (about 2 minutes)

When you upload a YouTube video, the site **automatically creates a draft** for it within ~6 hours (title, video and a guessed category/session are filled in). New circulars on ppup.ac.in also become drafts.

1. Open `/admin/` → **1. Updates** → filter **Drafts** (or tap **New Update** to start from scratch).
2. Fill in or check:
   - **Headline (English)** and **Headline (Hindi)**. Hindi is what most students see.
   - **Category**: Exam, Admission, Result, Scholarship or General.
   - **Which students?** Pick the session(s), e.g. "UG 2023–27 · Sem 7". Leave empty for everyone (e.g. NSP scholarship).
   - **Last date**: the site shows "X days left" by itself and lists it under upcoming last dates.
   - **Fee** (optional), e.g. ₹600.
   - **Main button link**: the portal where students fill the form / download the admit card. Leave empty to send them to the notice.
   - **Official notice link**: the ppup.ac.in notice or PDF.
   - **YouTube video**: paste your video link.
   - **Short summary**: 1–2 sentences.
   - **Steps / full details**: numbered steps work best on phones.
   - **Checked on**: today's date.
3. Turn **Draft** OFF → **Publish**. The site updates in about 1 minute.

### Sharing a file (PDF / image) with students

- **On an update:** scroll to **Files to download** → **Add** → write the button text (e.g. "Download notice PDF") → **Choose file** and pick it from your phone. Students see a download button on that update.
- **On the Important links page:** add a link, leave **Link** empty and use **Or upload a file**.
- Keep each file under 5 MB. Never upload anything with a student's personal details.

### The NEW tag

Updates published in the last 7 days get a small **NEW** tag automatically. Change the number of days in **Site settings → Show the NEW tag for how many days?**

### Pinning

Turn on **Pin to top** for the 1–3 most urgent things (an open exam form, admit card out). Unpin them after the last date passes.

## When a new semester starts

`/admin/` → **2. Links, sessions & site settings** → **Sessions students can pick**. Change the names (e.g. "UG 2026–30 · Sem 1" becomes "Sem 2"). **Never change the ID**, or old updates lose their session.

To add a new batch, add a new row, e.g. ID `ug-2027-31`, name "UG 2027–31 · Sem 1".

## Social links (YouTube, Instagram, Telegram)

`/admin/` → **2. Links, sessions & site settings** → **Site settings** → the three **Social:** fields. Paste the full link (starting with https://). Leave a field empty to hide that icon.

## Important links page

`/admin/` → **2. Links, sessions & site settings** → **Important links page**. Add, edit or reorder links. Only official websites.

## If something goes wrong

- If a publish fails, the build checks found a mistake (wrong link format, a "Checked on" date before the published date, a session ID that doesn't exist). Fix the field it names and publish again.
- To hide an update quickly, turn **Draft** back ON.

## Who does what (owner vs editor)

| Person     | Has access to                                         | Does                                                       |
| ---------- | ----------------------------------------------------- | ---------------------------------------------------------- |
| **Owner**  | GitHub repo (Admin), Cloudflare, domain, YouTube      | Adds/removes editors, pays for the domain, emergency fixes |
| **Editor** | GitHub repo (**Write** only, via a free GitHub login) | Everything in `/admin/`: updates, links, files, settings   |

- Every save is recorded with the editor's name and time (GitHub history). Any mistake can be undone by the owner.
- To add an editor: GitHub repo → Settings → Collaborators → Add people → **Write**. To remove one: same page → Remove.
- The editor never needs the Cloudflare or domain logins.
