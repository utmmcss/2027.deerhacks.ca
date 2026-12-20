// Import-free so `node --test` can load it directly.
export const EVENT_DATE_LABEL = 'Winter 2027 · dates soon'

export const SCHEDULE_TRACKS: string[] = [
  'Day 1 · Opening & hacking',
  'Day 2 · Workshops & hacking',
  'Day 3 · Demos & closing',
]

export const RETRO_PAGES = ['/', '/schedule', '/code', '/privacy']

export type NavLink = { label: string; href: string }

export const SPONSOR_CONTACT = 'mailto:mcss@utmsu.ca'

const PAGE_LINKS: NavLink[] = [
  { label: 'Code of Conduct', href: '/code' },
  { label: 'Privacy', href: '/privacy' },
]

export const retroNavLinks = (fullHome: boolean): NavLink[] =>
  fullHome
    ? [
        { label: 'About', href: '/#about' },
        { label: 'Schedule', href: '/#schedule' },
        { label: 'FAQ', href: '/#faq' },
        { label: 'Sponsors', href: '/#sponsors' },
        { label: 'Full schedule', href: '/schedule' },
        ...PAGE_LINKS,
      ]
    : [{ label: 'Schedule', href: '/schedule' }, ...PAGE_LINKS]

/** Camcorder tape counter: whole seconds as HH:MM:SS; hours keep counting past 99. */
export const formatTapeTime = (ms: number): string => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`
}
