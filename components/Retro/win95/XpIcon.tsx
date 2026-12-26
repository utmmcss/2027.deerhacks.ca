import type { CSSProperties } from 'react'

// Column order in icons-16.png; the first eight are also icons-24.png. Must match
// docs/arcade/make_icons.py.
const NAMES = [
  'folder',
  'document',
  'mail',
  'calendar',
  'zip',
  'terminal',
  'bin',
  'question',
  'computer',
  'lock',
  'globe',
  'people',
  'key',
  'power',
  'shield',
  'network',
  'speaker',
] as const

export type XpIconName = (typeof NAMES)[number]

/**
 * Decorative pixel-art icon, 1em square. Only show it at 16px or 32px, or at 48px with the large
 * art (see .xp-icon in retro.css), so its pixels stay whole.
 */
const XpIcon = ({ name }: { name: XpIconName }) => (
  <i
    aria-hidden="true"
    className="xp-icon"
    style={{ '--icon': NAMES.indexOf(name) } as CSSProperties}
  />
)

export default XpIcon
