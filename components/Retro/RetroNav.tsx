import NextLink from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { useScreen } from '@/components/Monitor/ScreenContext'
import { useAuth } from '@/contexts/Auth'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { useToast } from '@/contexts/Toast'
import { useUserLogout } from '@/hooks/User/useUserLogout'

import {
  accountLink,
  applicationsOpen,
  DASHBOARD_PAGES,
  desktopLinks,
  LINK_ICONS,
  type NavLink,
  startMenuLinks,
} from './content'
import { PopupLink, taskId, usePopups } from './Popups'
import { socialLinks } from './RetroFooter'
import { XpIcon } from './win95'

/** XP's four-pane flag. */
const StartFlag = () => (
  <svg aria-hidden="true" viewBox="1 5 21 19" className="xp-start-flag">
    <path d="M3.200 8.700c2.500-1.500 5.300-1.500 7.800 0l-1 5.300c-2.500-1.400-5.200-1.400-7.800 0z" fill="#f4511e" />
    <path d="M12.200 9.200c2.500 1.500 5.800 1.500 8.800 0l-1 5.300c-3 1.500-6.200 1.500-8.800 0z" fill="#8bd13f" />
    <path d="M2 15.200c2.500-1.400 5.300-1.400 7.800 0l-1 5.400c-2.500-1.400-5.300-1.400-7.800 0z" fill="#4d9bff" />
    <path d="M11 15.700c2.600 1.500 5.800 1.500 8.800 0l-1 5.400c-3 1.500-6.200 1.500-8.800 0z" fill="#ffc928" />
  </svg>
)

const formatClock = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

const RetroNav = () => {
  const { toggles } = useFeatureToggle()
  const router = useRouter()
  const { scene, powerOff } = useScreen()
  const popups = usePopups()
  const [open, setOpen] = useState(false)
  const [clock, setClock] = useState('')
  const [date, setDate] = useState('')
  const [trayOpen, setTrayOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const { authenticated } = useAuth()
  const { setToast } = useToast()
  const { isLoading: loggingOff, mutate: logOff } = useUserLogout()
  const account = accountLink(authenticated)
  const dashboardPage = DASHBOARD_PAGES[router.pathname]

  // Focus goes back to Start before anything the menu opens takes it, so closing that returns here.
  const closeMenu = () => {
    setOpen(false)
    startRef.current?.focus()
  }

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setClock(formatClock(now))
      setDate(now.toLocaleDateString('en-US', { dateStyle: 'full' }))
    }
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
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element
      // Clicks in the 3D room (the monitor's power button) aren't clicks on the desktop.
      if (navRef.current?.contains(target) || !target.closest('.retro-theme')) return
      setOpen(false)
    }
    // Captured, so an open popup doesn't also close on the same Escape.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setOpen(false)
      startRef.current?.focus()
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  const toggleMenu = () => {
    if (open) return closeMenu()
    flushSync(() => setOpen(true))
    navRef.current?.querySelector<HTMLElement>('#start-menu .xp-start-item')?.focus()
  }

  const menuLink = (link: NavLink) => {
    const content = (
      <>
        <XpIcon name={LINK_ICONS[link.label]} />
        <span>{link.label}</span>
      </>
    )
    return (
      <li key={link.label}>
        {'popup' in link ? (
          <PopupLink name={link.popup} className="xp-start-item" onClick={closeMenu}>
            {content}
          </PopupLink>
        ) : (
          <NextLink href={link.href} className="xp-start-item" onClick={closeMenu}>
            {content}
          </NextLink>
        )}
      </li>
    )
  }

  return (
    <nav ref={navRef} aria-label="Main" className="retro-taskbar">
      {open && (
        <div id="start-menu" className="retro-start-menu">
          <div className="xp-start-header">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/desktop/dh-badge.webp" alt="" width={48} height={48} />
            <span>DeerHacks 2027</span>
          </div>
          <div className="xp-start-body">
            <ul className="xp-start-main">
              {desktopLinks(applicationsOpen(toggles)).map(menuLink)}
            </ul>
            <ul className="xp-start-side">
              <li>
                <NextLink href={account.href} className="xp-start-item" onClick={closeMenu}>
                  <XpIcon name="computer" />
                  <span>My Hackathon</span>
                </NextLink>
              </li>
              {startMenuLinks(toggles.fullHome).map(menuLink)}
              <li className="xp-start-social">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    onClick={closeMenu}
                  >
                    <s.icon aria-hidden="true" />
                  </a>
                ))}
              </li>
            </ul>
          </div>
          <div className="xp-start-footer">
            {authenticated ? (
              <button
                type="button"
                className="xp-start-item"
                disabled={loggingOff}
                onClick={() => {
                  closeMenu()
                  logOff(null, {
                    onError: () =>
                      setToast({
                        type: 'error',
                        message: 'Something went wrong, try again later.',
                      }),
                  })
                }}
              >
                <XpIcon name="key" />
                <span>Log Off</span>
              </button>
            ) : (
              <NextLink href="/login" className="xp-start-item" onClick={closeMenu}>
                <XpIcon name="key" />
                <span>Log On</span>
              </NextLink>
            )}
            {scene === 'scene2' && powerOff && (
              <button
                type="button"
                className="xp-start-item"
                onClick={() => {
                  closeMenu()
                  powerOff()
                }}
              >
                <XpIcon name="power" />
                <span>Shut Down</span>
              </button>
            )}
          </div>
        </div>
      )}
      <button
        ref={startRef}
        id="start-button"
        type="button"
        className="win-btn"
        aria-expanded={open}
        aria-controls={open ? 'start-menu' : undefined}
        onClick={toggleMenu}
      >
        <StartFlag />
        Start
      </button>
      <div className="xp-tasks">
        {router.pathname === '/login' && (
          <button
            type="button"
            className="retro-task"
            onClick={() => document.querySelector<HTMLElement>('#logon .win-btn')?.focus()}
          >
            <XpIcon name="key" />
            <span>Log On</span>
          </button>
        )}
        {dashboardPage && (
          <button
            type="button"
            className="retro-task"
            onClick={() =>
              document.querySelector('.retro-theme main')?.scrollIntoView({ block: 'start' })
            }
          >
            <XpIcon name="computer" />
            <span>{dashboardPage}</span>
          </button>
        )}
        {/* As in XP: the front window's button minimizes it, any other brings its window up. */}
        {popups.windows.map(({ name, title, icon, front }) => (
          <button
            key={name}
            id={taskId(name)}
            type="button"
            title={title}
            aria-pressed={front}
            className={`retro-task ${front ? '' : 'retro-task-back'}`}
            onClick={() => {
              setOpen(false)
              if (front) popups.minimize(name)
              else popups.open(name)
            }}
          >
            <XpIcon name={icon} />
            <span>{title}</span>
          </button>
        ))}
      </div>
      <div className="xp-tray">
        <button
          type="button"
          className="xp-tray-arrow"
          aria-label={trayOpen ? 'Hide icons' : 'Show hidden icons'}
          aria-expanded={trayOpen}
          onClick={() => setTrayOpen(!trayOpen)}
        >
          <svg aria-hidden="true" viewBox="0 0 10 10">
            <path d="M6.500 2 3.500 5l3 3" fill="none" stroke="currentColor" strokeWidth="1.800" />
          </svg>
        </button>
        {trayOpen && (
          <>
            <XpIcon name="shield" />
            <XpIcon name="network" />
          </>
        )}
        <XpIcon name="speaker" />
        <span title={date} suppressHydrationWarning>
          {clock || '\u00a0'}
        </span>
      </div>
    </nav>
  )
}

export default RetroNav
