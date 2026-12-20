# Retro Scene 2 Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the public DeerHacks pages a warm late-90s "keepsake drawer" look, add a ~1 s "Loading into DeerHacks…" boot screen to the monitor's power-on, ship a retro coming-soon home page now and a full keepsake home page behind a toggle.

**Architecture:** A new `components/Retro/` set (layout, nav, footer, keepsake pieces, home sections) replaces `components/Celestial/`. Retro colours reuse the existing Tailwind HSL tokens by redefining them under a `.retro-theme` class; MUI components on public pages get a light theme through a nested `ThemeProvider` in the retro layout. The boot screen is a layer inside `.monitor-page` (so it maps onto the CRT glass) driven by `useScreen().scene === 'poweringOn'`, timed from the existing power-on `TIMELINE`.

**Tech Stack:** Next.js 16 pages router, React 18, Tailwind 3 (preflight off), MUI 5 / Emotion, plain CSS animations, `node --test` for pure modules.

**Spec:** `docs/superpowers/specs/2026-12-19-retro-site-design.md`

## Global Constraints

- **No git writes.** The team commits. Never `git add`, `git commit`, `git stash` or switch branches. The monitor-shell work is already staged; leave the index alone so `git diff` (unstaged) shows only this plan's work.
- No new npm dependencies (no animation library). CSS only for motion.
- Not arcade/8-bit/pixel/neon/scanline retro; not a Windows 95 / Mac OS desktop clone.
- Palette (tune only for contrast): paper `#F3EAD7`, ink `#2B2118`, faded red `#B5442E`, mustard `#D9A441`, faded teal `#3F7F7A`, kraft `#B08A5B`.
- Type: a warm serif for display, Inter for body (already loaded), one handwriting face for short captions and sticky notes only. Use **Fraunces** (display) and **Caveat** (handwriting).
- Text contrast WCAG AA on the paper colour. Tilts, stickers, grain are decorative (`aria-hidden` where they are separate elements).
- `prefers-reduced-motion`: nothing moves beyond simple fades.
- Pages live inside the monitor shell: use `var(--screen-h)` not `100vh`; must also work as plain pages (fallback).
- Developer credit stays in the public footer: "✨ by Anthony Tedja & Shiva Mulwani", linking `https://github.com/anthonytedja` and `https://github.com/Multivalence`.
- Event date placeholder everywhere: `Winter 2027 · dates soon`, defined once.
- Sponsors appear only as **"Past sponsors"**, with a "Sponsor DeerHacks 2027" call to action to `mailto:mcss@utmsu.ca`.
- Dashboard, login, verify, claim, error and offline pages keep their current look; `styles/theme.ts` and `components/Shared/Navbar` are not changed.
- Checks after every task: `npm run lint` (no errors), `npm run check-types`, `npm test`. Dev server for browser checks: `.claude/launch.json` config `dev` (port 3000).

## Review Focus

1. **Coming-soon mode with anchor links:** when the full home is off, the nav shows no `#about`/`#faq`/`#schedule`/`#sponsors` links that point at nothing. Pinned by the `retroNavLinks` test in Task 1.
2. **Narrow and short screens:** at 375×812, at 844×390 (phone landscape inside the bezel) and in Scene 2's bezel, tilted pieces never cause horizontal scrolling and nothing is clipped. Checked in Tasks 2, 4, 5 and 6 browser steps (`scrollWidth === clientWidth` on `.monitor-scroll` and on `document.documentElement` for the plain page).
3. **Boot screen outside a real power-on:** it never appears on a direct-on entry, the plain-page fallback, or power-off, never intercepts clicks, and replays on a second power-on. Pinned by `bootTimeline` tests plus Task 3 browser steps.
4. **MUI on cream:** `/schedule` tabs and grid, toasts and portalled dialogs are readable on public pages, while `/dashboard` and `/login` are still the dark theme. Checked in Task 1 and Task 6 browser steps.
5. **Pre-register form:** empty, invalid, network-error and success states are announced (`aria-live`) and keyboard reachable, same validation as today. Checked in Task 4.

---

### Task 1: Retro foundation and public layout

