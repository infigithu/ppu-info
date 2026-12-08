# PPU Info — Design System ("Easy Read")

Calm, uncluttered, mobile-first. Colours come from the Rankers Riya thumbnail style (royal blue, bright yellow, alert red) on a plain white page. Font is **Lexend**, made for easy reading.

## Principles

1. **One thing per screen area.** No boxes around every item; lists are separated by thin lines.
2. **Deadline first.** The most useful fact (days left, last date) is the biggest text on a card.
3. **One main button.** Each update has one blue button to the official portal or notice.
4. **Hindi by default**, with a one-tap EN switch. Both languages live in the same page.
5. **Always unofficial.** A thin strip on top and the footer say it's not ppup.ac.in. Never use the university logo.

## Colours (`src/styles/tokens.css`)

| Role                 | Light                 | Dark                  | Used for                                    |
| -------------------- | --------------------- | --------------------- | ------------------------------------------- |
| `--primary`          | `#1546D8`             | `#7FA3FF`             | Buttons, links, active tab, category label  |
| `--tint`             | `#EAF0FF`             | `#15214A`             | Pinned card background                      |
| `--yellow`           | `#FFD60A`             | `#FFD60A`             | Highlights only: "Important" chip, logo bar |
| `--red`              | `#D91F2B`             | `#FF6B73`             | Deadlines 3 days or less                    |
| `--green`            | `#13803D`             | `#4ADE80`             | "Checked" line                              |
| `--ink`              | `#0B1638`             | `#EEF2FF`             | Text                                        |
| `--muted`            | `#56607A`             | `#A6B0CB`             | Dates, secondary text                       |
| `--line`             | `#E6E9F2`             | `#1F2A4D`             | Dividers                                    |
| `--bg` / `--surface` | `#FFFFFF` / `#F5F7FD` | `#0A1024` / `#111936` | Page / footer, soft panels                  |

Rule: yellow is a **fill** only (dark text on it), never text colour.

## Type

- Latin: **Lexend Variable** (self-hosted via `@fontsource-variable/lexend`, OFL).
- Hindi: **Noto Sans Devanagari Variable** (self-hosted, OFL). Loaded only when Hindi characters appear.
- Body 16px, weight 350, line-height 1.6 (1.7 in Hindi). Headings weight 600. Inputs 16px (no iOS zoom).

## Layout

- Phone: header + bottom tab bar (Home · Updates · Links · Search). Content in one column, 20px side padding.
- Desktop (≥ 860px): tabs move into the header; Home and update pages get a 320px side column (last dates, links, YouTube).
- Max content width 1080px; article text max 680px.

## Components (`src/components/`)

| Component        | What it is                                                               |
| ---------------- | ------------------------------------------------------------------------ |
| `SessionPicker`  | One-line "Showing updates for ▾" select. Remembered on the phone.        |
| `PinnedCard`     | Tinted card: yellow chip, title, big countdown, one blue button.         |
| `UpdateItem`     | Title + "Category · date · Last date X days left · NEW".                 |
| `NewBadge`       | Small blue "● NEW" pill for recent updates (days set in Site settings).  |
| `SearchDialog`   | Search sheet over the current page; only a tapped result navigates.      |
| `SocialLinks`    | YouTube / Instagram / Telegram icons; hidden when a link is empty.       |
| `Countdown`      | "X days left" worked out on the phone, so it is right without a rebuild. |
| `VideoEmbed`     | YouTube thumbnail that loads the real player only when tapped.           |
| `DeadlinesPanel` | Upcoming last dates, soonest first; closed ones disappear automatically. |
| `LinksPanel`     | Official links with a note and an external-link icon.                    |
| `ShareButtons`   | WhatsApp, Telegram, Copy link.                                           |

## Motion

Motion only points at something; it never decorates.

- **Where you are:** page changes cross-fade (header and tab bar stay still) and the active-tab highlight slides to the new tab. Uses browser View Transitions; browsers without them just change page.
- **What's new / urgent:** the NEW dot ripples 4 times then stops; deadlines of 3 days or less have a slowly pulsing red dot; pinned cards rise in once.
- **Feedback:** buttons shrink slightly when pressed; colours fade in 150 ms; dark/light mode cross-fades.
- Everything is switched off when the phone's "Reduce motion" setting is on.
