# Retro Scene 2 site — design

Date: 2026-12-19. Status: approved by the team 2026-12-19.
Builds on: `2026-12-19-monitor-shell-design.md` (the 3D room and monitor shell).

## Intent

Visitors reach the DeerHacks site by turning on an old CRT computer in a dark room (Scene 1). Once the
monitor is on (Scene 2), the site itself should feel like it belongs on that machine: warm, old,
nostalgic, so the room and the site read as one memorable experience. The look is "a desk drawer of
keepsakes from the late 90s": paper, polaroids, cassette labels, sticky notes, stickers, ticket stubs.

The team's reference is Hack the North 2026 (hand-illustrated nostalgic objects on a table). Research
(below) found almost no hackathon does warm nostalgia; DeerHacks can own it.

## Goals

- A short boot screen on power-on: "Loading into DeerHacks…", about 1 second, on the monitor's glass.
- The public pages get the retro look: home (`/`), `/schedule`, `/code`, `/privacy`.
- Home page sections, each dressed as a keepsake:
  - **Hero:** DeerHacks wordmark, the event date as a small letterspaced caps label, and the main call
    to action as a **ticket stub** ("Apply" when applications are open; otherwise the pre-register email
    form, styled as a ticket/coupon).
  - **About:** past DeerHacks moments as **polaroids** (photos from `public/photos/`), slightly tilted,
    with handwritten captions; the existing three about cards and stats as plain paper cards.
  - **Schedule teaser:** a **cassette tape** whose label lists the event's days as a track list (the
    2026 event ran three days, Fri–Sun, so don't assume two sides = two days), linking to `/schedule`.
  - **FAQ:** questions on **sticky notes** that open to show the answer.
  - **Sponsors:** logos as **stickers** on the paper, under "Past sponsors" (see Team decisions).
  - **Footer:** socials, Code of Conduct, Privacy, MLH link, and the developer credit (see constraints).
- Paper texture with soft film grain as the page background throughout.
- Works at phone size: the same pieces stacked in one column.

## Non-goals

- The dashboard, login, verify, claim, error and offline pages keep their current look. Their shared
  `Navbar` and MUI theme are not restyled.
- No new hand-drawn illustration artwork. Every keepsake is built from CSS/SVG shapes, type and the
  existing photos (see "Builder's calls").
- No content rewrite beyond what the new layout needs; content is reused from the existing sections.
- No changes to Scene 1 (the room), the monitor shell's behaviour, or its fallbacks.

## Anti-goals (would be a failure even if it works)

