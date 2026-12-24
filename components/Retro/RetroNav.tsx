import NextLink from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'

import { useScreen } from '@/components/Monitor/ScreenContext'
import { useAuth } from '@/contexts/Auth'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { useToast } from '@/contexts/Toast'
import { useUserLogout } from '@/hooks/User/useUserLogout'

import { accountLink, DASHBOARD_PAGES, retroNavLinks } from './content'
import { PopupLink } from './Popups'
import { EnvelopeIcon } from './PreregisterDialog'
import { socialLinks } from './RetroFooter'
import { PixelDeer } from './win95'

// Decorative quick-launch and tray icons (generic, not Microsoft's), 24x24 viewBox.
const QUICK_LAUNCH = [
  <>
    <circle cx="12" cy="12" r="9" fill="#3b8cf0" stroke="#0b3f9a" />
    <path d="M3 12h18M12 3c-4 4-4 14 0 18M12 3c4 4 4 14 0 18" fill="none" stroke="#cfe4ff" />
  </>,
  <>
    <path d="M2 6h8l2 2h10v12H2z" fill="#e8a917" stroke="#a0700a" />
    <path d="M2 10h20l-2 10H2z" fill="#f5c542" stroke="#a0700a" />
  </>,
  <>
    <circle cx="12" cy="12" r="9" fill="#2b6fe0" stroke="#0b3f9a" />
    <path d="M10 8v8l6-4z" fill="#fff" />
  </>,
]

const TRAY = [
  <>
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff" stroke="#0a3a8a" />
    <path d="M16 9c1.5 1.5 1.5 4.5 0 6M18.5 7c3 3 3 7 0 10" fill="none" stroke="#fff" />
  </>,
  <>
    <path d="M2 4h11v8H2zM11 11h11v8H11z" fill="#bfe0ff" stroke="#0a3a8a" />
    <path d="M6 12v4h5M16 19v2" fill="none" stroke="#fff" />
  </>,
  <>
    <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#3fa63f" stroke="#1a5a1a" />
    <path d="M8 12l3 3 5-6" fill="none" stroke="#fff" strokeWidth="2" />
  </>,
]

const TaskbarIcon = ({ children }: { children: React.ReactNode }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
    {children}
  </svg>
)

const formatClock = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

const RetroNav = () => {
  const { toggles } = useFeatureToggle()
  const router = useRouter()
  const { scene, powerOff } = useScreen()
  const [open, setOpen] = useState(false)
  const [clock, setClock] = useState('')
  const [hasDialog, setHasDialog] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const { authenticated } = useAuth()
  const { setToast } = useToast()
  const { isLoading: loggingOff, mutate: logOff } = useUserLogout()
  const account = accountLink(authenticated)
  const links = [...retroNavLinks(toggles.fullHome), account]
  const dashboardPage = DASHBOARD_PAGES[router.pathname]

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()))
    tick()
    const id = setInterval(tick, 10_000)
    return () => clearInterval(id)
  }, [])

  // The page's Pre-register window (home only) gets a taskbar button, like an open program.
  useEffect(() => {
    setHasDialog(!!document.getElementById('preregister'))
  }, [router.asPath])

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
                {link === account && <hr className="retro-start-sep" />}
                {'popup' in link ? (
                  <PopupLink name={link.popup} className="retro-start-item" onClick={() => setOpen(false)}>
                    {link.label}
                  </PopupLink>
                ) : (
                  <NextLink href={link.href} className="retro-start-item" onClick={() => setOpen(false)}>
                    {link.label}
                  </NextLink>
                )}
              </li>
            ))}
            {authenticated && (
              <li>
                <button
                  type="button"
                  className="retro-start-item"
                  disabled={loggingOff}
                  onClick={() => {
                    setOpen(false)
                    logOff(null, {
                      onError: () =>
                        setToast({
                          type: 'error',
                          message: 'Something went wrong, try again later.',
                        }),
                    })
                  }}
                >
                  Log Off
                </button>
              </li>
            )}
            {socialLinks.map((s, i) => (
              <li key={s.label}>
                {i === 0 && <hr className="retro-start-sep" />}
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-start-item"
                  onClick={() => setOpen(false)}
                >
                  {s.label}
                </a>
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
      <span aria-hidden="true" className="retro-quick-launch hidden items-center gap-2 px-2 sm:flex">
        {QUICK_LAUNCH.map((icon, i) => (
          <TaskbarIcon key={i}>{icon}</TaskbarIcon>
        ))}
      </span>
      {router.pathname === '/login' && (
        <button
          type="button"
          className="retro-task hidden sm:flex"
          onClick={() => document.querySelector<HTMLElement>('#logon .win-btn')?.focus()}
        >
          <PixelDeer size={16} className="shrink-0" />
          <span className="truncate">Log On</span>
        </button>
      )}
      {dashboardPage && (
        <button
          type="button"
          className="retro-task hidden sm:flex"
          onClick={() =>
            document.querySelector('.retro-theme main')?.scrollIntoView({ block: 'start' })
          }
        >
          <PixelDeer size={16} className="shrink-0" />
          <span className="truncate">{dashboardPage}</span>
        </button>
      )}
      {hasDialog && (
        <button
          type="button"
          className="retro-task hidden sm:flex"
          onClick={() => document.querySelector<HTMLInputElement>('#preregister input')?.focus()}
        >
          <EnvelopeIcon className="h-4 w-4 shrink-0" />
          <span className="truncate">Pre-register</span>
        </button>
      )}
      <span className="win-sunken ml-auto gap-2 px-3 py-1 text-sm" suppressHydrationWarning>
        <span aria-hidden="true" className="hidden items-center gap-2 sm:flex">
          {TRAY.map((icon, i) => (
            <TaskbarIcon key={i}>{icon}</TaskbarIcon>
          ))}
        </span>
        {clock || '\u00a0'}
      </span>
    </nav>
  )
}

export default RetroNav
