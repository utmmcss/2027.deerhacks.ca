# Scene 2 reskin: Windows 95 desktop under a camcorder frame

Replaces the "late-90s keepsake drawer" look from `2026-12-19-retro-site-design.md`. Reference images: the user's ChatGPT mockups "1. Windows 95/98 desktop" and "10. VHS / camcorder" (minus its forest photo).

## Intent
When the monitor turns on (Scene 2), the site should feel like an actual old PC caught on a home-video tape. The current paper-scrapbook look isn't the retro the team wants. The public pages (`/`, `/code`, `/privacy`, `/schedule`) change; the dashboard, login and the 3D room (Scene 1) don't.

## Goals
- **Win95 leads.** The page is a teal desktop. Each section sits in its own grey bevelled window with a navy title bar. The nav is a Start button and taskbar.
- **Camcorder is a thin layer over everything:** REC dot plus a running tape timer top-left, white corner brackets, faint scanlines, and a tracking-glitch band that sweeps by now and then.
- A pixel-art deer, used in the hero and as the window/taskbar icon.
- The same behaviour as today: pre-register still works, toggles (`fullHome`, `dashboard`, `signupHacker`, `applicationsPaused`) still gate the same things, and the plain-page fallback still works when WebGL fails.

## Non-goals
- The dashboard, login, Scene 1 room, the boot screen ("Loading into DeerHacks…"; a Win95-style boot screen is a possible follow-up), and copy changes.
- Real window behaviour: minimise/maximise/close buttons, dragging, resizing. They are decoration only.

## Anti-goals (a failure even if it works)
- Text that's hard to read because of glitches, fringing or scanlines.
- A parody or cheap-looking result. It should look like a polished site a designer would ship.
- Breaking the monitor scene, the scroll inside `.monitor-scroll`, or the plain-page fallback.
- Motion for people who have turned it off.

## Approaches
- **A. Win95 leads, camcorder as overlay (picked by the user).** Desktop, windows and taskbar make up the page; the camcorder look is a frame on top. Reads well, gives every section an obvious container, and keeps effects off the text.
- **B. Camcorder leads.** Near-black page with big glowing on-screen-display text; Win95 only in controls (sign-up dialog, FAQ windows). Dropped: dark full-bleed pages need a background image to not feel empty, and that's the part of the VHS mockup the user disliked.

## The design (as approved)
- **Home / Coming Soon:** teal desktop, camcorder frame over it. A large "DeerHacks 2027" window holds a pixel winter scene with the deer, the date line (`EVENT_DATE_LABEL`) and a "Pre-register" dialog (replaces the ticket). The three event photos stay, shown in a "Past DeerHacks" window (replaces the polaroids).
- **Full home (behind `NEXT_PUBLIC_TOGGLE_FULL_HOME`):** Hero, About, Schedule, FAQ, Sponsors become windows you scroll past. FAQ items open like folders (expand/collapse, keyboard-operable).
- **Nav:** taskbar along the bottom with a Start button. Start opens a menu with the same links as today plus Login. Same menu on mobile and desktop. The taskbar clock shows local time.
- **Type:** headings and camcorder overlay text in VT323 (Google Fonts); body in a Win95-style system stack (`Tahoma, Verdana, 'Segoe UI', sans-serif`). Red/cyan colour fringing only on large headings.
- **`/code`, `/privacy`, `/schedule`:** their content inside windows on the same desktop; `/schedule` event cells and modal restyled to grey/navy.

## Constraints
- No commits, pushes, stashes or branch switches. The monitor-shell work is staged; leave the index alone.
- Stay inside the existing structure: `RetroLayout` is the shared shell for all four pages; `styles/retro.css` holds the tokens (it redefines the shared Tailwind tokens like `--background`); `styles/retroTheme.ts` is the MUI theme for these pages. Keep the file and component names.
- The site is a real DOM page projected onto the 3D screen via a transform on `.monitor-page`; it scrolls inside `.monitor-scroll`. The overlay and taskbar must stick to the screen, not scroll away, in both monitor and plain mode.
- Keep lint 0 errors, `check-types` clean, `npm test` green, production build OK.
- Accessibility: AA contrast (black on #C0C0C0 and white on navy both pass), visible keyboard focus (Win95 dotted focus box is fine), decorative title-bar buttons and the whole overlay `aria-hidden`, Start menu operable by keyboard and closes on Escape and on route change, `prefers-reduced-motion` turns off blinking, the tracking band and any flicker.

## Builder's calls (made by Claude, not the user; correct freely)
- **Palette:** desktop teal #008080; window face #C0C0C0; bevel light #FFFFFF, shadow #808080, dark #000000; title bar navy #000080 fading to #1084D0; text #000000; REC red #FF2A2A; overlay text white.
- **No new dependency** (e.g. 98.css): the bevels, title bars and buttons are a few box-shadows, done in `retro.css`.
- **Pixel art** (deer, winter scene, small icons) as hand-authored inline SVG on a pixel grid, so it's crisp at any size; the team can swap in real pixel-art PNGs later.
- **Keepsakes** (Polaroid, TicketStub, Cassette, StickyNote, Sticker, PaperCard) are replaced by a small set of Win95 pieces: window, button, text field, dialog, taskbar/Start menu, icon. Remove keepsakes nothing uses any more; `/dev/retro-kit` becomes the showcase for the new pieces (still 404 in production).
- **Fonts:** add VT323 to the Google Fonts import and drop Caveat if nothing outside `components/Retro` uses `font-hand`. Keep Fraunces: the boot screen (`styles/monitor.css`, out of scope) still uses it. Grep `font-display`/`font-serif`/`font-hand` outside `components/Retro` before changing Tailwind font families.
- **Check positioning first:** a `position: fixed` overlay/taskbar inside `RetroLayout` should pin to the screen in monitor mode (`.monitor-page` is transformed) and to the viewport in plain mode; confirm in a browser before building on it.
- **Overlay:** one decorative element rendered by `RetroLayout`, pointer-events none. The REC timer counts up from page load (HH:MM:SS). The tracking band sweeps roughly every 8–12 s.
- **Open items from the last hand-off that this touches:** the mobile menu not closing on route change is fixed by the new Start menu; the old dark footer on `/dev/retro-kit` goes away with the new showcase.

## Left to the builder
Exact layout and sizes per breakpoint, window titles, icon choices, how the footer content (links, socials) fits (a small window or the Start menu), and how sponsors are laid out in their window.

## Verification
Check `/`, `/code`, `/privacy`, `/schedule` (and the full home with the toggle on) in monitor mode and plain mode, in Chrome and Playwright WebKit, at desktop and phone widths, with reduced motion on and off.