**Files:**
- Create: `styles/retro.css`, `styles/retroTheme.ts`, `components/Retro/content.ts`, `components/Retro/content.test.mjs`, `components/Retro/RetroLayout.tsx`, `components/Retro/RetroNav.tsx`, `components/Retro/RetroFooter.tsx`
- Move: `components/Celestial/Starfield.tsx` → `components/Shared/Starfield/index.tsx` (update imports in `pages/dashboard/index.tsx`, `pages/dashboard/workshop-qr/index.tsx`, and the celestial files that still use it)
- Modify: `styles/global.css` (font `@import`), `tailwind.config.js` (fonts, palette), `pages/_app.tsx` (import `retro.css`; public-page list), `contexts/FeatureToggle/index.tsx`, `.env.example`, `pages/code/index.tsx`, `pages/privacy/index.tsx`, `pages/schedule/index.tsx`

**Interfaces:**
- Produces:
  - `components/Retro/content.ts` (import-free): `EVENT_DATE_LABEL = 'Winter 2027 · dates soon'`; `SCHEDULE_TRACKS: string[]` (placeholder, three entries, e.g. `'Day 1 · Opening & hacking'`, `'Day 2 · Workshops & hacking'`, `'Day 3 · Demos & closing'`); `RETRO_PAGES = ['/', '/schedule', '/code', '/privacy']`; `type NavLink = { label: string; href: string }`; `retroNavLinks(fullHome: boolean): NavLink[]`; `SPONSOR_CONTACT = 'mailto:mcss@utmsu.ca'`.
  - Feature toggle `fullHome: process.env.NEXT_PUBLIC_TOGGLE_FULL_HOME === 'true'` in `INITIAL_FEATURE_TOGGLES` (under TIME BASED TOGGLES), and `NEXT_PUBLIC_TOGGLE_FULL_HOME=false` in `.env.example`.
  - `RetroLayout({ children, title, showFooter = true }: { children: ReactNode; title: string; showFooter?: boolean })` — same props as `CelestialLayout`. Renders `<Head><title>{title} | DeerHacks</title></Head>`, `<main className="retro-theme ...">` with min height `var(--screen-h)`, `overflow-x-hidden`, `RetroNav`, children, `RetroFooter`; wraps everything in `<ThemeProvider theme={retroMuiTheme}>`.
  - `styles/retroTheme.ts`: `export default retroMuiTheme` = `createTheme(theme, { palette: { mode: 'light', ... } })` built from the palette above (background paper, text ink, primary faded red, secondary faded teal), keeping the base theme's component overrides that still apply.
  - `.retro-theme` in `styles/retro.css` redefines the existing token variables (`--background`, `--foreground`, `--primary`, `--primary-foreground`, `--secondary`, `--muted`, `--muted-foreground`, `--accent`, `--border`, `--card`, `--card-foreground`, `--ring`) in HSL for the palette, sets body type to Inter and headings to Fraunces, and paints the paper background with grain (tiled inline SVG `feTurbulence` noise as a data URI, low opacity, no image file). Also defines `--paper`, `--ink`, `--rust`, `--mustard`, `--teal`, `--kraft`.
  - Tailwind: `fontFamily.serif = ['Fraunces', 'serif']`, `fontFamily.hand = ['Caveat', 'cursive']`; colours `paper`, `ink`, `rust`, `mustard`, `teal`, `kraft` mapped to the CSS variables.
  - `RetroNav`: links from `retroNavLinks(toggles.fullHome)`, a Login button to `/login`, DeerHacks wordmark linking `/`; mobile: a simple disclosure menu (`button` with `aria-expanded`). Anchor links use `next/link`.
  - `RetroFooter`: socials (Instagram `https://instagram.com/deerhacks`, GitHub `https://github.com/utmmcss`, LinkedIn `https://linkedin.com/company/deerhacks` — copy the hrefs from `components/Celestial/Footer.tsx`), Code of Conduct, Privacy, MLH Guidelines (`https://mlh.io`, as in the celestial footer), the developer credit, and `DeerHacks © 2027`.

- [ ] **Step 1: Write the failing test** `components/Retro/content.test.mjs`

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { retroNavLinks, RETRO_PAGES, EVENT_DATE_LABEL } from './content.ts'

test('coming-soon nav has no in-page anchors', () =>
  assert.equal(retroNavLinks(false).some((l) => l.href.includes('#')), false))
test('full home nav links every home section', () =>
  assert.deepEqual(
    retroNavLinks(true).filter((l) => l.href.startsWith('/#')).map((l) => l.href),
    ['/#about', '/#schedule', '/#faq', '/#sponsors']))