- Arcade, 8-bit, pixel fonts, neon, scanline-heavy "gamer" retro. The team was explicit.
- A literal Windows 95 / classic Mac OS desktop clone.
- A wide, scroll-driven scene (Hack the North's table/map) that needs a big viewport: it gets cramped
  inside the bezel and breaks on phones.
- Unreadable text: low contrast on cream paper, handwriting used for anything longer than a caption.
- A heavy page: large images or a second WebGL scene inside the monitor.

## Constraints

- **Lives inside the monitor shell.** Pages render in `.monitor-scroll`; use `var(--screen-h)` instead
  of `100vh`, `useScreen()` for the scroller, and MUI pop-ups already portal into the screen. Pages must
  also work as plain pages (fallback, no WebGL).
- **The MUI theme is dark** (`styles/theme.ts`, `mode: 'dark'`, white text). Public pages that use MUI
  components (`/schedule`'s `ScheduleGrid`, `/code`, `/privacy` Typography) on cream paper need a light
  palette there, scoped to the public layout, without changing the dashboard's theme.
- **Credit line must stay.** The current shared footer credits the developers ("✨ by Anthony Tedja &
  Shiva Mulwani" with their GitHub links). The new footer keeps it. The repo is GPL.
- **Styling stack:** Tailwind 3 (preflight off) with CSS-variable tokens, plus MUI/Emotion. No animation
  library is installed; use CSS. Don't add one.
- **Reduced motion** (`prefers-reduced-motion`): no movement beyond simple fades.
- **Accessibility:** real headings and landmarks; FAQ items are buttons with `aria-expanded`; tilts and
  stickers are decorative only; text contrast at least WCAG AA on the paper colour.
- **Performance:** images compressed (webp/avif), lazy below the fold; grain is a small tiled texture or
  SVG filter, not a large image.
- **Git:** the team handles commits; the builder leaves changes uncommitted.

## Approaches considered

1. **Restyle the celestial components in place** (`components/Celestial/*`, `CelestialLayout`): fewest
   files touched, but leaves "Celestial" names on retro components and mixes two themes during the work.
2. **New retro component set, then switch routes and delete the celestial set** (chosen). Build
   `components/Retro/` (layout, nav, footer, sections, keepsake pieces), point `/`, `/schedule`, `/code`,
   `/privacy` at it, then remove `components/Celestial/` and the celestial CSS tokens once nothing uses
   them. Clean names, one theme at a time, easy to review.
3. **Retro home page only, celestial elsewhere:** rejected; the team wants the public site to be one look.

## Decided

- **Look:** late-90s keepsake drawer. Cream paper with grain; warm ink colours; serif display type paired
  with a clean sans for body; one handwriting face, used only for short captions and sticky notes.
  Starting palette (builder may tune for contrast): paper `#F3EAD7`, ink `#2B2118`, faded red `#B5442E`,
  mustard `#D9A441`, faded teal `#3F7F7A`, kraft `#B08A5B`.
- **Moves borrowed from research:** slightly tilted cards and stickers with hard offset shadows; physical
  objects as calls to action (ticket stub); tiny letterspaced caps for dates and labels; numbered FAQ.
- **Boot screen:** cream screen, warm serif "Loading into DeerHacks…", a thin progress bar like an old
  installer. It is shown on the glass during the existing power-on glide (the site layer currently fades
  in at 0.7–1.6 s and expands at 2.0–2.9 s of a 3.0 s sequence, `TIMELINE` in
  `components/Monitor/engine/stage.ts`): the boot screen fades in with the glass, the bar fills over
  about 1 s, then it cross-fades to the page before the screen expands. Power-on does not get longer.
- **Scope of the boot screen:** only on a real power-on. Not when a page opens directly on (entry modes
  `frontPageOnly`/`remember`), not on the plain-page fallback, not on power-off.
- **Navigation:** public pages get their own retro nav (links: About, Schedule, FAQ, Sponsors, Code of
  Conduct, Privacy, and Login). The dashboard keeps `components/Shared/Navbar`.
- **Content:** reuse the existing copy, FAQ entries, sponsor logos (`public/events/`), stats and photos.
  Year-specific text (2026 dates, "making DeerHacks 2026 possible") becomes 2027 wording, with dates
  supplied by the team.

## Builder's calls

- Exact fonts (Google Fonts), within the pairing above; load them the way the project already does or
  with `next/font`.
- Exact shapes and construction of each keepsake (ticket stub, polaroid, cassette, sticky note, sticker).
- Section order and spacing on the home page, and the phone layout details.
- Which photos go in the polaroids, and their captions.
- How the light MUI palette is scoped to public pages.
- How the boot screen is wired into the power-on (a layer inside the screen during `poweringOn`, or the
  engine telling React the phase; the existing `useScreen().scene` reports the phase).
- Whether to delete the unused `public/planets/` images (14 MB, nothing references them) along with the
  celestial set.

Settled after the builder check (designer's calls, correct if wrong):

- **`Starfield` stays alive for the dashboard.** `pages/dashboard/index.tsx` and
  `pages/dashboard/workshop-qr/index.tsx` import it from `components/Celestial/`; move it to
  `components/Shared/` before deleting the celestial folder.
- **Footer switching.** `pages/_app.tsx` hides the shared MUI footer on a list of public routes
  (`celestialPages`, which also lists a non-existent `/gallery`). Update that list for the retro pages;
  the retro footer carries the developer credit itself.
- **Boot screen with reduced motion.** That power-on is only 1.25 s with the screen switching at 0.55 s,
  so there the boot text simply fades in and out with no moving bar.

## Research summary

Sites checked in the browser (screenshots in the session scratch folder, not in the repo): Poolsuite
(classic Mac desktop, tasteful), Kultika (vintage paper collage), YHack 2027 (print grain, offset shadows,
numbered FAQ), Hack the North 2026 and 2023, Hack Club (airmail/sticker motifs), Cal Hacks, nwHacks,
McHacks, DeltaHacks, TreeHacks. Excluded as gamey: Hacklytics, Hack Club Arcade, Playdate. Recurring
good moves: paper backgrounds with grain, physical objects as calls to action, tilted stickers with
offset shadows, letterspaced caps labels, serif + sans pairing. Clashes with a monitor frame: wide
scroll-driven scenes, heavy WebGL, dark neon, fixed `100vh` heroes.

## Team decisions (after the builder check)

1. **Retro coming-soon page first.** `/` keeps being a coming-soon page, rebuilt in the retro look:
   wordmark, date label, the pre-register email form as a ticket stub (same `/api/subscribe` call and
   idle/success/error states as `PreregisterForm`), a few polaroids, socials and the footer. The full
   keepsake home page (all sections above) is built too, but stays hidden until the team switches it on
   with a feature toggle following the existing `NEXT_PUBLIC_TOGGLE_*` pattern (`.env.example`,
   `FeatureToggleProvider`); the toggle's name and wiring are the builder's call. Off by default.
2. **No 2027 dates yet.** Use placeholder wording, "Winter 2027 · dates soon", in the date label and on
   the schedule tape. Keep the dates in one place so the team can swap them in later.
3. **Sponsors are labelled "Past sponsors".** Show the existing 2026 logos under that heading with a
   "Sponsor DeerHacks 2027" call to action (the builder picks the target: a mailto or the existing
   contact route). Nothing may claim they sponsor 2027.
