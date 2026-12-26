# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

DeerHacks hackathon website and dashboard: Next.js (pages router, webpack), React, TypeScript, MUI v5, Tailwind (preflight off), TanStack Query, three.js via react-three-fiber. The backend (`deerhacks-backend`) and CMS (`deerhacks-cms`) are separate repos; `.env.local` points at them (format in README.md).

## Commands

```bash
npm run dev            # next dev --webpack on :3000
npm run lint           # eslint . (CI + husky pre-push)
npm run check-types    # tsc --noEmit (CI + husky pre-push)
npm test               # node --test: every *.test.mjs
node --test components/Monitor/entry.test.mjs   # one test file
npm run build          # next build --webpack
```

- Tests are plain `*.test.mjs` files next to the code that import `.ts` modules directly, so they need Node 22.18+ (built-in type stripping) even though `.nvmrc` says 20. Only pure helpers are tested (monitor entry rule, screen-mapping maths, timeline, retro content); there are no component tests.
- `npm run build` writes to the same `.next` folder as a running dev server and breaks it. If the dev server is up, build in a copy of the repo instead.

## Code conventions enforced by lint

- Never import from the `@mui/material` or `@mui/icons-material` barrels; import per component (`@mui/material/Button`). `no-restricted-imports` errors on it.
- Imports are sorted by `simple-import-sort` in groups: `next`/`react`, then `@mui`, then other packages and `@/` aliases, then relative, then CSS.
- Prettier: no semicolons, single quotes, width 100. The `@/*` path alias maps to the repo root.

## Architecture

### Data layer
`api/schema.ts` is a typed contract mapping endpoint names (e.g. `'eventList'`, `'userGet'`) to fetch functions built on `api/useFetch.ts` (`base: 'DH_BE' | 'DH_CMS' | 'CUSTOM'`, cookies included for the backend). `api/client.ts` wraps it in an `API` class that exposes typed `useQuery([name, args])` / `useMutation(name)` over TanStack Query; `contexts/API` provides the instance. Request and response types live in `types/<Domain>`. Each endpoint gets a thin hook in `hooks/<Domain>/` that calls `useAPI().useQuery(...)`. To add an endpoint: types, then a schema entry, then a hook.

### App shell (`pages/_app.tsx`)
Provider order: API, MUI theme, Toast, FeatureToggle, Auth, `MonitorHost`, then the page. Feature toggles (`contexts/FeatureToggle`) are read once from `NEXT_PUBLIC_TOGGLE_*` env vars (dashboard, signups, `fullHome`, `applicationsPaused`, ...). Every page uses the retro look, so there is no shared footer. Dashboard pages get it from `components/Dashboard/DashboardLayout`, with their MUI controls, dialogs and tables styled by `styles/xpTheme.ts`. The one-message pages (errors, offline, paused, claim, verify) use `components/Retro/DesktopScreen` (the home desktop with its deer) with a `MessageBox` or `LoadingDialog`. Login is `components/Retro/LoginScreen`, laid out like the XP welcome screen.

### Monitor shell (`components/Monitor/`, `styles/monitor.css`)
Every page is wrapped by `MonitorHost`. Scene 1 is a three.js room with a retro computer (`public/models/Computer.glb`). Its power button morphs the real page out of the CRT glass to fill the window (Scene 2). The site always renders as real DOM inside `.monitor-page` > `.monitor-scroll`; `engine/stage.ts` maps it onto the screen with a CSS homography during the morph.
- Inside the screen, pages use `var(--screen-h)` instead of `100vh`, and `useScreen()` (`ScreenContext`) for the scroll container, the current scene and `powerOff()`. MUI pop-ups are retargeted into the screen by defaults in `styles/theme.ts`.
- `entry.ts` decides where a load starts (`NEXT_PUBLIC_MONITOR_ENTRY`: `always` | `frontPageOnly` | `remember`). `BARE_ROUTES` (the Discord `/login/callback` popup) never show the monitor. Without WebGL, or after a 10 s load timeout, the plain page is shown.
- Power-off is Start > "Shut Down…" in the retro taskbar on retro pages, and a floating corner button on any page without `.retro-theme`.
- `/dev/monitor-check` and `/dev/retro-kit` are development-only check pages.

### Retro public pages (`components/Retro/`, `styles/retro.css`, `styles/retroTheme.ts`)
A Windows XP (Luna) desktop: beige windows and a blue taskbar, on a pixel-art hill wallpaper on the home, status and message pages and pure black elsewhere. `RetroLayout` is the shell, `RetroNav` the taskbar and Start menu, `Popups.tsx` the draggable windows (Pre-register, Schedule, Code of Conduct, Privacy, Past DeerHacks, Sponsors; open one with `<PopupLink name>` inside `RetroLayout`, or by URL with `/?open=<name>`; `next.config.js` redirects the old `/schedule`, `/code` and `/privacy` URLs there), and `win95/` holds `Window` and the pixel-art pieces. The home hero (`home/Hero.tsx`) is a programmer's messy XP desktop: `public/home/desktop/wallpaper.webp`, the site's links in a tidy left column, and joke files around them (`JUNK_FILES` in `content.ts`, their contents in `home/Mess.tsx`; the Command Prompt takes typed commands from `home/commands.ts`, and the hidden ones found are kept in localStorage by `home/secrets.ts` and listed in the Recycle Bin). Wide screens start with the `LEFT_OPEN` windows open. A pixel deer (`home/DesktopDeer.tsx`, behaviour in `home/pet.ts`, speech bubble lines in `home/deerLines.ts`, frames in `public/home/desktop/deer-sprite.png`) wanders along the taskbar behind the icons and windows. It can be dragged and dropped onto a window's top edge, and then takes the `z-index` one above that window (windows use every other level, from 20; the taskbar is 60). Dragging a mouse on the empty desktop draws a selection box that highlights icons (`home/DesktopSelection.tsx`). Pre-register is a popup like the others, and every open popup gets a taskbar button (`usePopups()`) that minimizes or restores it as in XP. Icons (`win95/XpIcon.tsx`, matched to links by `LINK_ICONS` in `content.ts`) are pixel-art strips, `public/home/desktop/icons-16.png` and `icons-24.png`, drawn by `docs/arcade/make_icons.py`; show them only at 16, 32 or 48px so their pixels stay whole and match the deer's. Styles are scoped under `.retro-theme`; site-wide rules use `html:has(.retro-theme)` to tell retro pages from the others. All motion stops under `prefers-reduced-motion`. The event date and schedule tracks are edited in `components/Retro/content.ts`.

## Repo notes

- Design specs and implementation plans are in `docs/superpowers/` and `docs/plans/`. `.superpowers/` holds git-ignored working files from agent sessions.
- To regenerate the computer model, use Blender: `blender -b Computer.blend --python tools/export_computer.py -- public/models/Computer.glb <bake-dir>`.
