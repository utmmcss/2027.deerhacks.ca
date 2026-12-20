# DeerHacks 2027 site — todo

Right now the site's job is getting people to apply. It also needs the pages hackers use during the event.

## Navigation
- [ ] Taskbar buttons next to Start for the 3–4 main pages (always visible)
- [x] Desktop folder icons on the home hero (user changed their mind 2026-12-20; was "no desktop icons")
- [ ] Mobile keeps the Start menu
- [ ] Login / Apply reachable from the taskbar, not only from the Start menu or Hero

## Missing pages: before the event (applying)
- [ ] **Prizes & tracks:** what you can win and the themes
- [ ] **Venue & travel:** where on the UTM campus, parking, transit, travel reimbursement, overnight stay
- [ ] **Sponsors:** current sponsors plus a "Sponsor us" pitch (`SPONSOR_CONTACT` already exists in `components/Retro/content.ts`)
- [ ] **Team:** organizers (the old `components/HomePage/Team` can be a starting point)
- [ ] **Volunteer & mentor:** explain the roles, link to signup (`signupVolunteer` / `signupMentor` toggles exist)
- [ ] **Judging & rules:** criteria, submission rules (or fold into `/code`)
- [ ] **Past years / gallery:** photos via the existing `usePhotoList` hook
- [ ] MLH trust badge back on the site (old `components/HomePage/MLHBadge`); check MLH's current requirements

## During the event: remake in the retro style
These exist already (mostly under `/dashboard`) and need redoing:
- [ ] Schedule (`/schedule`, `/dashboard/schedule`)
- [ ] Profile / account (dashboard account modal, check-in QR)
- [ ] Points & leaderboard (`/dashboard/leaderboard`)
- [ ] Workshop claim (`/claim`)
- [ ] Hacker pack, Devpost and other dashboard tiles
- [ ] Decide what the nav shows during the event versus before it (e.g. Schedule / Profile / Leaderboard instead of Prizes / Venue)
