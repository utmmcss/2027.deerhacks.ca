// Type imports only, so `node --test` can load it directly.
import type { XpIconName } from './win95/XpIcon'

export const EVENT_DATE_LABEL = 'Winter 2027 · dates soon'

export const SCHEDULE_TRACKS: string[] = [
  'Day 1 · Opening & hacking',
  'Day 2 · Workshops & hacking',
  'Day 3 · Demos & closing',
]

/** Dashboard pages, by the name their taskbar button shows. */
export const DASHBOARD_PAGES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/leaderboard': 'Leaderboard',
  '/dashboard/registration': 'Registration',
  '/dashboard/scanner': 'QR Scanner',
  '/dashboard/schedule': 'Schedule',
  '/dashboard/users': 'Users',
  '/dashboard/workshop-qr': 'Workshop QR',
}

/** The site's own popups (Popups.tsx). `/?open=<name>` opens one on load. */
export const POPUP_NAMES = ['past', 'schedule', 'sponsors', 'code', 'privacy', 'preregister'] as const
/** Popups behind the joke files on the home desktop (home/Mess.tsx). */
export const JUNK_NAMES = ['todo', 'main', 'cmd', 'zip1', 'zip2', 'zip3', 'homework', 'copy', 'bin'] as const
export type PopupName = (typeof POPUP_NAMES)[number] | (typeof JUNK_NAMES)[number]
export const isPopupName = (v: unknown): v is PopupName =>
  [...POPUP_NAMES, ...JUNK_NAMES].includes(v as PopupName)
export const popupHref = (name: PopupName) => `/?open=${name}`

/** Opens a page, or a popup over the current page. */
export type NavLink = { label: string } & ({ href: string } | { popup: PopupName })

export const SPONSOR_CONTACT = 'mailto:mcss@utmsu.ca'

/** The home desktop's icons, also the left column of the Start menu. */
export const desktopLinks = (applyOpen: boolean): NavLink[] => [
  applyOpen ? { label: 'Apply', href: '/login' } : { label: 'Pre-register', popup: 'preregister' },
  { label: 'Schedule', popup: 'schedule' },
  { label: 'Code of Conduct', popup: 'code' },
  { label: 'Past DeerHacks', popup: 'past' },
  { label: 'Sponsors', popup: 'sponsors' },
]

/** Joke files strewn over the home desktop. x and y are % of the desktop, used on wide screens. */
export const JUNK_FILES: {
  label: string
  icon: XpIconName
  popup: PopupName
  x: number
  y: number
}[] = [
  { label: 'deerhacks_ FINAL.zip', icon: 'zip', popup: 'zip1', x: 10, y: 3 },
  { label: 'deerhacks_ FINAL_v2.zip', icon: 'zip', popup: 'zip2', x: 18.5, y: 11 },
  { label: 'USE THIS ONE.zip', icon: 'zip', popup: 'zip3', x: 11.5, y: 27 },
  { label: 'todo.txt', icon: 'document', popup: 'todo', x: 28, y: 4 },
  { label: 'main (copy) (2).py', icon: 'document', popup: 'main', x: 24, y: 33 },
  { label: 'homework', icon: 'folder', popup: 'homework', x: 14.5, y: 50 },
  { label: 'node_modules', icon: 'folder', popup: 'copy', x: 29, y: 47.5 },
  { label: 'Command Prompt', icon: 'terminal', popup: 'cmd', x: 7, y: 72 },
  { label: 'Recycle Bin', icon: 'bin', popup: 'bin', x: 92, y: 85 },
]

/** Windows already open when the home page loads on a wide screen, back to front. */
export const LEFT_OPEN: PopupName[] = ['main', 'todo', 'copy', 'cmd']

/** The rest of the site, in the Start menu's right column. */
export const startMenuLinks = (fullHome: boolean): NavLink[] => [
  ...(fullHome
    ? [
        { label: 'About', href: '/#about' },
        { label: 'FAQ', href: '/#faq' },
      ]
    : []),
  { label: 'Privacy', popup: 'privacy' },
]

export const LINK_ICONS: Record<string, XpIconName> = {
  'Pre-register': 'mail',
  Apply: 'mail',
  Schedule: 'calendar',
  'Code of Conduct': 'document',
  'Past DeerHacks': 'folder',
  About: 'globe',
  FAQ: 'question',
  Sponsors: 'people',
  Privacy: 'lock',
}

/** Hackers can apply now; until then the site collects emails instead. */
export const applicationsOpen = (t: {
  dashboard: boolean
  signupHacker: boolean
  applicationsPaused: boolean
}) => t.dashboard && t.signupHacker && !t.applicationsPaused

/** Start menu entry for the visitor's account. Log Off sits next to Dashboard in the menu itself. */
export const accountLink = (loggedIn: boolean) =>
  loggedIn ? { label: 'Dashboard', href: '/dashboard' } : { label: 'Login', href: '/login' }

/** Camcorder tape counter: whole seconds as HH:MM:SS; hours keep counting past 99. */
export const formatTapeTime = (ms: number): string => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`
}
