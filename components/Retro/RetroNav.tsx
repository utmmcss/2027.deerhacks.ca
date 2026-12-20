import NextLink from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'

import { useScreen } from '@/components/Monitor/ScreenContext'
import { useFeatureToggle } from '@/contexts/FeatureToggle'

import { retroNavLinks } from './content'
import { PixelDeer } from './win95'

const formatClock = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

const RetroNav = () => {
  const { toggles } = useFeatureToggle()
  const router = useRouter()
  const { scene, powerOff } = useScreen()
  const [open, setOpen] = useState(false)
  const [clock, setClock] = useState('')
  const navRef = useRef<HTMLElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const links = [...retroNavLinks(toggles.fullHome), { label: 'Login', href: '/login' }]

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()))
    tick()
    const id = setInterval(tick, 10_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const close = () => setOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events])

  useEffect(() => {
    if (!open) return
    navRef.current?.querySelector<HTMLAnchorElement>('#start-menu a')?.focus()
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="retro-taskbar win-raised"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false)
          startRef.current?.focus()
        }
      }}
    >
      {open && (
        <div id="start-menu" className="retro-start-menu win-raised">
          <div className="retro-start-strip" aria-hidden="true">
            <span>DeerHacks 95</span>
          </div>
          <ul className="m-0 flex min-w-0 flex-1 list-none flex-col p-0">
            {links.map((link) => (
              <li key={link.label}>
                {link.label === 'Login' && <hr className="retro-start-sep" />}
                <NextLink href={link.href} className="retro-start-item" onClick={() => setOpen(false)}>
                  {link.label}
                </NextLink>
              </li>
            ))}
            {scene === 'scene2' && powerOff && (
              <li>
                <hr className="retro-start-sep" />
                <button
                  type="button"
                  className="retro-start-item"
                  onClick={() => {
                    setOpen(false)
                    powerOff()
                  }}
                >
                  Shut Down…
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
      <button
        ref={startRef}
        type="button"
        className="win-btn gap-1 font-bold"
        style={{ minWidth: 0 }}
        aria-expanded={open}
        aria-controls={open ? 'start-menu' : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <PixelDeer size={20} />
        Start
      </button>
      <span className="win-sunken ml-auto px-3 py-1 text-sm" suppressHydrationWarning>
        {clock || '\u00a0'}
      </span>
    </nav>
  )
}

export default RetroNav
