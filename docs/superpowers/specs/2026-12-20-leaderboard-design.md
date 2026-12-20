# Leaderboard (dashboard) — design

**Why:** make points visible so hackers go to workshops and events. How points are earned is still being
decided by the team; the leaderboard does not care, it shows whatever the backend counts as earned
(workshop/event QR claims + staff manual adjustments). Spending (prize redemptions) never lowers rank.

**Goals**
- A dashboard page `/dashboard/leaderboard`: top 20 (avatar, username, points, connections), the
  viewer's own rank and points pinned above the list, and a live feed of recent claims.
- Refreshes every 5 s, matching the backend snapshot.
- Hidden state: while `leaderboard_visible` is false, hackers see "Leaderboard opens soon"; admins and
  moderators see the full board with a "Hidden from hackers" banner (the backend already serves this).
- Link to it from the existing Workshop Points tile on the dashboard.

**Non-goals:** rewards catalog or self-serve claiming (staff keep using the Prize Redemption deduction on
the Users page); games or new ways to earn points; a public retro page (every leaderboard endpoint
needs login); backend changes.

**Approaches considered**
- Dashboard page (picked): login is required anyway, and the dashboard already has the points tile and
  admin tooling.
- Retro public page: would still force login and clash with the public, logged-out retro site.
- Expanding the dashboard tile in place: too cramped for 20 rows plus a feed.

**Built the house way:** `types/Leaderboard` (add the recent-claims type) → `api/schema.ts`
(`leaderboardRecentGet` for `GET /leaderboard/recent`) → `hooks/Leaderboard/` hooks polling every 5 s →
page using the dark MUI dashboard look (Starfield, Navbar), per-component MUI imports.

**Left to the builder:** exact layout and copy; loading and error states (the backend answers 503 before
its first snapshot).
