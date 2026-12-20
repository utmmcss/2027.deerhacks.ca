# Monitor shell for deerhacks.ca — design

Date: 2026-12-19
Status: draft for approval (reviewed by a builder check; open questions resolved)

Calls made by Claude rather than the team, for checking: power-off keeps the current page;
bare windows stay bare for their lifetime; the site is hidden from first paint for JS visitors;
no crawler-specific path; camera starts only in Scene 2.

## Intent

DeerHacks 2027's site opens on a 3D retro computer sitting on a desk in a dark room
("Scene 1"). The visitor can look around the room (it will collect easter eggs over time) and
turns the computer on with its power button. The screen warms up and the real DeerHacks site
appears on it, then expands to fill the window inside a slim off-white bezel ("Scene 2"). The
whole real site is used *through the monitor*: the coming-soon page and pre-register form today,
then the homepage, Discord login, hacker applications, the dashboard, and the event-day tools
(QR check-in, schedule, points, admin tables). The bezel's power button turns it off and returns
to the room.

Why: make DeerHacks memorable and playful from the first second, without making the site any
harder to actually use.

Audience: prospective hackers (deciding, pre-registering, applying), sponsors, and the organizing
team (who use the same site for admin and event-day tools, often on phones).

## What exists

- **This repo** (`2027.deerhacks.ca`): Next.js 16 pages router, React 18, Tailwind, MUI 5 (dark
  theme), react-query, `three@0.159` + `@react-three/fiber@8` / `drei@9` (used by an unused 2026
  homepage component), next-pwa, deployed on Netlify. `/` currently renders
  `components/Celestial/UnderConstruction.tsx` (coming soon + `PreregisterForm` posting to
  `/api/subscribe`). A full 2026 homepage (`components/Celestial/HomePage.tsx`) exists but is not
  routed. The dashboard and admin pages are gated by env-driven feature toggles
  (`contexts/FeatureToggle`). Licensed GPL v3; the README asks derivative works to keep the
  footer attribution.
- **The prototype** (`../Deerhacks`, a separate Vite + React 19 + `three@0.187` app). Working and
  verified on desktop and phone:
  - `src/stage.js`: renderer, lights, fog, Scene 1 navigation (OrbitControls with room bounds),
    the Scene 1 ↔ Scene 2 state machine (`scene1 → poweringOn → scene2 → poweringOff → scene1`),
    camera choreography, reduced-motion path, and per-frame DOM alignment: an invisible
    accessible power-button hit target, the site panel mapped onto the CRT glass with a CSS
    `matrix3d` homography and then expanded to the window, and the flat bezel frame (holds the
    "Turn off monitor" button). Exposes `addEasterEgg(object, { onActivate })`.
  - `src/computer.js`: loads `public/Computer.glb` and plays the power sequence in code (button
    press, green LED, CRT warm-up line; CRT collapse on power-off). The tower's power button also
    works.
  - `src/desk.js`: walnut desk sized to the setup, contact shadows.
  - `public/Computer.glb` (1.7 MB) and `tools/export_computer.py` (regenerates it from
    `Computer.blend`).
  - `src/App.jsx` / `src/styles.css`: the React wiring (phases, focus handling, the two power
    buttons, fallback without WebGL). The site panel is a fixed-size element containing a
    scroll container; the page scrolls inside it, never the window.
  - The demo-only joke page (`MemeSite.jsx`, `LifeBackground.jsx`) is **not** part of this work.

## Goals

1. Every page of the real site renders inside the monitor's screen panel (Scene 2).
2. **Entry rule "always" (chosen):** every full page load, on any URL, starts in Scene 1 with the
   computer off. After power-on, Scene 2 shows the page for the URL that was loaded.
3. The entry rule is a single setting so the team can switch later to:
   - `frontPageOnly`: only `/` starts in Scene 1; any other URL opens directly in Scene 2 (on).
   - `remember`: like `frontPageOnly`, and once a visitor has powered on in this browser,
     `/` also opens directly in Scene 2.
