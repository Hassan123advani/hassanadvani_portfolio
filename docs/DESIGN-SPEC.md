# Design spec: v3 (“maroon and navy”)

All values live in [`frontend/src/styles/tokens.css`](../frontend/src/styles/tokens.css); components use only these variables.

## Principles

1. **The work comes first.** The home page opens with the name, then a list of every project. Nothing sits between them.
2. **One bold moment.** The maroon hero is the only large colour field. Everything after it is quiet: white or navy ground, hairline rules, no gradients or glows.
3. **Evidence over claims.** Skills are listed next to the projects that use them. There are no percentage bars.
4. **Motion belongs to the subject.** The hero weave is the diamond pattern of the tie in the portrait. Entrances play once, and nothing loops without a pause button.

## Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--field` | `#6b1b2d` | `#571424` | Home hero, covers for projects without a screenshot |
| `--accent` | `#7a1f35` | `#b23a55` | Primary buttons, active filter |
| `--accent-text` | `#7a1f35` | `#f4a6b6` | Links, selected project |
| `--footer` | `#131c33` | `#0b1020` | Footer (navy in both themes) |
| `--bg` / `--bg-2` | `#fbfcfe` / `#eef2f8` | `#10172a` / `#151e35` | Page, tinted sections |
| `--ink` / `--ink-2` / `--muted` | `#131c33` / `#36405a` / `#566079` | `#eef1f8` / `#c6cee0` / `#9ba7c2` | Text |

## Type

- **Archivo Variable** for everything, self-hosted through `@fontsource-variable/archivo`. Headings use the width axis (`--wide: 116`) at weight 700; body text is normal width, 17px / 1.6.
- **JetBrains Mono Variable** only for code.
- The hero name (`--fs-hero`) spans the container on wide screens and breaks into two lines on phones.
- Sentence case. No all-caps labels above headings.

## Layout

- Container 1280px, left aligned. Radius 6 to 10px. Cards only where something is truly separate (services, certificates, forms).
- **Work index** (`WorkIndex.jsx`): from 961px, a list beside a preview that follows hover and keyboard focus. Below that, cards with images; on phones the first four keep their image and the rest become rows.

## Motion

All in [`frontend/src/styles/motion.css`](../frontend/src/styles/motion.css).

| Where | What happens |
| --- | --- |
| Hero and footer background (`Weave.jsx`) | Canvas weave with a slow wave; parts around the pointer. Stops off screen and in background tabs; has a pause button |
| Hero name | Rises from its baseline while the font opens from condensed to wide |
| Page change | The new page opens through a growing diamond, as in the intro video |
| Projects page (`ProjectWall.jsx`) | Three columns of screenshots drift past each other; has a pause button |
| Section titles | Stretch out to full width on first view |
| Rows, cards, images (`Reveal.jsx`) | Rise or wipe in once |
| Work index preview | The new screenshot wipes over the previous one |
| Technology band (`TechBand.jsx`) | Two rows slide in opposite directions with the scroll position |

With `prefers-reduced-motion` everything is shown at once and the weave starts paused.

## Project data

- Projects come from the CMS. The slugs in `BUNDLED` (`frontend/src/content/data.js`) are also shown from `portfolio.json` until the CMS has them; then the CMS version wins.
- Order: level (Advanced, Intermediate, Beginner), then the order set in the admin panel.
- Covers are real screenshots, 1440 × 900, as `.jpg` with a `.webp` twin in `frontend/public/assets/projects/`. Screens that need a login or a database use sample data and say so in the alt text.