test('both navs keep schedule, code and privacy pages', () => {
  for (const full of [false, true]) {
    const hrefs = retroNavLinks(full).map((l) => l.href)
    for (const p of ['/schedule', '/code', '/privacy']) assert.ok(hrefs.includes(p), p)
  }
})
test('public pages and date placeholder', () => {
  assert.deepEqual(RETRO_PAGES, ['/', '/schedule', '/code', '/privacy'])
  assert.equal(EVENT_DATE_LABEL, 'Winter 2027 · dates soon')
})
```

- [ ] **Step 2: Run `npm test`.** Expected: the four new tests FAIL (module not found).
- [ ] **Step 3: Implement `components/Retro/content.ts`** (import-free so `node --test` can load it). `retroNavLinks(true)` order: About `/#about`, Schedule `/#schedule`, FAQ `/#faq`, Sponsors `/#sponsors`, Schedule page `/schedule` labelled "Full schedule", Code of Conduct `/code`, Privacy `/privacy`. `retroNavLinks(false)`: Schedule `/schedule`, Code of Conduct `/code`, Privacy `/privacy`.
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Add fonts, tokens, Tailwind entries, `retro.css`, `retroTheme.ts`, the toggle and `.env.example` line.** Add Fraunces (opsz, 400–700) and Caveat (400–600) to the existing Google Fonts `@import` in `styles/global.css`; import `../styles/retro.css` in `pages/_app.tsx` after `global.css`.
- [ ] **Step 6: Move `Starfield`** to `components/Shared/Starfield/index.tsx` and update every import (`grep -rn "Celestial/Starfield"` must return nothing afterwards).
- [ ] **Step 7: Build `RetroLayout`, `RetroNav`, `RetroFooter`.** In `pages/_app.tsx` replace `celestialPages` with `RETRO_PAGES` from `content.ts` (rename variables accordingly; the shared MUI footer stays hidden on those routes).
- [ ] **Step 8: Switch `/code`, `/privacy`, `/schedule` to `RetroLayout`.** Restyle their local cards (e.g. `SectionCard` in `/code`, which uses the dark `glass-card` class) as paper cards using the retro tokens. Do not edit `components/Shared/ScheduleGrid`; it must read correctly through the light MUI theme alone.
- [ ] **Step 9: Checks.** `npm run lint`, `npm run check-types`, `npm test` all exit 0.
- [ ] **Step 10: Browser check** (dev server, built-in browser at 1280×800 and 375×812, power the monitor on): `/code`, `/privacy`, `/schedule` show paper background, ink text, Fraunces headings; nav shows no `#` links (toggle off); footer shows the credit; `/schedule`'s "coming soon" state and tabs are readable; `/dashboard` (or `/login`) still dark. Record evidence in the ledger.
- [ ] **Step 11: Leave uncommitted.** Record changed and new files in the ledger.

### Task 2: Keepsake pieces

**Files:**
- Create: `components/Retro/keepsakes/Polaroid.tsx`, `TicketStub.tsx`, `Cassette.tsx`, `StickyNote.tsx`, `Sticker.tsx`, `PaperCard.tsx`, `components/Retro/keepsakes/index.ts`, `pages/dev/retro-kit.tsx`
- Modify: `styles/retro.css` (keepsake styles, if not done with Tailwind)

**Interfaces:**
- Consumes: Task 1 tokens, Tailwind colours and fonts.
- Produces (all default-exported and re-exported from `keepsakes/index.ts`):
  - `Polaroid({ src, alt, caption, tilt = 0 }: { src: string; alt: string; caption?: string; tilt?: number })` — `next/image` photo in a white frame with a thicker bottom, Caveat caption, rotation `tilt` degrees.
  - `TicketStub({ label, children, tilt = 0 }: { label: string; children: ReactNode; tilt?: number })` — a ticket with a perforated edge and a small letterspaced caps `label`; `children` is its body (a button, a link or a form).
  - `Cassette({ title, tracks, href }: { title: string; tracks: string[]; href: string })` — cassette shell with two reels and a paper label listing `tracks`; the whole tape is a `next/link` to `href` with an accessible name including `title`.
  - `StickyNote({ question, children, color = 'mustard', index }: { question: string; children: ReactNode; color?: 'mustard' | 'teal' | 'rust' | 'paper'; index: number })` — a disclosure: `button` with `aria-expanded` and `aria-controls` showing `index` (two digits, "01") and `question`; the answer region shows `children` when open. Question text in the body font, not Caveat (readability); Caveat only for the number.
  - `Sticker({ children, tilt = 0 }: { children: ReactNode; tilt?: number })` — die-cut sticker look (white outline, soft shadow) around a logo or text.
  - `PaperCard({ children, tilt = 0, className }: { children: ReactNode; tilt?: number; className?: string })` — paper card with a hard offset shadow (ink colour).
  - Tilts are static CSS rotations and stay under reduced motion; only hover lifts and transitions are removed there.
