// Import-free so `node --test` can load it directly.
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

/** Desktop popups (Popups.tsx). `/?open=<name>` opens one on load. */
export const POPUP_NAMES = ['past', 'schedule', 'code', 'privacy'] as const
export type PopupName = (typeof POPUP_NAMES)[number]
export const isPopupName = (v: unknown): v is PopupName => POPUP_NAMES.includes(v as PopupName)
export const popupHref = (name: PopupName) => `/?open=${name}`

/** Opens a page, or a popup over the current page. */
export type NavLink = { label: string } & ({ href: string } | { popup: PopupName })

export const SPONSOR_CONTACT = 'mailto:mcss@utmsu.ca'

const PAGE_LINKS: NavLink[] = [
  { label: 'Code of Conduct', popup: 'code' },
  { label: 'Privacy', popup: 'privacy' },
]

export const retroNavLinks = (fullHome: boolean): NavLink[] =>
  fullHome
    ? [
        { label: 'About', href: '/#about' },
        { label: 'Schedule', href: '/#schedule' },
        { label: 'FAQ', href: '/#faq' },
        { label: 'Sponsors', href: '/#sponsors' },
        { label: 'Full schedule', popup: 'schedule' },
        ...PAGE_LINKS,
      ]
    : [{ label: 'Schedule', popup: 'schedule' }, ...PAGE_LINKS]

/** Start menu entry for the visitor's account. Log Off sits next to Dashboard in the menu itself. */
export const accountLink = (loggedIn: boolean) =>
  loggedIn ? { label: 'Dashboard', href: '/dashboard' } : { label: 'Login', href: '/login' }

/** Camcorder tape counter: whole seconds as HH:MM:SS; hours keep counting past 99. */
export const formatTapeTime = (ms: number): string => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`
}
