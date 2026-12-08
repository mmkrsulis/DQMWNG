# Warm Editorial redesign — design spec

Date: 2026-12-08
Status: **SUPERSEDED (2026-12-08)** — direction dihentikan operator; gaya desain diganti ke bahasa desain dapo.kemendikdasmen.go.id (`assets/dapo-design.css`). Dokumen dipertahankan sebagai arsip keputusan.

## Goal

Replace the current teal/blue + soft-shadow visual language across all 40 slides with a
"Warm Editorial" system: cream paper, ink text, terracotta and gold accents, hard rules,
solid color blocks, and no soft shadows. The aim is to remove the generic AI-template look
without losing data legibility or the motion work already shipped.

## Decisions (from operator Q&A)

1. Direction: **A · Warm Editorial** — chosen over B (Neo-Brutal) and C (Ink & Gold).
2. Scope: **all 40 slides**, not just Slide 01.
3. Palette: **full warm** — teal and blue are replaced everywhere, including bar charts,
   progress tracks, badges, and KPI numbers. No teal kept as a "data color".
4. "Pop up" means visually prominent, **not** a click-triggered modal.
5. Motion already shipped stays.

## Palette tokens

Light theme (`html[data-theme=light]`):

| Token | Value | Role |
|---|---|---|
| `--page` | `#F4EFE4` | cream page background |
| `--paper` | `#FBF7EE` | card / panel background |
| `--ink` | `#16283B` | primary text, hard rules, dark blocks |
| `--sub` | `#6B7785` | secondary text |
| `--line` | `#C9BBA4` | hairline rules |
| `--line-strong` | `#16283B` | hard 1–2px rules |
| `--rust` | `#B44E2E` | primary accent (replaces `--teal`) |
| `--gold` | `#E9B44C` | secondary accent (replaces `--blue`) |
| `--mint` | `#F3E9D8` | replaced "mint" block → warm sand |
| `--sky` | `#E6DED0` | replaced "sky" block → warm grey |
| `--peach` | `#F6DFC6` | warm peach |
| `--lilac` | `#EADFD6` | warm lilac substitute |
| `--rose` | `#9C4329` | error / negative |
| `--purple` | `#7A4A3A` | tertiary |
| `--chart-track` | `#DDD2BF` | chart track |
| `--solid` | `#16283B` | inverted block |
| `--solid-text` | `#FBF7EE` | inverted block text |

Dark theme (`html[data-theme=dark]`) maps the same roles to dark equivalents:
`--page #12161D`, `--paper #1B212B`, `--ink #F3EFE6`, `--sub #A9A79F`,
`--line #37424F`, `--rust #E8835F`, `--gold #F0C674`, `--mint #2A2A24`,
`--sky #222B35`, `--peach #33261C`, `--lilac #2E2522`, `--rose #E5A08C`,
`--purple #C49B8B`, `--chart-track #37424F`, `--solid #F3EFE6`, `--solid-text #12161D`.

Implementation notes:
- `flat.css` declares tokens under `html[data-theme=light|dark]` (higher specificity than
  `:root`), so the override must use the same selectors and load **after** `flat.css`.
- Legacy aliases `--teal` and `--blue` must be kept but pointed at `--rust` and `--gold`
  so existing `var(--teal)` / `var(--blue)` usage recolors automatically.
- `--shadow` becomes `none` in both themes; all `box-shadow` declarations are reset to
  `none` except focus outlines and the deliberate solid offset (see below).

## Typography

- Headlines and large numbers: serif stack `Georgia, 'Times New Roman', serif` (already in
  use for `h1`/`.slide-title`; keep).
- Labels / eyebrows: uppercase, `letter-spacing: .1em`, weight 700+, ink or rust.
- Body and form controls: system sans stack for legibility.
- KPI numbers: serif, `clamp(2.2rem, 3.2vw, 3.2rem)`, weight 700, solid rust or gold —
  **no gradient text**. Gradient text is an AI tell; remove it from `.kpi-number` and
  `.ikd-official-score strong`.

## Cards, rules, elevation

- No soft shadows anywhere: reset `box-shadow: none !important` on cards, panels, popups,
  trophy, badges, and hover states.
- Cards use solid background + `border: 1px solid var(--line)` (or `var(--line-strong)` for
  emphasis), radius 0–4px. Filled blocks (ink/rust/gold) use no border.
- Hover states change background or border, never shadow or blur.
- Selected/active state may use a **solid offset block** (`box-shadow: 3px 3px 0 var(--ink)`)
  — hard edge, no blur. This is the only permitted box-shadow.
- Keyboard focus uses `outline: 2px solid var(--rust); outline-offset: 2px`.
- Decorative circles on opening-slide KPI cards become flat ring outlines in rust/gold,
  no radial gradient fill.

## Motion (unchanged)

`trophyFloat 3.2s ease-in-out infinite`, `livePulse 1.5s infinite`, `cardPopUp .4s`,
`ikdRise .65s`, and the NPSN button hover transition remain active. `prefers-reduced-motion`
continues to disable all of them.

## Approach

1. Create `assets/warm-editorial.css`, loaded last in `index.html` (after `flat.css` and
   `opening-slide.css`).
2. Redeclare the token table above under `html[data-theme=light|dark]`, including legacy
   `--teal`/`--blue` aliases.
3. Add component rules for palette, borders, radius, shadows, and the solid-offset active
   state; cover charts, progress bars, badges, and the opening-slide components.
4. Refactor `assets/opening-slide.css` to use variables instead of its hardcoded white /
   teal / blue hex values so it inherits the warm palette.
5. Regenerate `dist/` with `npm run build`.

## Scope boundaries

- No changes to data files, sync scripts, or chart data values — only their colors.
- No change to slide copy, structure, or navigation.
- No new modal/pop-up feature.
- No new dependencies.

## Risks & mitigations

- `flat.css` carries many `!important` declarations; mitigation is equal-specificity
  selectors in the later stylesheet, not escalating `!important` arms races.
- PDF/print path embeds styles from `dist/`; regenerate the build after CSS changes.
- Dark theme contrast: verify with computed styles in the browser for both themes.

## Acceptance criteria

- All 40 slides use cream/ink/rust/gold; no teal or blue remains in computed styles.
- No soft `box-shadow` exists on any element (except the 3px solid offset active state).
- `trophyFloat`, `livePulse`, `cardPopUp`, `ikdRise` still compute to their names/durations.
- Opening-slide KPI cards and NPSN card keep radius 14px / 8px input & button and the
  decorative ring, now in warm colors.
- `npm run build` succeeds; `npm test` passes 15/15; browser console has zero errors.
- Visual check in the browser on light and dark themes, Slide 01 and Slide 02.
