# Inventory — after redesign-v2

Every item from [INVENTORY-BEFORE.md](INVENTORY-BEFORE.md), checked on branch `redesign-v2`.
✅ = still present (restyled only) · ➕ = new · ✏️ = present, changed as noted.

## 1. Public routes

| Route | Status |
| --- | --- |
| `/`, `/about`, `/projects`, `/projects/:slug`, `/writing`, `/writing/:slug`, `/certificates`, `/github`, `/services`, `/contact`, `*` (404) | ✅ same URLs |
| `/blog`, `/blog/:slug` → `/writing…` | ✅ redirect kept |
| `/resume.pdf`, `/demos/*`, `/sitemap.xml`, `/robots.txt` | ✅ |
| `/skills` | ➕ Skills page |
| `/journey` | ➕ Journey page (education + experience) |
| `/experience` | ➕ redirects to `/journey` |
| `/resume` | ➕ Resume page with “Download CV” (uses the PDF uploaded in Admin → Profile & résumé) |
| `/assets/**/*.webp` | ➕ WebP copies; every original `.jpg/.png/.jpeg` is still served |

## 2. Admin routes

All admin routes and permissions are unchanged ✅ (dashboard, writing, posts redirect, projects, certificates,
testimonials, taxonomy, media, messages, profile & résumé, SEO, website settings, admins, activity, change password, login).
✏️ Project editor: new optional **Key features** textarea (one per line). Admin look follows the new tokens.

## 3. Sections per page

| Page | Before items present? | Changes |
| --- | --- | --- |
| Home | ✅ all: status/availability, name, tagline, intro, work / talk / résumé buttons, location + study meta, portrait, quick-facts terminal (now a code card with role, stack, learning, goal), marquee, featured work, about + stats, skills, education, intro video, certificates strip, GitHub preview, latest writing, testimonials (hidden when empty), services teaser | ✏️ hero rebuilt to the mock-up (badge, two-line gradient name, typing role, social chips, “Tech:” row). ➕ GitHub stats cards. The decorative portrait caption (“KARACHI · 2026”) became the location line under the buttons. |
| About | ✅ all sections | restyled |
| Projects | ✅ grid, category filter (now a select) | ➕ search, ➕ technology filter, URL-synced, result count |
| Project detail | ✅ all | ➕ key-features list (when filled in admin); buttons labelled “Live Demo” / “GitHub” |
| Writing / Article | ✅ all (search, categories, tags, reading time, related, TOC, share, newsletter) | restyled |
| Certificates | ✅ all | restyled |
| GitHub | ✅ all | ➕ stats cards + top-languages bar |
| Services | ✅ all | restyled; nav label now “Services” (page title unchanged) |
| Contact | ✅ all (validation, honeypot, timing trap, loading, success/error, closed state) | restyled |
| 404 | ✅ all | restyled |
| Layout | ✅ skip link, scroll progress, announcement, header, theme toggle, mobile menu, footer + footer “Back to top” | ✏️ nav order from the mock-up; Blog, Certificates, GitHub, Services, Resume under “More” (and flat in mobile menu + footer). ➕ floating back-to-top button |

## 4. Components

All before-components ✅ present. ➕ `ui/TypingText`, `content/GithubStats`, `MoreMenu` (in Header),
`BackToTop` (in PublicLayout), `content/identity.js` (roles + tech list from the brief), `lib/projects.js` (filter helper).

## 5. Express API

All endpoints ✅ unchanged. ✏️ `sitemap.xml` also lists `/skills`, `/journey`, `/resume`.

## 6. Firestore collections

All 14 collections ✅ unchanged; no field renamed or removed. ➕ optional `projects.features` (array of strings,
defaults to `[]`; existing documents need no migration).

## 7. Bundled content

`portfolio.json` ✅ untouched.

## 8. Features

All before-features ✅. ➕ typing effect, project search + tech filter, project features list, Resume page,
floating back-to-top, GitHub stats, WebP images, default OG/Twitter image, non-blocking fonts.

**Result: nothing from the before-inventory is missing.**
