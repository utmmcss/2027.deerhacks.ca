# Desktop deer speech bubbles

**Status:** approved by the user in chat on 2026-12-26. Small change, so the plan is in this file too.

**Why:** give the desktop deer more personality and make people want to poke it.

## Approaches
- **Its own written lines (picked):** no running cost, and it can't say anything we didn't write.
- **Visitors chat with it:** needs an AI service, a budget and moderation. A separate, much bigger project.

## Design
- A cream XP balloon with a pixel tail above the deer's head. It follows the deer and stays on screen. With no room above, it goes below the deer's feet with the tail on top.
- Clicking always gets a line; every fifth click (when it trips) gets an annoyed one.
- It often (70%) comments on being picked up, crashing, stealing the cursor and being woken.
- Snacking, hacking, sleeping ("zzz") and idle remarks are its own idea: at most one a minute.
- 4 seconds each, one at a time, no line twice in a row (except "zzz").
- About 30 lines, in the Command Prompt's dry voice, in `components/Retro/home/deerLines.ts`.
- Clicks pass through. Screen readers get only the replies to a click.
- Silent under reduced motion, where the deer stands still.
- Our call: no bubble while a window covers the deer, since it would seem to come from the window.

## Plan
1. `deerLines.ts` + `deerLines.test.mjs`: `LINES: Record<Topic, string[]>` and
   `say(topic, { last, since }, random: () => number): string | null`.
   Tests: clicks always answered, own remarks wait a minute, no repeats, lines short enough for the balloon.
2. `DesktopDeer.tsx`, `styles/retro.css`: draw it. Check in the browser: click, fifth click, drag,
   screen edges, high window, covered deer, phone width, reduced motion.
3. Update `CLAUDE.md`. Lint, type check, tests. No commit unless asked.