4. Client-side navigation inside Scene 2 (links, `router.push`) changes the page inside the
   screen; it never restarts Scene 1.
5. Everything that pops up (MUI dialogs, drawers, menus, selects, tooltips, data-grid menus,
   phone-number country picker, toasts) appears **inside the screen**, clipped to it, not over
   the bezel or the room.
6. Scrolling, keyboard navigation, focus trapping in dialogs, forms, file upload, the camera QR
   scanner, and the Discord login popup all work as they do today.
7. Phone layout, reduced-motion behaviour, and the no-WebGL fallback carry over from the
   prototype.

## Non-goals

- Rewriting or redesigning page content (what the 2027 site says comes in a later brainstorm).
- Backend, CMS, or auth changes.
- Bringing over the demo joke page or the Game of Life background.
- Adding easter eggs (the hook stays; the eggs come later).
- Upgrading the repo's MUI/Next/React versions.

## Anti-goals (failure even if it "works")

- Event-day tools (QR claim/scanner, check-in) become unreliable or need more than a power-on to
  reach.
- Pop-ups escape the screen, appear behind it, or get stuck under the bezel.
- The Discord login popup shows the 3D room.
- The page becomes invisible or empty to search engines / link previews / no-JS visitors.
- The GPL footer attribution is lost.
- Two scroll bars fighting (window and screen) or the outer page scrolling.

## Constraints and known facts

- **Login runs in a popup.** `/login` opens Discord with
  `window.open(…, 'width=500,height=750')`; Discord redirects the popup to `/login/callback`,
  which logs in and signals the main window through `localStorage` (`deerhacks-last-login`).
  The main window never leaves the site.
- **Bare routes.** Routes that must render without the monitor at all (plain page, no Scene 1):
  `/login/callback`. Keep this as a list so others can be added (e.g. `/_offline`).
- **Pages assume they own the window.** Inventory from the code:
  - viewport units (`100vh`, `100svh`, `min-h-screen`): `pages/dashboard/*` (index,
    registration, scanner, schedule, users, workshop-qr), `pages/login`, `pages/verify`,
    `pages/claim`, `components/Shared/FullPageSpinner`, `components/Shared/FullPageLoader`,
    `components/Celestial/{CelestialLayout,UnderConstruction,HomePage,HeroSection}`,
    `components/HomePage/MNModel`.
  - `position: fixed`: `Celestial/Starfield`, `Celestial/CelestialLayout`,
    `Celestial/UnderConstruction`, `Dashboard/RegistrationForms/RegistrationDrawer`,
    `Shared/FullPageSpinner`, `Shared/FullPageLoader`.
  - window size/scroll: `Celestial/Starfield` reads `window.innerWidth/innerHeight`;
    `pages/dashboard/registration` calls `window.scrollTo`.
  - portals: MUI Modal/Dialog/Drawer/Menu/Popover/Select/Tooltip/Autocomplete, `DataGrid`
    (Popper menus), `mui-tel-input` (Menu) — ~35 files under `components/Dashboard`,
    `components/HomePage`, `components/Shared`, `pages/dashboard/*`, `pages/verify`.
- **Fixed inside the panel is fine.** The panel always carries a CSS transform (a translate in
  Scene 2), so `position: fixed` descendants are positioned against the panel, not the window,
  and do not scroll with the panel's inner scroll container. Fixed backgrounds (Starfield) and
  fixed loaders therefore behave as "fixed to the screen" with no change. Verify this per
  component rather than assume it.
- **Body styling.** MUI `CssBaseline` paints `body` with the dark theme background; Scene 1 needs
  pure black. The shell's full-window stage covers the body, so this is only a check.
