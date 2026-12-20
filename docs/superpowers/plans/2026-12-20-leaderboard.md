# Leaderboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/dashboard/leaderboard` page showing the top 20, the viewer's rank, and a live claims feed, with the hidden state.

**Architecture:** Read-only over existing backend endpoints `GET /leaderboard` and `GET /leaderboard/recent`. House data layer (types → `api/schema.ts` → `hooks/Leaderboard/`), then one page in the dashboard look, linked from the Workshop Points tile.

**Tech Stack:** Next.js pages router, MUI v5 (per-component imports), TanStack Query via `useAPI()`.

**Spec:** `docs/superpowers/specs/2026-12-20-leaderboard-design.md`

## Global Constraints

- No backend changes. No commits, pushes or PRs (leave everything uncommitted).
- Import MUI per component (`@mui/material/Box`), never the barrel; Prettier: no semicolons, single quotes, width 100; imports sorted by `simple-import-sort`.
- Poll every 5 s (`refetchInterval: 5_000`), matching the backend snapshot.
- Copy: hidden for hackers → "Leaderboard opens soon"; staff banner → "Hidden from hackers".
- Use `var(--screen-h)`, not `100vh`.

## Review Focus

- Backend answers 503 before its first snapshot → page shows an error/retry message, not a crash or endless spinner.
- Staff (`me: null`) → no "your rank" card; hackers with no points (`me.rank: null`) → "Unranked — earn points to join".
- Empty `top` / empty `recent` → short empty-state lines, not blank boxes.
- Users with no avatar (`avatar_url: ""`) → MUI `Avatar` falls back to the first letter of the username.
- Logged out → 401 page; `toggles.dashboard` off → 404 page (same as `pages/dashboard/workshop-qr`).

No unit tests: the repo has no component tests and the logic is display branching; verification is lint, check-types and the browser checks in Task 2.

---

### Task 1: Data layer

**Files:**
- Modify: `types/Leaderboard/index.ts`
- Modify: `api/schema.ts` (the `leaderboard` group)
- Create: `hooks/Leaderboard/useLeaderboard.ts`, `hooks/Leaderboard/useLeaderboardRecent.ts`

**Interfaces:**
- Produces:
  - `type RecentClaim = { username: string; avatar_url: string; event_title: string; points: number; at: string }`
  - `type LeaderboardRecentResp = { visible: boolean; updated_at?: string; recent?: RecentClaim[] }`
  - schema entry `leaderboardRecentGet: async () => LeaderboardRecentResp` (`GET`, `DH_BE`, `/leaderboard/recent`)
  - `useLeaderboard(props?: { enabled?: boolean })` → `useAPI().useQuery(['leaderboardGet', null], { enabled, refetchInterval: 5_000, staleTime: 0, retry: false })`
  - `useLeaderboardRecent(props?: { enabled?: boolean })` → same options on `['leaderboardRecentGet', null]`

- [ ] **Step 1:** Add the two types, the schema entry and the two hooks as above.
- [ ] **Step 2:** Run `npm run check-types`. Expected: exit 0.

### Task 2: Page and dashboard link

**Files:**
- Create: `pages/dashboard/leaderboard/index.tsx`
- Modify: `components/Dashboard/TilePoints/index.tsx`

**Interfaces:**
- Consumes: `useLeaderboard`, `useLeaderboardRecent` from Task 1; `useAuth`, `useFeatureToggle`, `Navbar`, `Starfield`, `FullPageSpinner`, `Error401Page`, `Error404Page` exactly as `pages/dashboard/workshop-qr/index.tsx` uses them.

- [ ] **Step 1: Page shell.** Copy the guard order and the `Head` / `Starfield` / `Container` / `Navbar` shell from `pages/dashboard/workshop-qr/index.tsx` (no admin-only guard: any logged-in user may open it). Title: `Leaderboard | DeerHacks`. Enable both hooks only when `authenticated`.
- [ ] **Step 2: States.** `resp.visible === false && !resp.top` → centered "Leaderboard opens soon" card. `resp.visible === false && resp.top` (staff preview) → MUI `Alert severity="warning"` "Hidden from hackers" above the board. Query error → "Leaderboard isn't ready yet. It will retry in a few seconds." (polling keeps retrying).
- [ ] **Step 3: Board.** Grid: left `md={8}` the "your rank" card (when `me` is non-null: `#rank` or "Unranked — earn points to join", points, connections) then a list of `top` rows (rank, `Avatar` with `src={avatar_url || undefined}` and the initial as child, username, connections, points). Right `md={4}` "Recent claims" list from `recent`: avatar, `username +points`, `event_title`, relative time from `at`. Use the dark glass `Paper` style from `TilePoints`.
- [ ] **Step 4: Link.** In `TilePoints`, add an outlined `Button component={NextLink} href="/dashboard/leaderboard"` labelled "View leaderboard" under the points.
- [ ] **Step 5: Static checks.** Run `npm run lint` and `npm run check-types`. Expected: both exit 0.
- [ ] **Step 6: Browser, visible.** With the backend on :8080 and `leaderboard_visible` set to `true` (`PUT /admin/settings/leaderboard_visible` or SQL), open `http://localhost:3000/dashboard/leaderboard` logged in as admin `k_rious`; seed test points with SQL if the board is empty. Expected: rows and feed render real data and update within ~5 s of a new adjustment.
- [ ] **Step 7: Browser, hidden.** Set `leaderboard_visible` to `false`. Expected: admin sees the "Hidden from hackers" banner over the board. To see the hacker view, temporarily set `k_rious` status to `accepted` via SQL, reload, expect "Leaderboard opens soon", then restore status to `admin` and `leaderboard_visible` to its original value.
