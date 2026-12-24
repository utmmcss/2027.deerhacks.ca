# XP Dashboard Implementation Plan

> **For agentic workers:** use superpowers:executing-plans to implement this plan task by task.

**Goal:** Move the dashboard and its six pages into the Windows XP desktop look, with nothing changed in what they do.

**Architecture:** `DashboardLayout` wraps `RetroLayout` with an XP MUI theme (`styles/xpTheme.ts`, extends `retroTheme`). The theme restyles MUI controls everywhere, including dialogs and menus that portal outside `.retro-theme`. Each tile and page sits in a `Window`. Hardcoded dark colours are removed file by file.

**Tech Stack:** Next.js pages router, MUI v5, x-data-grid, Tailwind, the `win-*` classes in `styles/retro.css`.

**Spec:** `docs/superpowers/specs/2026-12-24-scene2-xp-pages-design.md` (piece 2)

## Global Constraints

- Same content, links, gating, questions, steps, saving and API calls. No backend changes, no new features.
- Home and login must look exactly as they do now.
- Admin tables stay dense. The workshop QR code stays black on white.
- Nothing overflows sideways from 1280x720 down to 360x640. Nothing hides behind the 40px taskbar.
- No commits. Lint, types and tests stay clean.

## Review Focus

- Logged out, or session expired, on a dashboard page: still sent to `/login?context=auth`.
- Start menu on home: login state is not fetched there, so it shows Login unless a user is already cached.
- Phone registration: the bottom bar and its drawer clear the taskbar.
- Workshop QR in fullscreen: plain white, no window frame.
- A long name or email: truncates inside its window.

## Tasks

### 1. Shell

- Create `styles/xpTheme.ts` (default export, MUI theme): Button, IconButton, Chip, Alert, Dialog, DialogTitle, Paper, Menu, Popover, DataGrid, Tabs, Switch, Pagination, Drawer, OutlinedInput, Accordion, CardContent.
- Create `components/Dashboard/DashboardLayout/index.tsx`: props `{ title, children, maxWidth?: number | false }`.
- `RetroLayout`: add `theme?: Theme`, default `retroMuiTheme`.
- `content.ts`: add the seven dashboard routes to `RETRO_PAGES`, and `startMenuAccount(loggedIn: boolean)` returning Login, or Dashboard + Log Off. Test both in `content.test.mjs`, failing first.
- `RetroNav`: use it. Log Off calls `useUserLogout`, same error toast as before. Open dashboard page gets a task button.

### 2. Tiles and dialogs

- Create `components/Dashboard/TileWindow/index.tsx`: `Window` that fills its grid cell, optional link.
- Move every `Tile*` into it. Move `Modal`, `ModalAccount`, `ModalChecklist`, `ModalQRCode`, `ModalScanner`, `ModalTips`, `EmailModal` to theme colours.
- `pages/dashboard/index.tsx`: new layout, no Navbar or Starfield.

### 3. Registration wizard

- One window: step list on the left, the open step on the right, Back / Next at the bottom. Forms, guards and saving untouched.

### 4. Leaderboard, scanner, schedule, users, workshop QR

- One large window each, light status colours in the users table.

### 5. Check

- `npm run lint`, `npm run check-types`, `npm test`.
- Logged in, in Chrome: every page at desktop and phone size, dialogs opened, no console errors, no sideways overflow. No saves against real data.
- Update the repo `CLAUDE.md` line on the dashboard's look. Append the devlog.
