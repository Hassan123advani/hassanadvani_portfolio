# Design spec — redesign v2 (“violet night”)

Taken from the supplied mock-up (`01 Home@1x.png`, 1440 × 960). All values live in
[`frontend/src/styles/tokens.css`](../frontend/src/styles/tokens.css); components use only these variables.

## Colour

| Token | Dark (default) | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#0b0b10` | `#f7f7fb` | Page background (near-black with a cool tint) |
| `--bg-2` | `#0f0f15` | `#efeff6` | Tinted sections |
| `--surface` / `--surface-2` | `#14141b` / `#1b1b24` | `#ffffff` / `#f1f0f8` | Cards, social chips, inputs |
| `--code-bg` | `#111117` | `#f4f3fa` | Code card |
| `--line` / `--line-2` | white 8% / 15% | ink 9% / 18% | Hairline borders |
| `--ink` / `--ink-2` / `--muted` | `#f5f5f7` / `#c9c9d1` / `#9b9ba7` | `#12121c` / `#353545` / `#5d5d6e` | Text |
| `--accent` | `#6d3df5` | `#6d28d9` | Brand violet |
| `--accent-grad` | `#7c3aed → #4f46e5` | `#6d28d9 → #4f46e5` | Primary buttons, “HA” logo, Contact pill, active filters |
| `--text-grad` | `#c084fc → #a78bfa → #818cf8` | `#9333ea → #7c3aed → #4f46e5` | Gradient words (“Advani”, `<em>` in titles) |
| `--accent-text` | `#b197fc` | `#5b21b6` | Links, badges, “Tech:” label, typing line |
| `--glow-1` / `--glow-2` | violet 35% / indigo 18% | 18% / 10% | Background glows (top-right, bottom-left) |
| `--ok` | `#6ee7b7` | `#047857` | Code strings, live dot |

Contrast: body text ≥ 7:1, muted text ≥ 6:1, white on the button gradient ≥ 5.4:1 (WCAG AA).

## Type

- **Display / headings:** Inter Tight 700 (500–800 loaded), tracking −0.02em
- **Body:** Inter 400/500/600/700, 16px / 1.65
- **Mono:** JetBrains Mono 400/500 — badge `</>`, typing role, code card, kickers
- Hero name: `clamp(3.2rem, 7vw, 5.6rem)`, line-height 1; page titles `clamp(2.6rem, 7vw, 5.4rem)`
- Loaded from Google Fonts with `display=swap`, non-blocking (preload + media swap)

## Layout

- Container 1280px + gutter `clamp(20px, 5.5vw, 80px)` (80px at 1440 as in the mock-up); header 88px (68px mobile)
- **Nav:** logo square (44px, radius 12, gradient) + name · plain text links (muted → white when active) ·
  theme toggle · gradient pill “Contact”. Extra pages sit under “More”; mobile = full-screen hamburger menu.
- **Hero:** pill badge → two-line name (second word gradient) → typing role → intro → primary pill
  “View Projects” + outline pill “Contact Me” → rounded-square social chips → “Tech:” row.
  Right column: square photo card (radius 28) above a code card (radius 18).
- Radius: pills 999px, cards 18px, large cards 28px, chips 12px. Shadows: soft deep shadow + violet glow on accent buttons.
- Spacing scale 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64. Touch targets ≥ 44px.

## Breakpoints

- **1440 desktop:** two-column hero, full nav.
- **≤1023 tablet:** hamburger menu; hero stacks, photo + code card side by side.
- **≤600 mobile:** photo and code card stack under the copy, primary/secondary buttons share a row,
  filter chips become a horizontal scroll row.

## Effects

Radial violet/indigo glows behind each page, gradient text, typing caret, reveal-on-scroll and hero rise
animations — all disabled under `prefers-reduced-motion`. Scroll progress bar and floating back-to-top use the accent gradient.
