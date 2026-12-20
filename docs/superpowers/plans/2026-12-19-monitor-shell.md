# Monitor Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> Work in Ponytail style (https://github.com/DietrichGebert/ponytail, `skills/ponytail/SKILL.md`, level **full**): reuse what the repo and the prototype already have, add no dependency, no options nobody asked for; never cut validation, error handling, security or accessibility; one small test for real logic; mark known limits with `// shortcut: <limit>, <when to upgrade>`.

**Goal:** Every page of deerhacks.ca renders inside the 3D retro computer's screen, entered by powering it on from a dark room.

**Architecture:** The page tree stays where Next renders it, wrapped in one `div.monitor-page`. On the client a lazily loaded stage (the prototype's vanilla three.js code, ported to TypeScript) turns that div into the screen panel: it positions it with a CSS transform, scrolls it internally, and draws the room, desk and computer behind it. Before the stage is ready an inline script in `_document` keeps the page hidden on a black screen, with a 10 s fallback to the plain page.

**Tech Stack:** Next.js 16 pages router, React 18, TypeScript (strict), MUI 5, Tailwind 3, `three@0.159` (already installed, not upgraded), Node 24 built-in test runner (`node --test`, native TS type stripping).

**Spec:** `docs/superpowers/specs/2026-12-19-monitor-shell-design.md` (read it first; this plan argues from it).

**Prototype to port from:** `../Deerhacks` (`src/stage.js`, `src/computer.js`, `src/desk.js`, `src/App.jsx`, `src/styles.css`, `public/Computer.glb`, `tools/export_computer.py`).

## Global Constraints

- Entry setting: `NEXT_PUBLIC_MONITOR_ENTRY` = `always` (default) | `frontPageOnly` | `remember`.
- Bare routes: `['/login/callback']`. Bareness is per window (sessionStorage key `deerhacks-bare` = `1`).
- `remember` flag: localStorage key `deerhacks-monitor-on` = `1`, written on reaching Scene 2.
- Loading: plain black, nothing on screen; fallback to the plain full-window page **10 000 ms** after navigation start; a model that finishes later is disposed and ignored.
- Scene names: `scene1`, `poweringOn`, `scene2`, `poweringOff`.
- Accessible names: "Turn on monitor", "Turn off monitor" (exact).
- Screen height variable: `--screen-h` (default `100vh` in `styles/global.css`; set to the panel height in px while the monitor is active).
- Portal node id: `monitor-portal`. Model URL: `/models/Computer.glb`.
- Do not upgrade three, MUI, Next or React. No new npm dependencies.
- `npm run lint` and `npm run check-types` pass after every task (husky + CI enforce them).
- Keep the GPL footer attribution.

## Review Focus

1. **Window resized or phone rotated in Scene 2 or mid-transition**: panel, bezel and `--screen-h` follow the new size; nothing stays at the old size. (Task 3, step 6)
2. **Back/Forward buttons and hash links in Scene 2**: the page swaps inside the screen, Scene 2 stays; normal navigation scrolls the screen to the top, `#hash` scrolls to its target inside the screen. (Task 3, step 6)
3. **Power off while a dialog is open**: power-off still works, focus lands on "Turn on monitor" (MUI's focus trap must not pull focus back into the inert screen). (Task 6, step 4)
4. **Storage blocked (Safari private mode, disabled cookies)**: the first-paint script and `remember` mode never throw; the page still loads. (Task 2 tests)
5. **Login popup opened as a tab on a phone** (or popup blocked): the tab stays bare after the callback redirects to `/dashboard` or `/login?context=…`. (Task 4, step 5)

---

### Task 1: Port the 3D engine into the repo

**Files:**
- Create: `components/Monitor/engine/stage.ts` (from `stage.js`), `components/Monitor/engine/computer.ts` (from `computer.js`), `components/Monitor/engine/desk.ts` (from `desk.js`), `components/Monitor/engine/math.ts`
- Create: `public/models/Computer.glb` (copy), `tools/export_computer.py` (copy)
- Create: `components/Monitor/engine/math.test.mjs`
- Modify: `package.json` (add script `"test": "node --test"`)

**Interfaces:**
- Produces (`math.ts`, import-free so `node --test` can load it):
  - `homography(w: number, h: number, quad: [number, number][]): string` (CSS `matrix3d(...)`)
  - `lerpPose(a: Pose, b: Pose, k: number): Pose` with `type Pose = { az: number; el: number; dist: number; target: { x: number; y: number; z: number } }` (plain objects; stage converts to/from `Vector3`)
- Produces (`stage.ts`):
  - `type Phase = 'scene1' | 'poweringOn' | 'scene2' | 'poweringOff'`
  - `createStage(opts: { container: HTMLElement; panel: HTMLElement; frame: HTMLElement; button: HTMLButtonElement; modelUrl: string; initialScene: 'scene1' | 'scene2'; isCancelled: () => boolean; onSceneChange: (p: Phase) => void }): Promise<Stage | null>`
  - `type Stage = { readonly state: Phase; powerOn(): void; powerOff(): void; addEasterEgg(o: Object3D, cfg: { onActivate?: (e: { object: Object3D; point: Vector3; stage: Stage }) => void; label?: string }): () => void; invalidate(): void; dispose(): void }`
  - On every resize the stage sets `panel` width/height and `document.documentElement.style --screen-h` to the panel height in px; `dispose()` removes `--screen-h`.

- [ ] **Step 1: Branch and install**

Run: `git checkout -b feat/monitor-shell && npm install`
Expected: branch created; install finishes without errors.

- [ ] **Step 2: Write the failing math test** (`components/Monitor/engine/math.test.mjs`)

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { homography, lerpPose } from './math.ts'

test('homography of the identity quad is a pure scale/translate', () => {
  const m = homography(100, 50, [[10, 20], [110, 20], [110, 70], [10, 70]])
  const v = m.slice(9, -1).split(',').map(Number)
  assert.deepEqual([v[0], v[1], v[3], v[5], v[7], v[12], v[13]], [1, 0, 0, 1, 0, 10, 20])
})

test('lerpPose turns the short way round', () => {
  const t = { x: 0, y: 0, z: 0 }
  const p = lerpPose({ az: 3.0, el: 0, dist: 1, target: t }, { az: -3.0, el: 0, dist: 1, target: t }, 0.5)
  assert.ok(Math.abs(Math.abs(p.az) - Math.PI) < 1e-9)
})
```

- [ ] **Step 3: Run it to see it fail**

Run: `npm test`
Expected: FAIL, `Cannot find module …/math.ts`.

- [ ] **Step 4: Move `homography` and `lerpPose` out of `stage.js` into `math.ts`, then port `stage.js`, `computer.js`, `desk.js` to `.ts`**

Behaviour unchanged except:
- `three@0.159`: replace `scene.environmentIntensity = 0.42` with setting `envMapIntensity = 0.42` on every `MeshStandardMaterial` while traversing the loaded model and the desk. Import controls/loaders/geometries from `three/examples/jsm/...`.
- `createStage` takes `modelUrl` and `initialScene`. With `'scene2'` it calls `computer.powerOn` and settles it (`update(5)`), sets the camera to the reveal pose, and enters `scene2` with no animation.
- The panel's inner scroll container is `panel.querySelector('.monitor-scroll')`; the canvas is created by the stage as before.
- Keep the room bounds, timelines, phone layout, reduced motion, `addEasterEgg` and tower-button picking exactly as in the prototype.
- Add only the types `strict` needs; no new abstractions.

- [ ] **Step 5: Run tests and type-check**

Run: `npm test && npm run check-types && npm run lint`
Expected: 2 tests pass; no type or lint errors.

- [ ] **Step 6: Commit**

```bash
git add components/Monitor/engine public/models/Computer.glb tools/export_computer.py package.json
git commit -m "feat(monitor): port 3D room and computer engine"
```

### Task 2: Entry rule and first-paint script

**Files:**
- Create: `components/Monitor/entry.ts` (import-free), `components/Monitor/entry.test.mjs`
- Modify: `.env.example` (document `NEXT_PUBLIC_MONITOR_ENTRY=always`)

**Interfaces:**
- Produces:
  - `type EntryMode = 'always' | 'frontPageOnly' | 'remember'`
  - `BARE_ROUTES: string[]` = `['/login/callback']`
  - `entryMode(value: string | undefined): EntryMode` (unknown or missing → `'always'`)
  - `resolveEntry(i: { mode: EntryMode; pathname: string; bareWindow: boolean; remembered: boolean }): 'bare' | 'scene1' | 'scene2'`
  - `firstPaintScript(bareRoutes: string[]): string`: the inline script body. Behaviour: if the path (trailing slash ignored) is a bare route, set sessionStorage `deerhacks-bare=1`; if sessionStorage says bare, do nothing; otherwise set `document.documentElement.dataset.monitor = 'pending'`. Every storage access is wrapped in try/catch; on error treat as "not bare". The body may use only the globals `document`, `sessionStorage` and `location` (the test runs it with those three injected).

- [ ] **Step 1: Write the failing tests** (`entry.test.mjs`)

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { entryMode, resolveEntry, firstPaintScript, BARE_ROUTES } from './entry.ts'

const base = { mode: 'always', pathname: '/dashboard', bareWindow: false, remembered: false }
test('always starts every page in the room', () => assert.equal(resolveEntry(base), 'scene1'))
test('bare window wins over everything', () => assert.equal(resolveEntry({ ...base, bareWindow: true }), 'bare'))
test('bare route is bare', () => assert.equal(resolveEntry({ ...base, pathname: '/login/callback/' }), 'bare'))
test('frontPageOnly: deep link opens on', () => assert.equal(resolveEntry({ ...base, mode: 'frontPageOnly' }), 'scene2'))
test('frontPageOnly: front page starts off', () => assert.equal(resolveEntry({ ...base, mode: 'frontPageOnly', pathname: '/' }), 'scene1'))
test('remember: front page on once remembered', () =>
  assert.equal(resolveEntry({ ...base, mode: 'remember', pathname: '/', remembered: true }), 'scene2'))
test('unknown setting falls back to always', () => assert.equal(entryMode('nonsense'), 'always'))
test('first-paint script survives blocked storage', () => {
  const html = { dataset: {} }
  const throwing = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  new Function('document', 'sessionStorage', 'location', firstPaintScript(BARE_ROUTES))(
    { documentElement: html }, throwing, { pathname: '/' })
  assert.equal(html.dataset.monitor, 'pending')
})
```

- [ ] **Step 2: Run to see them fail**

Run: `npm test`
Expected: FAIL, `Cannot find module …/entry.ts`.

- [ ] **Step 3: Implement `entry.ts`** with the signatures above.

- [ ] **Step 4: Run tests**

Run: `npm test && npm run check-types`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add components/Monitor/entry.ts components/Monitor/entry.test.mjs .env.example
git commit -m "feat(monitor): entry rule and first-paint script"
```

### Task 3: Monitor host: the site inside the screen

**Files:**
- Create: `components/Monitor/MonitorHost.tsx`, `components/Monitor/MonitorStage.tsx`, `components/Monitor/ScreenContext.tsx`, `styles/monitor.css`
- Modify: `pages/_app.tsx`, `styles/global.css` (`:root { --screen-h: 100vh; }`)

**Interfaces:**
- Consumes: `createStage`, `Phase` (Task 1); `entryMode`, `resolveEntry` (Task 2).
- Produces:
  - `MonitorHost({ children }: { children: ReactNode }): JSX.Element`: always renders `<div class="monitor-page"><div class="monitor-scroll">{children}</div><div id="monitor-portal"/></div>` (server and client), plus `MonitorStage` loaded with `next/dynamic` (`ssr: false`) unless the entry is `'bare'`.
  - `useScreen(): { active: boolean; scene: Phase | null; scroller: HTMLElement | null }`: outside an active monitor returns `{ active: false, scene: null, scroller: null }`.
  - `html[data-monitor]`: `pending` (from Task 2's script), `active` (stage running), absent (plain page). All monitor CSS is scoped under `html[data-monitor="active"]`, except `pending`, which hides `.monitor-page` and makes `body` black.

- [ ] **Step 1: Wrap the page in `_app.tsx`**: inside `AuthProvider`, `<MonitorHost><Component {...pageProps} />{showSharedFooter && <Footer />}<Toast /></MonitorHost>`.

- [ ] **Step 2: Implement `MonitorHost` / `MonitorStage` / `ScreenContext`** by porting `../Deerhacks/src/App.jsx`: phases, the two power buttons (exact names above), the bezel frame, focus moves (into the screen on `scene2`, to "Turn on monitor" after power-off). Differences from the prototype:
- `inert` and `aria-hidden` are set on `.monitor-page` via the ref (React 18 has no `inert` prop) whenever the phase is not `scene2`.
- On reaching `scene2` with mode `remember`, write localStorage `deerhacks-monitor-on=1` (try/catch).
- `router.events.on('routeChangeComplete', url => …)`: a URL without `#` scrolls `.monitor-scroll` to the top; with `#id`, scroll that element into view inside the screen.
- Port `styles.css`'s stage, power-hit, panel and frame rules into `styles/monitor.css` (imported once in `_app.tsx`), renaming `.screen-panel` → `.monitor-page`, `.site-scroll` → `.monitor-scroll`. While active, `body` does not scroll.

- [ ] **Step 3: Run it**

Run: `npm run dev`, open `http://localhost:3000/` at 1440×900.
Expected: black room, then computer and desk; "Turn on monitor" works by click and by Tab + Enter; the coming-soon page appears inside the screen, scrolls inside it, and the pre-register form takes focus and typing; "Turn off monitor" returns to the room with focus on "Turn on monitor".

- [ ] **Step 4: Navigation**

Open `/privacy`, power on, follow a link to `/`, then use Back and Forward.
Expected: the page swaps inside the screen, Scene 2 never restarts, each navigation lands at the top of the screen. Power off on `/privacy` and on again: still `/privacy` (power-off keeps the page).

- [ ] **Step 5: Phone size**

Repeat step 3 at 375×812.
Expected: the prototype's phone framing; full-screen site in the bezel; no outer page scroll.

- [ ] **Step 6: Review Focus 1 and 2**

In Scene 2, resize the window from 1440×900 to 375×812 and back, then power off and on mid-resize. On a page with an in-page `#anchor` link, click it.
Expected: panel, bezel and content heights follow every size (inspect `--screen-h` on `<html>`); the anchor scrolls inside the screen only.

- [ ] **Step 7: Lint, types, commit**

Run: `npm run lint && npm run check-types && npm test`
Expected: all pass.

```bash
git add components/Monitor pages/_app.tsx styles/monitor.css styles/global.css
git commit -m "feat(monitor): render every page inside the computer screen"
```

### Task 4: First paint, loading fallback, bare windows

**Files:**
- Modify: `pages/_document.tsx`, `components/Monitor/MonitorHost.tsx`

**Interfaces:**
- Consumes: `firstPaintScript`, `BARE_ROUTES`, `resolveEntry` (Task 2); `MonitorHost` (Task 3).

- [ ] **Step 1: `_document.tsx`**: first child of `<body>`: `<script dangerouslySetInnerHTML={{ __html: firstPaintScript(BARE_ROUTES) }} />`.

- [ ] **Step 2: `MonitorHost` fallback**: start a timer for `Math.max(0, 10000 - performance.now())` ms at mount. If the stage is not ready when it fires, or `createStage` rejects, remove `data-monitor` (plain page) and dispose any stage that resolves afterwards. Read the bare flag from sessionStorage (try/catch) for `resolveEntry`.

- [ ] **Step 3: No flash, slow network**

Run: `npm run dev`; in DevTools set network to "Slow 3G" and hard-reload `/`.
Expected: black only, never a glimpse of the page; if the model is not in after 10 s the plain page appears and stays (the room never pops in later).

- [ ] **Step 4: No-JS and no-WebGL**

Disable JavaScript and reload `/`. Then re-enable JS and launch the browser with WebGL disabled (`--disable-webgl`), reload.
Expected: both show the plain full-window page with its content; view-source of `/` contains the page text.

- [ ] **Step 5: Review Focus 5: bare windows**

Open `/login/callback?error=1` in a new tab.
Expected: no room; the tab is redirected to `/login?context=auth` and is still bare (no room) after the redirect, and after a reload of that tab. A fresh tab on `/login` shows the room again.

- [ ] **Step 6: Lint, types, commit**

Run: `npm run lint && npm run check-types && npm test`

```bash
git add pages/_document.tsx components/Monitor/MonitorHost.tsx
git commit -m "feat(monitor): black first paint, 10s fallback, bare login windows"
```

### Task 5: Pages that assumed they owned the window

**Files:**
- Modify (`100vh`/`100svh`/`min-h-screen` → `--screen-h`): `components/Celestial/CelestialLayout.tsx`, `HomePage.tsx`, `HeroSection.tsx`, `UnderConstruction.tsx`, `components/HomePage/MNModel/index.tsx`, `components/Shared/FullPageLoader/index.tsx`, `components/Shared/FullPageSpinner/index.tsx`, `pages/claim/index.tsx`, `pages/login/index.tsx`, `pages/verify/index.tsx`, `pages/dashboard/index.tsx`, `pages/dashboard/registration/index.tsx`, `pages/dashboard/scanner/index.tsx`, `pages/dashboard/schedule/index.tsx`, `pages/dashboard/users/index.tsx`, `pages/dashboard/workshop-qr/index.tsx`
- Modify: `components/Celestial/Starfield.tsx` (size), `pages/dashboard/registration/index.tsx` (`scrollToTop`), `pages/dashboard/scanner/index.tsx` (camera gate)

**Interfaces:**
- Consumes: `useScreen()` (Task 3).

- [ ] **Step 1: Replace viewport heights.** Tailwind `min-h-screen` → `min-h-[var(--screen-h)]`; `min-h-[calc(100vh-5rem)]` → `min-h-[calc(var(--screen-h)-5rem)]`; `sx` `'100vh'` → `'var(--screen-h)'`; `'calc(100svh - 4rem)'` → `'calc(var(--screen-h) - 4rem)'`. Afterwards `grep -rnE "100vh|100svh|min-h-screen" components pages` returns nothing.

- [ ] **Step 2: Starfield** sizes from `useScreen().scroller?.clientWidth/clientHeight`, falling back to `window.innerWidth/innerHeight`. Its existing window `resize` listener stays (the panel resizes with the window).

- [ ] **Step 3: Registration `scrollToTop`** scrolls `useScreen().scroller` when active, otherwise `window` as today.

- [ ] **Step 4: Camera gate**: on `pages/dashboard/scanner`, render `<QrScanner>` only when `!active || scene === 'scene2'`, so it mounts on power-on and unmounts (camera off) on power-off.

- [ ] **Step 5: Check**

Run: `npm run dev`; open `/` and power on; open `/dashboard/scanner` with `NEXT_PUBLIC_TOGGLE_DASHBOARD=true` in `.env.local`.
Expected: the coming-soon page fills exactly the screen height, starfield covers the screen, no double scrollbars. On the scanner route, no camera prompt in the room; it appears after power-on, and the camera light goes off after power-off. (Without a backend the page may redirect to login; then verify the gate by temporarily rendering the scanner page while logged out, and revert.)

- [ ] **Step 6: Lint, types, commit**

Run: `npm run lint && npm run check-types && npm test`

```bash
git add components pages
git commit -m "feat(monitor): pages size, scroll and use the camera inside the screen"
```

### Task 6: Pop-ups stay inside the screen

**Files:**
- Modify: `styles/theme.ts`
- Create: `pages/dev/monitor-check.tsx` (development-only check page)

**Interfaces:**
- Consumes: portal node `#monitor-portal` (Task 3).

- [ ] **Step 1: Theme defaults** in `styles/theme.ts`: `components.MuiModal.defaultProps.container` and `components.MuiPopper.defaultProps.container` = `() => document.getElementById('monitor-portal') ?? document.body`, and only while `document.documentElement.dataset.monitor === 'active'`. Modal covers Dialog, Drawer, Menu, Popover, Select; Popper covers Tooltip, Autocomplete and DataGrid menus. If MUI 5's types lack `MuiPopper` in `components`, add the minimal module augmentation in `types/extensions.ts`.

- [ ] **Step 2: Check page** `pages/dev/monitor-check.tsx`: `getStaticProps` returns `{ notFound: true }` in production. Renders one of each: Dialog, temporary Drawer, Select, Menu, Tooltip, Autocomplete, a small `DataGrid` (column menu), and a button that fires a toast via `useToast`.

- [ ] **Step 3: Check**

Run: `npm run dev`; open `/dev/monitor-check`, power on, open each pop-up in turn at 1440×900 and 375×812.
Expected: every pop-up and its backdrop is clipped to the screen, positioned next to its trigger, never over the bezel or room; Escape closes it; the DataGrid column menu opens inside the screen; the toast sits at the screen's edge.

- [ ] **Step 4: Review Focus 3: power off with a dialog open**

Open the Dialog, then Tab to "Turn off monitor" (or click it) and turn the monitor off.
Expected: it turns off; focus lands on "Turn on monitor" and stays there (the dialog's focus trap does not pull it back). If MUI's trap interferes, close open modals before powering off (`disableEnforceFocus` only while not in `scene2`). Power on again: the page is usable.

- [ ] **Step 5: Lint, types, commit**

Run: `npm run lint && npm run check-types && npm test`

```bash
git add styles/theme.ts types/extensions.ts pages/dev/monitor-check.tsx
git commit -m "feat(monitor): MUI pop-ups render inside the screen"
```

### Task 7: Full verification and docs

**Files:**
- Modify: `README.md` (short "Monitor shell" section: entry setting, bare routes, `tools/export_computer.py`, `/dev/monitor-check`)

- [ ] **Step 1: Run the spec's verification list** (spec § Verification) at 1440×900 and 375×812, with "Emulate prefers-reduced-motion" on and off. Additionally: the footer's GPL attribution is visible on a non-Celestial page inside the screen; `NEXT_PUBLIC_MONITOR_ENTRY=frontPageOnly` opens `/privacy` directly on (bezel, no animation) while `/` starts in the room; `remember` skips the room on `/` after one power-on.

- [ ] **Step 2: Production build**

Run: `npm run build && npm run lint && npm run check-types && npm test`
Expected: build succeeds; all pass; `/dev/monitor-check` is 404 in `npm start`.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs(monitor): how the monitor shell works"
```
