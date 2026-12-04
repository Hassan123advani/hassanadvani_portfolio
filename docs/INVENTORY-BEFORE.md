# Inventory — before redesign-v2

Snapshot of everything that exists on `main` (commit `93fd272`) before the redesign.
Rule for the redesign: **nothing in this list is deleted, renamed or moved.** Each item must be present
in [INVENTORY-AFTER.md](INVENTORY-AFTER.md).

## 1. Public routes (`frontend/src/App.jsx`)

| Route | Page component | Notes |
| --- | --- | --- |
| `/` | `pages/Home.jsx` | Eager-loaded |
| `/about` | `pages/About.jsx` | |
| `/projects` | `pages/Projects.jsx` | |
| `/projects/:slug` | `pages/ProjectDetail.jsx` | |
| `/writing` | `pages/Writing.jsx` | Blog list |
| `/writing/:slug` | `pages/Article.jsx` | Blog details |
| `/blog`, `/blog/:slug` | `BlogRedirect` | Redirects to `/writing…` (old links) |
| `/certificates` | `pages/Certificates.jsx` | |
| `/github` | `pages/Github.jsx` | |
| `/services` | `pages/Services.jsx` | Nav label “Hire me” |
| `/contact` | `pages/Contact.jsx` | Supports `?type=` preselect |
| `*` | `pages/NotFound.jsx` | 404 |
| `/resume.pdf` | static file | Served directly (vercel.json rewrite exclusion) |
| `/demos/{budgetwise,coursepilot,focusflow}/` | static demos | Live demos of the 3 projects |
| `/sitemap.xml` | Express | Dynamic sitemap |
| `/robots.txt` | static | |

## 2. Admin routes (`/admin/*`, path from `VITE_ADMIN_PATH`, `frontend/src/admin/AdminApp.jsx`)

| Route | Page | Permission |
| --- | --- | --- |
| `/admin` (index) | Dashboard | – |
| `/admin/writing`, `/writing/new`, `/writing/:id` | WritingDashboard, PostEditor | blog |
| `/admin/posts`, `/posts/:id` | redirect → writing | – |
| `/admin/projects`, `/projects/new`, `/projects/:id` | Projects, ProjectEditor | projects |
| `/admin/certificates` | Certificates | certificates |
| `/admin/testimonials` | Testimonials | testimonials |
| `/admin/taxonomy` | Categories & tags | taxonomy |
| `/admin/media` | Media library (Cloudinary) | media |
| `/admin/messages` | Contact inquiries (AI reply + email delivery status, retry) | messages |
| `/admin/profile` | Profile & résumé (incl. avatar, résumé PDF, bio, socials, stats, skills, education, experience, services, learning, subjects, intro video) | profile |
| `/admin/seo` | SEO settings (defaultTitle, titleTemplate, description, keywords, siteUrl, ogImage, twitterHandle) | seo |
| `/admin/settings` | Website settings (siteTitle, footerNote, announcement, contactEnabled, blogEnabled, showGithub, showTestimonials, postsPerPage) | settings |
| `/admin/admins` | Admin accounts (create, edit role, password reset, delete) | super admin |
| `/admin/activity` | Activity log | activity |
| `/admin/account/password` | Change password | – |
| Login screen | `admin/pages/Login.jsx` (Firebase Auth) | – |

Admin dashboard features: stat cards (posts, projects, messages, media, certificates, testimonials), latest messages,
recent activity, “Import starter content”, integrations-need-credentials callout.
Writing dashboard: article views chart, most viewed, recent articles, newsletter subscribers (list / delete).

## 3. Sections per public page

- **Home**: Hero (status line, name, tagline, intro, Explore work / Let’s talk / View Résumé buttons, location +
  availability meta, portrait, terminal “console” quick-facts) · Marquee · 01 Selected work (featured projects) ·
  02 About teaser + stats · 03 Skills (SkillGroups with meters) · 04 Education timeline · Intro video section
  (EN/UR versions, captions, chapters) · 05 Certificates preview strip · 06 GitHub preview (3 repos) ·
  07 Latest writing · 08 Testimonials (hidden when empty / disabled) · 09 Services teaser.
- **About**: hero with bio, résumé button, social buttons, photo + facts (location, email, status) · Education ·
  Experience (empty-state when none) · Skills · What I’m learning · CS subjects.
- **Projects**: page hero · category filter (when >1 category) · project grid (ProjectCard).
- **Project detail**: back link, level/category, title, summary, live demo + code buttons, hero visual
  (cover / live iframe / poster), aside (tech stack, category, level), rich description, gallery + lightbox,
  prev/next pager, SEO.