- **Three.js versions.** The prototype uses `three@0.187` APIs (`scene.environmentIntensity`,
  `PCFShadowMap` with `shadow.radius`, addons import paths). The repo pins `three@^0.159` for
  r3f 8 / drei 9.
- **Rendering.** Pages must still be server-rendered into the HTML so crawlers, link previews,
  and no-JS visitors get the content. The 3D shell is client-only.
- **Lint/types.** Husky runs `npm run lint` and `npm run check-types`; CI runs them too. New code
  is TypeScript and must pass both.

## Approaches considered

1. **Move the monitor into this repo as a wrapper around every page (chosen).** One site, one
   deploy; routing, auth, dashboard and admin keep working; the main cost is adapting pages
   that assume they own the window (inventory above).
2. **Keep two apps and frame the real site in an iframe on the screen.** Minimal changes to this
   repo, but two deploys, the address bar doesn't follow navigation without extra wiring,
   anything that refuses framing breaks out, and the camera scanner needs frame permissions.
   Rejected: "the whole real site through the monitor" stops being true in the hard cases.
3. **Rebuild the site inside the Vite prototype.** Rejected: rewrites the dashboard, forms and
   admin for no gain.

## Design (decided)

### Shell placement

- A client-only `MonitorShell` component (loaded with `next/dynamic`, `ssr: false`) wraps the
  page tree in `pages/_app.tsx`. On the server and before hydration the page renders exactly as
  today (full window), so crawlers and no-JS visitors see the real page.
- On the client, the shell mounts the full-window stage (canvas, bezel frame, hit target) and
  moves the page into the screen panel. The page tree must render once inside the panel (not
  duplicated); the shell owns where it lives.
- Everything currently inside `<AuthProvider>` in `_app.tsx` (the page, the shared `<Footer>`,
  `<Toast>`) renders inside the panel. Providers stay outside so state survives scene changes.
- Bare routes (`/login/callback`, extendable list) render without the shell. **Bareness is per
  window (my call):** a window whose first load was a bare route stays bare for its lifetime,
  including client-side redirects it makes afterwards (the callback's `router.replace('/login?…')`
  on error, or `router.replace('/dashboard')` when `window.close()` is blocked, which is common on
  phones where the "popup" opens as a tab). The next full page load gets the monitor as usual.
- **First paint (my call):** JS-capable visitors never see the site flash before Scene 1. A tiny
  inline script in `_document` marks the document as "shell pending" before first paint, and CSS
  keyed on that mark hides the server-rendered page and shows the black stage. No-JS visitors
  are unaffected (no script, no mark), so they still get the page. If the shell fails (WebGL off,
  model error) the mark is removed and the page shows full-window (fallback).
- **Loading (decided by the team):** while the model downloads, the window is plain black with
  nothing on it; the room appears when ready. If the room is not ready **10 seconds** after first
  paint (slow phone or event Wi-Fi), give up and show the page directly, full-window (same as
  the fallback). A model that finishes later is ignored for that page load.
- **Search engines (my call):** the page stays in the server HTML and in the DOM. No crawler
  detection and no separate bot page (cloaking risk). Content waiting behind the power button is
  treated like content behind a tab or accordion. Verify with a rendered-page check (e.g. Search
  Console's URL inspection), not only view-source.
- WebGL unavailable or the model fails to load → the page is shown directly, full window, as
  the prototype's fallback does.

### Entry rule

- Setting `NEXT_PUBLIC_MONITOR_ENTRY` = `always` (default) | `frontPageOnly` | `remember`,
  read alongside the existing feature toggles.
- `always`: every full page load starts in Scene 1 (off), whatever the URL.
- `frontPageOnly` / `remember`: as in Goals §3. "Opens directly in Scene 2" means the computer is
  already on, camera at the reveal pose, site full-screen, no animation; the bezel button still
  turns it off.
- Pages mount and run while hidden in Scene 1 (data fetching, redirects such as
  `/login → /dashboard` after auth, `/claim` submitting its token). That is intended: by power-on,
  the page is ready and its result is on screen.
- **Hardware and permission prompts wait for the screen (my call).** Anything that starts the
  camera (today only `QrScanner` on `/dashboard/scanner`; `ModalScanner` just shows scan results) starts only when the
  scene is Scene 2, and stops on power-off. Same rule for any future mic/location/notification
  prompt.

### Navigation and power

- Client-side navigation in Scene 2 swaps the page inside the screen; scene state is untouched.
- Each client-side route change scrolls the screen's scroll container to the top (Next's default
  window scroll restoration no longer applies), except for hash links, which scroll to their
  target inside the screen.
