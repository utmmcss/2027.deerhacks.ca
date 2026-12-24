# DeerHacks

[![DeerHacks Image](public/backgrounds/collage_close.jpg)](https://deerhacks.ca)

> DeerHacks Hackathon 2026 Dashboard

[![Build Status](https://api.netlify.com/api/v1/badges/e85686f6-63b4-4028-94f2-c27d34c488d7/deploy-status)](https://app.netlify.com/sites/deerhacks/deploys)
[![Website Status](https://img.shields.io/website?down_color=red&down_message=offline&up_color=green&up_message=online&url=https%3A%2F%2Fdeerhacks.ca)](https://deerhacks.ca)

## Open Source & Attribution

This project is an open source archive of the DeerHacks Website & Dashboard and is licensed under the [GPL v3.0 License](LICENSE). We also ask that you keep the footer attribution to the original creators if you decide to use this project for any derivative works.

## Setup

1. Run `npm install` to install dependencies
2. Install all the required workspace `@recommended` extensions
3. Add the required `.env.local` file (see format below)

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Going Full Stack

The DeerHacks dashboard leverages the [DeerHacks Backend](https://github.com/utmmcss/deerhacks-backend) and [DeerHacks CMS](https://github.com/utmmcss/deerhacks-cms) to provide a full stack experience. To get started, follow the instructions in the respective repositories.

Ensure that the ports and environments are configured to work with each other.

## Discord OAuth2 Configuration

The frontend redirects users to Discord for authentication. The OAuth2 URL configuration is critical.

### Required OAuth2 Scopes

The `NEXT_PUBLIC_DISCORD_OAUTH2_URL` **must** include these scopes:

| Scope | Purpose |
|-------|---------|
| `identify` | Read user's Discord ID, username, avatar |
| `email` | Read user's email address |
| `guilds.join` | **Required** for backend to add users to Discord server |

### OAuth2 URL Format

```
https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_CALLBACK_URL&response_type=code&scope=identify+email+guilds.join
```

**Important Notes:**
- The `redirect_uri` must be URL-encoded (e.g., `http%3A%2F%2Flocalhost%3A3000%2Flogin%2Fcallback`)
- The `redirect_uri` must be registered in Discord Developer Portal → OAuth2 → Redirects
- Use `+` or `%20` to separate scopes (both work)

### Common Issue

If users can log in but don't get added to the Discord server, check that `guilds.join` is in the OAuth URL. The backend will log:
```
AddToDiscord failed (status 403). Response body: {"message": "Missing required OAuth2 scope", "code": 50026}
```

**Fix:** Add `guilds.join` to the OAuth URL. Existing users must log out and back in to get a new token with the updated scopes.

## Environment Variables

Create a `.env.local` file:

```bash
# Backend API URL
NEXT_PUBLIC_DEERHACKS_BASE_URL=http://localhost:8080

# Discord OAuth2 URL (MUST include guilds.join scope!)
# Development:
NEXT_PUBLIC_DISCORD_OAUTH2_URL=https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Flogin%2Fcallback&response_type=code&scope=identify+email+guilds.join

# Production example:
# NEXT_PUBLIC_DISCORD_OAUTH2_URL=https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=https%3A%2F%2Fdeerhacks.ca%2Flogin%2Fcallback&response_type=code&scope=identify+email+guilds.join

# Feature toggles
NEXT_PUBLIC_TOGGLE_DASHBOARD=true
NEXT_PUBLIC_TOGGLE_SIGNUP_HACKER=true
NEXT_PUBLIC_TOGGLE_HACKER_PACK=true
```

### Getting Your Client ID

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application
3. Copy the **Application ID** (this is your Client ID)

### Registering Redirect URIs

1. Go to Discord Developer Portal → Your App → OAuth2 → Redirects
2. Add your redirect URLs:
   - `http://localhost:3000/login/callback` (development)
   - `https://yourdomain.com/login/callback` (production)

## Monitor Shell

Every page opens on a 3D retro computer in a dark room (Scene 1). Pressing its power button turns the
screen on and the site grows out of it to fill the window (Scene 2); Start > Shut Down… on the public pages,
or the round corner button elsewhere, turns it off again. It lives in `components/Monitor/` (stage, model loader, desk, entry rule) and
`styles/monitor.css`, wraps every page in `pages/_app.tsx`, and uses `public/models/Computer.glb`.

- **Entry setting** `NEXT_PUBLIC_MONITOR_ENTRY`: `always` (default, every page load starts in the
  room), `frontPageOnly` (only `/` starts in the room; other URLs open already on) or `remember`
  (like `frontPageOnly`, and `/` also opens on once this browser has powered on).
- **Bare routes** (`BARE_ROUTES` in `components/Monitor/entry.ts`, today `/login/callback`) never show
  the monitor, and a tab that first opens one stays plain for its lifetime (the Discord login popup).
- **Loading:** black until the room is ready; after 10 s, or without WebGL, the plain page is shown.
  Without JavaScript the plain page is shown too.
- **Pages inside the screen:** use `var(--screen-h)` instead of `100vh` for full height, and
  `useScreen()` (`components/Monitor/ScreenContext`) for the scroll container or the current scene.
  MUI pop-ups render inside the screen automatically (theme defaults in `styles/theme.ts`).
- **Check page:** `/dev/monitor-check` (development only) has one of every pop-up.
- **Model:** regenerate `Computer.glb` from `Computer.blend` with Blender:
  `blender -b Computer.blend --python tools/export_computer.py -- public/models/Computer.glb <bake-dir>`.
- **Tests:** `npm test` runs the entry rule and screen-mapping maths with Node's test runner (needs Node 22.18 or newer for its built-in TypeScript stripping; `.nvmrc` pins 20).

## Testing

Run the commands to catch any linting / type errors:

```bash
npm run lint
npm run check-types
```

These commands are run before pushing with `husky` and in our CI/CD pipeline with `GitHub Actions`.

## Public site look

The public pages (`/` and its Schedule, Code of Conduct and Privacy popups) look like a Windows 95 desktop (teal `#008080` desktop, `#C0C0C0` window faces with white/grey/black bevels, navy `#000080` to `#1084D0` title bars) seen through a camcorder frame (REC dot, timer, tracking band, scanlines; all motion stops under `prefers-reduced-motion`). Headings and camcorder text use VT323; body text uses Tahoma. The pieces are in `components/Retro/win95/` (`Window`, `PixelDeer`, `PixelWinterScene`, `CamcorderOverlay`); `RetroNav` is the taskbar, `RetroFooter` the footer strip, and the shell is `components/Retro/RetroLayout.tsx`. Styles are in `styles/retro.css` and the MUI theme in `styles/retroTheme.ts`; the monitor's "Loading into DeerHacks" boot screen is `components/Monitor/BootScreen.tsx`. The dashboard, login and status pages use the same shell; `styles/xpTheme.ts` styles the MUI controls on the dashboard. `/dev/retro-kit` (development only) shows every piece.

- **Home toggle** `NEXT_PUBLIC_TOGGLE_FULL_HOME`: `false` (default) shows the retro coming-soon page at `/`; `true` shows the full home page.
- **Event date and schedule tracks:** edit `EVENT_DATE_LABEL` and `SCHEDULE_TRACKS` in `components/Retro/content.ts`.