- `pages/dev/retro-kit.tsx`: dev-only showcase of every piece in each variant, inside `RetroLayout`; `getStaticProps` returns `{ notFound: true }` in production (copy the pattern from `pages/dev/monitor-check.tsx`).

- [ ] **Step 1: Build the six pieces and `index.ts`.**
- [ ] **Step 2: Build `pages/dev/retro-kit.tsx`.**
- [ ] **Step 3: Checks.** lint, check-types, test exit 0.
- [ ] **Step 4: Browser check** `/dev/retro-kit` at 1280×800, 375×812 and 844×390, in Scene 2 and as a plain page (`localStorage` untouched; use the bezel power button): each piece renders; StickyNote opens/closes with mouse, Enter and Space and `aria-expanded` flips; Cassette is one focusable link; no horizontal scroll (`.monitor-scroll` `scrollWidth === clientWidth`); contrast of StickyNote text on each colour is AA (compute from the hex values and record the ratios).
- [ ] **Step 5: Leave uncommitted;** update the ledger.

### Task 3: Boot screen

**Files:**
- Create: `components/Monitor/engine/timeline.ts`, `components/Monitor/engine/timeline.test.mjs`, `components/Monitor/BootScreen.tsx`
- Modify: `components/Monitor/engine/stage.ts` (import `TIMELINE` from `./timeline` instead of defining it), `components/Monitor/MonitorHost.tsx` (render `<BootScreen />` inside `.monitor-page`, after `.monitor-scroll`, before `#monitor-portal`), `styles/monitor.css` (boot styles)

**Interfaces:**
- Produces:
  - `components/Monitor/engine/timeline.ts` (import-free): `export type Range = [number, number]`; `export const TIMELINE` with the exact current values from `stage.ts` (`on: { cam: [0.35, 2.0], fade: [0.7, 1.6], morph: [2.0, 2.9], end: 3.0 }`, `off: {...}`, `reducedOn: { cut: 0.55, fade: [0.55, 1.05], end: 1.25 }`, `reducedOff: {...}`); `export type BootTimes = { bar: Range | null; out: Range }`; `export function bootTimeline(reduced: boolean): BootTimes` — seconds from the power button press.
    - Not reduced: `bar = [TIMELINE.on.fade[0], TIMELINE.on.fade[0] + 1.0]` → `[0.7, 1.7]`; `out = [bar[1], TIMELINE.on.morph[0] - 0.05]` → `[1.7, 1.95]`.
    - Reduced: `bar = null`; `out = [TIMELINE.reducedOn.fade[1], TIMELINE.reducedOn.end]` → `[1.05, 1.25]`.
  - `BootScreen()`: reads `useScreen()`; renders only while `scene === 'poweringOn'`; `aria-hidden`, `pointer-events: none`, covers the screen (absolute, inset 0, above `.monitor-scroll`, below `#monitor-portal`). Paper background `#F3EAD7`, Fraunces "Loading into DeerHacks…", a thin ink progress bar. CSS animations use `animation-delay`/`animation-duration` from `bootTimeline(matchMedia('(prefers-reduced-motion: reduce)').matches)` (read once on mount; set as inline CSS variables). The overlay is fully opaque from mount until `out[0]`, then fades to 0 by `out[1]`. The site layer's own fade-in (0.7–1.6 s) fades the boot screen in with the glass.

- [ ] **Step 1: Write the failing test** `components/Monitor/engine/timeline.test.mjs`

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TIMELINE, bootTimeline } from './timeline.ts'

