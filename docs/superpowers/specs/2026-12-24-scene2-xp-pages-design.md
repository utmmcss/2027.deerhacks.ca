# Scene 2 pages in the XP look

Approved in chat on 2026-12-24.

## Intent
Every page shown on the monitor (Scene 2) should look like the Windows XP desktop that home, schedule and code of conduct already use, so clicking Login doesn't drop people out of it. The reason is our reading of the request, not something the user stated.

## Goals
- Login, then the dashboard and its pages, then the small screens: three pieces, in that order. Login is shown to the user before the dashboard starts.
- Behaviour, content and links stay the same unless listed below.

## Non-goals
- Backend changes. New dashboard features. Changes to Scene 1. Commits (only when the user asks).

## Design
**Login** (piece 1)
- An XP window on the black desktop with the deer art, flowers and taskbar. One screen, no page scroll.
- Contents: deer icon, "Welcome to DeerHacks", one line on why to log in, any message, "Continue with Discord", and the existing agreement sentence linking Code of Conduct and Privacy Policy.
- Kept: Discord popup, return to the `redirect` page, auto-redirect when already logged in, 404 when the dashboard toggle is off, button locked and warning shown when applications are paused, and the `context` messages (`auth`, `unverified`, `busy`, anything else).
- Messages are XP alerts inside the window. The window's × goes home.
- While the session is checked: the same desktop with a small progress-bar window.

**Dashboard** (piece 2)
- Each tile is a small XP window with the same content and links. The taskbar replaces the old top bar.
- Logged in, the Start menu shows Dashboard and Log Off instead of Login.
- Registration is an XP setup wizard with the same questions, steps and saving.
- Users, scanner, leaderboard, dashboard schedule and workshop QR each get one large window with XP controls. Admin tables stay dense.

**Small screens** (piece 3)
- Claim, verify, applications paused, error and offline pages are XP message boxes. Loading is an XP progress bar.

## Approaches
1. **Move each page into the existing retro layout and restyle its parts (picked).** Reuses the window, taskbar and theme already built. Most work is in the dashboard tiles, which set their own dark colours.
2. **Only swap the theme.** Much less work, but tiles hardcode dark colours, so the result would be half dark, half beige.
3. **Open login and dashboard as popups on the home desktop.** Closest to a real desktop, but these pages need their own URLs for redirects, refresh and the Discord flow.

## Left to the builder
Exact sizes, spacing and phone layout, as long as nothing overflows at the sizes the home page was checked at.
