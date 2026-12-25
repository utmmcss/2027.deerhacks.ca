import Link from 'next/link'
import { type CSSProperties, useEffect } from 'react'

import { useFeatureToggle } from '@/contexts/FeatureToggle'

import { applicationsOpen, desktopLinks, JUNK_FILES, LEFT_OPEN, LINK_ICONS } from '../content'
import { PopupLink, usePopups } from '../Popups'
import { XpIcon } from '../win95'

/** The home page: a programmer's messy Windows XP desktop. The site's own links keep a tidy column. */
const Hero = () => {
  const { toggles } = useFeatureToggle()
  const { leaveOpen } = usePopups()

  // Smaller screens have no room for a mess of windows: they would only hide the icons.
  useEffect(() => {
    if (window.matchMedia('(min-width: 1024px) and (min-height: 600px)').matches) {
      leaveOpen(LEFT_OPEN)
    }
  }, [leaveOpen])

  return (
    // Pulled up under main's pt-16 so the wallpaper reaches the top edge.
    <section className="xp-desktop -mt-16">
      <h1 className="sr-only">DeerHacks 2027</h1>
      <div className="xp-desktop-icons">
        <nav aria-label="Desktop">
          {desktopLinks(applicationsOpen(toggles)).map((link) => {
            const content = (
              <>
                <XpIcon name={LINK_ICONS[link.label]} />
                <span>{link.label}</span>
              </>
            )
            return 'popup' in link ? (
              <PopupLink key={link.label} name={link.popup}>
                {content}
              </PopupLink>
            ) : (
              <Link key={link.label} href={link.href}>
                {content}
              </Link>
            )
          })}
        </nav>
        <div role="group" aria-label="Files">
          {JUNK_FILES.map(({ label, icon, popup, x, y }) => (
            <PopupLink
              key={label}
              name={popup}
              style={{ '--x': `${x}%`, '--y': `${y}%` } as CSSProperties}
            >
              <XpIcon name={icon} />
              <span>{label}</span>
            </PopupLink>
          ))}
        </div>
        <div aria-hidden="true">
          <p className="xp-sticky xp-sticky-1">it was a missing semicolon. 6 hours.</p>
          <p className="xp-sticky xp-sticky-2">eat something that isn&apos;t chips</p>
        </div>
      </div>
    </section>
  )
}

export default Hero