- **Writing**: featured article, search, category chips, tag filter, paginated list (“load more”),
  newsletter signup, empty/error states.
- **Article**: reading progress, TOC (desktop + mobile), category badge, reading time, views, share buttons,
  image zoom, code highlighting, related articles, prev/next, newsletter, JSON-LD/OG meta.
- **Certificates**: professional certificate feature (courses list, verify credential), course certificate
  grid, lightbox.
- **GitHub**: profile card (avatar, repos, followers), language filter, sort (updated/stars/name), repo grid.
- **Services**: hero, services grid with deliverables + “Ask about this”, 4-step process.
- **Contact**: intro, email, location, social icons, ContactForm (validation, honeypot, `startedAt` timing,
  sending state, success / error, closed state when `contactEnabled=false`, project-type select).
- **404**: big 404, terminal message, back home / browse projects / report link.
- **Layout (all pages)**: skip link, scroll progress bar, announcement bar, sticky header (brand mark, nav,
  theme toggle, “Let’s talk” CTA, mobile menu), footer (CTA, name, note, email, explore links, socials,
  location, “Back to top”), page-enter animation.

## 4. Components (`frontend/src/components`)

- content: ArticleCard, CertificateCard, ContactForm, Newsletter, PostCard, ProfileBlocks (SkillGroups,
  EducationTimeline, ExperienceList, Testimonials), ProjectCard (+ ProjectVisual), ShareButtons, VideoSection
- layout: Footer, Header (+ NAV, ThemeToggle), PublicLayout (+ ScrollProgress)
- ui: Icon (+ socialIcon), Lightbox, Reveal, SectionHeading, Seo, States (PageLoader, Skeleton,
  CardSkeletons, EmptyState, ErrorState)
- admin/components: CollectionManager, ContentList, Feedback (Toast, Confirm, PageHeader, StatusBadge,
  NoAccess), Fields, MediaField, PublishBox, RichEditor (TipTap), SettingsForm
- context: ThemeContext (dark/light saved in `localStorage.theme`), SiteContext (settings with bundled fallback)
- hooks: useApi, useReveal

## 5. Express API (`backend/src`, served at `/api` via `api/index.mjs`)

Public (`/api/public`): `GET /settings`, `GET /posts`, `GET /posts/:slug`, `POST /posts/:slug/view`,
`POST /newsletter`, `GET /projects`, `GET /projects/:slug`, `GET /certificates`, `GET /testimonials`,
`GET /github`, `POST /contact`. Also `GET /api/health`, `GET /sitemap.xml`.

Admin (`/api/admin`, Firebase ID token required): `GET /me`, `POST /me/password-changed`, `GET /stats`,
`GET /messages`, `PATCH /messages/:id`, `POST /messages/:id/retry`, `DELETE /messages/:id`,
`GET|PUT /settings/:key`, `GET /activity`, `POST /import-starter`, `/admins` (GET, POST, PATCH `/:uid`,
POST `/:uid/password-reset`, DELETE `/:uid`), `/media` (POST `/sign`, POST, GET, GET `/picker/:folder`,
PATCH/DELETE `/:id`), `GET /writing/stats`, `GET /newsletter`, `DELETE /newsletter/:id`,
CRUD (GET, GET `/:id`, POST, PUT `/:id`, DELETE `/:id`) for `/posts`, `/projects`, `/certificates`,
`/testimonials`, `/categories`, `/tags`.

## 6. Firestore collections

`admins`, `activityLogs`, `settings` (docs: `profile`, `site`, `seo`), `posts`, `postViews`,
`article_analytics`, `newsletter_subscribers`, `projects`, `certificates`, `testimonials`, `categories`,
`tags`, `media`, `messages`.

## 7. Bundled content (`frontend/src/content/portfolio.json`)

Profile (name “Muhammad Hassan Advani”, headline, tagline, intro, 3 bio paragraphs, location, email,
availability, avatar `/assets/profile.jpeg`, socials GitHub/LinkedIn/Email, 3 stats, 4 skill groups,
3 education entries, 0 experience, 3 services, 4 learning items, 12 subjects, intro video EN/UR),
site + SEO settings, 3 projects (BudgetWise, CoursePilot, FocusFlow), 9 certificates.

## 8. Existing features already present

Dark/light theme toggle (localStorage), reveal-on-scroll with `prefers-reduced-motion`, scroll progress bar,
footer back-to-top, honeypot + validation on contact form (saved to Firestore `messages`), blog categories /
search / reading time / related posts, GitHub repos via API (server + browser fallback), per-page SEO
(Helmet, OG, canonical), sitemap.xml, robots.txt, lazy-loaded routes & admin bundle, lazy images.
