# HEAL design system: master rules (v0.1 draft)

The single source of truth for how every HEAL screen looks: the public website, the patient app, and the doctor, hospital, pharmacy, lab, HMO, emergency and admin apps.

- **Code:** `web/src/styles/heal.css` (tokens and components), used by the React app in `web/`
- **Living reference:** `web/src/pages/DesignSystem.tsx` (served at `/design-system`)
- **Page overrides:** put screen-specific exceptions in `design-system/heal/pages/<screen>.md`. They win over this file; otherwise this file applies.

## Direction

Calm, light and precise, in the style of modern health dashboards: a warm off-white page, white cards with faint borders, large medium-weight headings, one accent colour and one dark element. Drawn from patterns common to professional healthcare products, adapted for low-data Nigerian phones. No single design was copied.

## Principles

1. **Calm before clever.** No decoration that doesn't carry meaning.
2. **Colour means something.** Blue = you can act on it. Beige = needs attention. Red = emergency or danger only.
3. **The product is the picture.** Show real HEAL parts (ID card, consent request, prescription status), not stock photos or illustrations.
4. **Light on data.** One 20 KB font, no photos of people, no animation libraries, no third-party requests.

## Colour tokens

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--navy` | `#0F1B3D` | Body text, primary button, HEAL ID card, app bars | 16.9:1 on white |
| `--blue` | `#2346C5` | Links, selected/active items, focus ring, confirm buttons inside cards | 7.6:1 on white |
| `--sand` | `#F3EAD2` | Attention: allergies, pending, counts, highlights | text `#6B500F` 6.3:1 |
| `--surface` | `#FFFFFF` | Cards, panels, inputs | |
| `--bg` | `#F7F5EF` | Page background | |
| `--ink-2` / `--ink-3` | `#475069` / `#5F6780` | Secondary text / captions | 8.0:1 / 5.6:1 |
| `--ok` | `#1D6B45` on `#E6F3EC` | Ready, verified, approved | 5.7:1 |
| `--danger` | `#B3261E` on `#FBEAEA` | Emergency, drug clashes, errors | 5.6:1 |
| `--line` | `#E6E1D4` | Decorative dividers and card borders | |
| `--line-strong` | `#8E8879` | Input borders (meets 3:1 for controls) | 3.5:1 |

Rules:
- Never put raw hex values in components; use the tokens.
- Status is always a word plus colour, never colour alone.
- Red never decorates. If it's red, something is urgent.
- Classic royal blue (`#4169E1`) is too light for text on white (4.9:1 is borderline for small text and fails on beige); use `--blue`.

## Type

- **Font:** Figtree (variable, 400–700), self-hosted at `web/public/fonts/figtree-latin.woff2`. Fallback: system UI fonts. Never load from Google Fonts.
- **Scale:** display 56 (500), h1 40 (500), h2 28 (500), h3 20 (600), body 16 (400, line-height 1.55), small 14, caption 13. Nothing under 12px.
- Large headings use medium weight and tight letter-spacing (-0.02 to -0.035em). Bold is for short labels and names.
- Numbers in stats and tables use tabular figures (`.num`).

## Space and shape

- 4px base: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96.
- Public pages: generous (sections 64–96px apart). Provider apps: compact (16–24px gaps).
- Corners: inputs 8px, buttons 10px, cards 14px, hero panels and phone frames 20px. Fully rounded only for status labels and avatars.
- Depth: borders first. Shadows only for things that float (popovers, the hero's sample cards).

## Components

| Component | Class | Notes |
|---|---|---|
| Buttons | `.btn` + `-primary` (navy), `-accent` (blue), `-secondary` (outline), `-ghost`, `-danger` | 48px tall; `.btn-sm` 40px for dense desktop tables only. One primary button per screen. |
| Status label | `.badge` + `-ok`, `-warn`, `-info`, `-danger` | Dot plus word. |
| Field | `.field` > `label` + `.input` + `.hint` / `.error` | Visible label always; error sits under the field. |
| Card | `.card`, `.card-sm`, `.card-head` | White, 1px `--line` border. |
| Stat card | `.stat` with `.stat-label`, `.stat-value`, `.stat-note`, `.stat-icon` | Rows of 3–4 at the top of provider screens. |
| Alert | `.alert`, `-warn`, `-danger` | Icon, bold title, one line of detail. |
| Avatar | `.avatar` (+ `-sm`, `.is-blue`, `.is-navy`) | Initials only; no photos. |
| Person row | `.person` > `.avatar` + `.person-name` + `.person-meta` | Patients, staff, facilities. |
| List / table | `.list`, `.table-wrap` > `.table` | Tables scroll inside their own box on small screens. |
| Segmented filter | `.segmented` with `aria-pressed` buttons | |
| HEAL ID card | `.id-card` | The one signature navy element, the same on website, app and printed card. |
| App shell (desktop) | `.app` > `.app-side` + `.app-main` > `.app-bar` + `.app-content` | Side menu collapses below 900px. |
| App shell (phone) | `.m-app`, `.m-top`, `.m-content`, `.date-strip`, `.bottom-nav` | Bottom bar, at most 4 tabs. |

## Patterns

- **Provider "Today" screens:** greeting and date, one primary action, 4 stat cards, then the work queue (table) with a side column for "needs your review" and alerts.
- **Patient home:** HEAL ID card, then "Needs you" (consent requests first), then upcoming visits and medicines.
- **Consent requests:** Allow and Decline at equal size, so saying no is as easy as saying yes.
- **Allergies and clashes:** always shown before prescribing, as `.alert-warn` (allergy) or `.alert-danger` (clash).

## Accessibility (must pass before shipping any screen)

- Text contrast ≥ 4.5:1 (3:1 for 24px+); control borders ≥ 3:1.
- Tap targets ≥ 48px on touch screens; 8px between targets.
- Visible focus ring (`--focus-ring`) on every interactive element.
- Heading levels never skip.
- Sticky bars must not hide the focused element (`scroll-padding`).
- Respect `prefers-reduced-motion`.
- No horizontal page scroll at 360px.

## Don'ts

- Stock photos, 3D renders, glossy gradients, glassmorphism, neumorphism.
- Fake ratings, user counts or testimonials.
- Dark-only dashboards (a dark mode may come later as an option).
- Pill-shaped buttons, gold bars before labels, beige as wallpaper.

## Still open

- Logo (the cross mark is a placeholder) and domain.
- Dark mode for night shifts.
- Pidgin and local-language labels: test longer words in buttons and tabs.