test('power-on timeline is unchanged', () => {
  assert.deepEqual(TIMELINE.on, { cam: [0.35, 2.0], fade: [0.7, 1.6], morph: [2.0, 2.9], end: 3.0 })
  assert.deepEqual(TIMELINE.reducedOn, { cut: 0.55, fade: [0.55, 1.05], end: 1.25 })
})
test('boot bar runs about one second from when the glass lights', () => {
  const { bar } = bootTimeline(false)
  assert.deepEqual(bar, [0.7, 1.7])
})
test('boot screen is gone before the screen expands', () => {
  const { out } = bootTimeline(false)
  assert.ok(out[0] < out[1] && out[1] <= TIMELINE.on.morph[0], JSON.stringify(out))
})
test('reduced motion: no bar, fades out by the end of power-on', () => {
  const b = bootTimeline(true)
  assert.equal(b.bar, null)
  assert.deepEqual(b.out, [1.05, 1.25])
})
```

- [ ] **Step 2: Run `npm test`.** Expected: new tests FAIL (module not found).
- [ ] **Step 3: Create `timeline.ts`** (move `TIMELINE` and `Range` out of `stage.ts`, add `bootTimeline`), and import them in `stage.ts`.
- [ ] **Step 4: Run `npm test`.** Expected: all pass (including the existing math and entry tests).
- [ ] **Step 5: Build `BootScreen` and mount it in `MonitorHost`.**
- [ ] **Step 6: Checks.** lint, check-types, test exit 0.
- [ ] **Step 7: Browser check** (dev): on `/`, press "Turn on monitor"; sample `document.querySelector('[data-boot]')` (give the root `data-boot`) every 100 ms: present from the press, opacity starts falling at ~1.7 s, element gone once `scene2`; screenshot at ~1.2 s showing the boot screen on the glass. Power off, power on again: it replays. Reload with `localStorage['deerhacks-monitor-on']='1'` and `NEXT_PUBLIC_MONITOR_ENTRY=remember` if practical, or reason from code that a direct-on entry never sets `poweringOn` — record which. Plain-page fallback (block `/models/Computer.glb`): no boot screen. Clicks during the boot screen are not captured by it. Reduced motion (force via a temporary edit and revert, as the monitor-shell ledger did): text fades, no bar.
- [ ] **Step 8: Leave uncommitted;** update the ledger.

### Task 4: Retro coming-soon home

**Files:**
- Create: `components/Retro/PreregisterTicket.tsx`, `components/Retro/ComingSoon.tsx`
- Modify: `pages/index.tsx`

**Interfaces:**
- Consumes: `RetroLayout`, `TicketStub`, `Polaroid`, `EVENT_DATE_LABEL`, `useFeatureToggle().toggles.fullHome`.
- Produces:
  - `PreregisterTicket()`: the email form inside a `TicketStub` labelled "Admit one · DeerHacks 2027". Same behaviour as `components/Celestial/PreregisterForm.tsx` (move its submit logic verbatim: trimming, the same email regex, `POST ${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/subscribe` with `{ email }`, idle/loading/success/error states and messages). Input has a visible label; status region `aria-live="polite"`.
  - `ComingSoon()`: DeerHacks wordmark (Fraunces), `EVENT_DATE_LABEL` as letterspaced caps, one line of copy ("UTM's hackathon is getting ready. Get a note when applications open."), `PreregisterTicket`, three tilted `Polaroid`s from `public/photos/gallery/` (pick three; captions in Caveat such as "DeerHacks 2024"), socials row. Renders inside `RetroLayout` with `title="Coming Soon"`.
  - `pages/index.tsx`: keeps its `<Head>` title/description and renders `<ComingSoon />`. (Task 5 adds the `toggles.fullHome` switch.)

- [ ] **Step 1: Build `PreregisterTicket`.**
- [ ] **Step 2: Build `ComingSoon` and switch `pages/index.tsx` to it.**
- [ ] **Step 3: Checks.** lint, check-types, test exit 0.
- [ ] **Step 4: Browser check** at 1280×800, 375×812, 844×390, in Scene 2 and plain: page renders, no horizontal scroll, images lazy where below the fold. Form: submit empty → "Please enter your email address."; `a@b` → "Please enter a valid email address."; valid email with no backend running → "Something went wrong. Please try again."; mock success by routing `**/api/subscribe` to 200 (Playwright `page.route`, scripts in the session scratch folder `pw/`) → success state. Each message is inside the `aria-live` region; Tab reaches the input and button.
- [ ] **Step 5: Leave uncommitted;** update the ledger.

### Task 5: Full keepsake home (behind the toggle)

**Files:**
- Create: `components/Retro/home/Hero.tsx`, `About.tsx`, `ScheduleTape.tsx`, `Faq.tsx`, `PastSponsors.tsx`, `components/Retro/RetroHome.tsx`
- Modify: `pages/index.tsx`

**Interfaces:**
- Consumes: Task 1 content and layout, Task 2 keepsakes, Task 4 `PreregisterTicket`, `useFeatureToggle().toggles.dashboard`.
- Produces:
  - `RetroHome()`: `RetroLayout title="DeerHacks 2027"` containing `Hero`, `About` (`id="about"`), `ScheduleTape` (`id="schedule"`), `Faq` (`id="faq"`), `PastSponsors` (`id="sponsors"`). Below-the-fold sections may be `next/dynamic` as `Celestial/HomePage.tsx` does.
  - `Hero`: wordmark, `EVENT_DATE_LABEL`, the tagline from `HeroSection.tsx` reused as is; CTA `TicketStub` label "Admit one": when `toggles.dashboard` is on, an "Apply" link to `/login`; otherwise `PreregisterTicket`.
  - `About`: the three about cards and the stats from `AboutSection.tsx` as `PaperCard`s, plus 4–6 `Polaroid`s from `public/photos/` (`2023.webp`, `2024.webp`, gallery shots).
  - `ScheduleTape`: `Cassette title="DeerHacks 2027" tracks={SCHEDULE_TRACKS} href="/schedule"`, with `EVENT_DATE_LABEL` beside it.
  - `Faq`: the six entries from `FAQSection.tsx` as `StickyNote`s (index 1–6, colours cycling), copy updated from 2026 to 2027 where it names the year; ends with "Still have questions?" → `mailto:mcss@utmsu.ca`.
  - `PastSponsors`: heading "Past sponsors", the five logos from `SponsorsSection.tsx` (`public/events/`) as `Sticker`s, a "Sponsor DeerHacks 2027" link to `SPONSOR_CONTACT`. No text may say they sponsor 2027.
  - `pages/index.tsx`: `toggles.fullHome ? <RetroHome /> : <ComingSoon />`.

- [ ] **Step 1: Build the five sections and `RetroHome`.**
- [ ] **Step 2: Wire `pages/index.tsx`.**
- [ ] **Step 3: Checks.** lint, check-types, test exit 0.
- [ ] **Step 4: Browser check** with `NEXT_PUBLIC_TOGGLE_FULL_HOME=true` in `.env.local` (restart the dev server; restore `.env.local` afterwards): in Scene 2 each nav anchor scrolls `.monitor-scroll` to its section; FAQ notes open/close by keyboard; Cassette goes to `/schedule`; no horizontal scroll at 1280×800, 375×812, 844×390; `grep -rn "2026" components/Retro` returns nothing that claims current sponsorship or dates. With the toggle off, `/` is the coming-soon page.
- [ ] **Step 5: Leave uncommitted;** update the ledger.

### Task 6: Remove the celestial set and final pass

**Files:**
- Delete: `components/Celestial/` (whole folder), `public/planets/`
- Modify: `styles/global.css` (remove the `.celestial-theme` blocks and celestial-only tokens/classes such as `--gradient-hero`, `--nebula-purple`, `glass-card` if unused; keep `--screen-h`, base tokens used by Tailwind, and anything the dashboard or `Shared/Starfield` uses), `tailwind.config.js` (drop `display`/Space Grotesk, `star`, `constellation`, `space` only if nothing references them), the Google Fonts `@import` (drop Space Grotesk if unused), `README.md` (a short "Public site look" note: where the retro pieces live, the `NEXT_PUBLIC_TOGGLE_FULL_HOME` toggle, `EVENT_DATE_LABEL` and `SCHEDULE_TRACKS` in `components/Retro/content.ts`)

- [ ] **Step 1: Delete and clean up.** Before deleting each class/token, `grep -rn` for it across `components`, `pages`, `styles`; keep anything still used.
- [ ] **Step 2: Checks.** `npm run lint`, `npm run check-types`, `npm test`, `npm run build` all exit 0; `grep -rn "Celestial" components pages styles` returns nothing.
- [ ] **Step 3: Final browser pass** (production build via `npx next start -p 3001`, stopped afterwards by its own id), Chrome and Playwright WebKit (`pw/` in the session scratch folder; `PLAYWRIGHT_BROWSERS_PATH=<scratch>/pw/browsers`): `/`, `/schedule`, `/code`, `/privacy`, `/dev/retro-kit` (expect 404), `/dashboard` and `/login` still dark; boot screen on power-on; phone 375×812 and landscape 844×390; Chrome with WebGL disabled shows the plain retro page; Review Focus 1–5 each re-checked and recorded.
- [ ] **Step 4: Leave uncommitted;** final ledger entry listing every changed, new and deleted file.