- Powering off keeps the current route; powering on again shows that same page (my call: the
  URL is the visitor's place in the site; "default state" refers to the room and camera).
- The site panel is `inert` and `aria-hidden` in Scene 1 and during transitions, as today.
  Focus moves into the screen on reaching Scene 2 and back to the power button after power-off.

### Making pages screen-aware

- **Screen context.** The shell provides a React context (e.g. `useScreen()`) exposing the
  screen's scroll container element, its size, and the current scene. Code that today reads the
  window uses this instead:
  - `Starfield`: size from the screen, not `window.inner*`.
  - `dashboard/registration`: scroll the screen's scroll container, not `window.scrollTo`.
- **Viewport units.** Inside the screen, "full height" means the screen's height. The panel
  establishes a size container; occurrences in the inventory switch to screen-relative height.
  Outside the shell (server render, fallback, bare routes) they must still mean the window.
- **Portals.** MUI portals render into a node inside the screen panel, set once through theme
  `defaultProps` (`container` for Modal-based components and Popper-based ones), plus any direct
  `createPortal` / `disablePortal` cases found. Result: dialogs, menus, tooltips and data-grid
  menus are clipped to and positioned within the screen.
- **Fixed elements.** Expected to work unchanged (see Constraints); verify each listed component.

### 3D code

- Port `stage.js`, `computer.js`, `desk.js`, `Computer.glb` and `tools/export_computer.py` from
  the prototype, with the prototype's behaviour (Scene 1 framing, power sequence timing, phone
  layout, reduced motion, room bounds, `addEasterEgg`) unchanged.
- The bezel's "Turn off monitor" button, the invisible "Turn on monitor" hit target, and their
  focus/keyboard behaviour come over as-is.

### Verification

Before calling it done, on desktop and phone sizes, check: Scene 1 on `/`, `/dashboard`, `/claim`
(with params), `/verify`; power-on lands on the loaded URL; in-screen navigation; login popup
renders bare and the main window updates; a dialog, a drawer (registration), a select, a
tooltip, a data-grid column menu, and a toast all stay inside the screen; the QR scanner gets the
camera only after power-on and stops on power-off; scroll-to-top on navigation; reduced motion;
WebGL-off fallback; no flash of the page before Scene 1; slow model (throttled) falls back to the
page after 10 s; JS disabled shows the page; a phone-style login (popup opened as a tab) stays
bare through its redirect; view-source and a rendered-DOM check still contain the page content;
`npm run lint` and `npm run check-types` pass.

## Left to the builder

- How to resolve the three.js version gap: adapt the ported code to `three@0.159`, or upgrade
  three and confirm r3f 8 / drei 9 still work for `components/HomePage/MNModel`. Prefer
  whichever leaves the existing 3D code untouched.
- Whether the 3D code stays vanilla three.js in a client component or moves to r3f.
- The mechanism for screen-relative heights (container query units, a CSS variable, or a
  Tailwind utility) as long as server/fallback rendering still uses the window.
- How the page tree is moved into the panel without double-mounting (e.g. the shell renders
  the panel itself and receives the page as children).
- File layout (suggested: `components/Monitor/`, `public/models/Computer.glb`, `tools/`).
- Exact portal plumbing per MUI component.
