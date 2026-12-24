import Link from 'next/link'
import { useRouter } from 'next/router'

import { useFeatureToggle } from '@/contexts/FeatureToggle'

import { EVENT_DATE_LABEL, type NavLink } from '../content'
import { PopupLink } from '../Popups'
import PreregisterDialog from '../PreregisterDialog'

import DesktopArt from './DesktopArt'

const Folder = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 48 48"
    className="h-12 w-12 shrink-0 drop-shadow-[1px_2px_1px_rgb(0_0_0/0.5)]"
  >
    <path
      d="M3 9h15l4 4h23v29H3z"
      fill="#e8a917"
      stroke="#a0700a"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M3 17h42l-3 25H3z"
      fill="#f5c542"
      stroke="#a0700a"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M5 19h38" stroke="#fde68a" strokeWidth="1.5" />
  </svg>
)

// XP-style desktop icons drawn in a 48x48 box; the shortcut arrow is added by DesktopIcon.
const ICONS: Record<string, React.ReactNode> = {
  Home: (
    <>
      <path d="M6 24 24 8l18 16" fill="#d9472b" stroke="#8a2414" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M11 22h26v20H11z" fill="#f4ecd8" stroke="#8a7a5a" strokeWidth="1.2" />
      <path d="M20 30h8v12h-8z" fill="#8a5a2b" />
      <path d="M13 27h5v5h-5zM30 27h5v5h-5z" fill="#7fb8ff" stroke="#3a6aa8" />
      <circle cx="40" cy="40" r="6" fill="#3fa63f" />
    </>
  ),
  Schedule: (
    <>
      <path d="M6 10h36v32H6z" fill="#fff" stroke="#6a7a9a" strokeWidth="1.2" />
      <path d="M6 10h36v8H6z" fill="#d9472b" />
      <path d="M14 6v8M24 6v8M34 6v8" stroke="#555" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M10 22h28M10 28h28M10 34h28M17 18v22M24 18v22M31 18v22" stroke="#7fa0d8" />
    </>
  ),
  FAQ: (
    <>
      <circle cx="24" cy="24" r="19" fill="#2b6fe0" stroke="#fff" strokeWidth="2" />
      <text x="24" y="33" textAnchor="middle" fontSize="27" fontWeight="700" fill="#fff" fontFamily="Arial">
        ?
      </text>
    </>
  ),
  Sponsors: (
    <>
      <path d="M18 36h12l2 8H16z" fill="#b8860b" />
      <path d="M22 30h4v6h-4z" fill="#d4a017" />
      <path
        d="m24 3 6 12 13 2-9.5 9 2.3 13L24 33l-11.8 6 2.3-13L5 17l13-2z"
        fill="#ffd23f"
        stroke="#c08a00"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </>
  ),
  'Code of Conduct': (
    <>
      <path d="M10 4h20l8 8v32H10z" fill="#fff" stroke="#6a7a9a" strokeWidth="1.2" />
      <path d="M30 4v8h8" fill="#dfe6f2" stroke="#6a7a9a" strokeWidth="1.2" />
      <path d="M15 18h18M15 23h18M15 28h18M15 33h12" stroke="#8aa0c8" strokeWidth="1.5" />
    </>
  ),
}

const DesktopIcon = ({ label }: { label: string }) =>
  ICONS[label] ? (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="h-14 w-14 shrink-0 drop-shadow-[1px_2px_1px_rgb(0_0_0/0.5)]"
    >
      {ICONS[label]}
      <rect x="1" y="33" width="14" height="14" fill="#fff" stroke="#555" />
      <path d="M4 44l7-7m-5 0h5v5" fill="none" stroke="#1c4fb8" strokeWidth="2" />
    </svg>
  ) : (
    <Folder />
  )

const ICON_CLASS =
  'bg-transparent font-[inherit] cursor-pointer flex w-full flex-col items-center gap-1 rounded-sm border border-transparent p-1 text-center text-sm text-white md:w-28 md:text-base no-underline outline-none hover:border-[#316ac5] hover:bg-[#316ac5]/60 focus-visible:border-white focus-visible:bg-[#316ac5]/60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white aria-[current=page]:border-[#5a8ad8] aria-[current=page]:bg-[#1c3f8a]/70 md:absolute md:z-10'

const Hero = () => {
  const { toggles } = useFeatureToggle()
  const router = useRouter()
  const open = toggles.dashboard && toggles.signupHacker && !toggles.applicationsPaused
  const stats = [
    ['Duration', '36 hours'],
    ['Location', 'U of T Mississauga'],
    ['Applications', open ? 'Open now' : 'Opening soon'],
  ]

  const full = toggles.fullHome
  const icons: NavLink[] = [
    { label: 'Home', href: '/' },
    ...(full
      ? [
          { label: 'Schedule', href: '/#schedule' },
          { label: 'FAQ', href: '/#faq' },
          { label: 'Sponsors', href: '/#sponsors' },
        ]
      : [{ label: 'Schedule', popup: 'schedule' as const }]),
    { label: 'Code of Conduct', popup: 'code' },
    ...(full ? [] : [{ label: 'Past DeerHacks', popup: 'past' as const }]),
  ]

  return (
    // Pulled up under main's pt-16 so the art reaches the top edge. Home is one screen with no
    // scrolling, so the art (sized in retro.css) gives up height first when the window is short.
    <section className="relative flex flex-col overflow-hidden px-3 pb-2 sm:px-6 md:pb-4 -mt-16 min-h-[calc(var(--screen-h)-var(--taskbar-h))] md:pt-16 lg:[@media(max-height:680px)]:pt-4">
      <DesktopArt />
      <div className="relative z-10 flex flex-1 flex-col items-center home-copy gap-3 py-3 text-center md:ml-[9.5rem] md:items-start md:gap-5 md:pb-6 md:text-left lg:justify-center">
        <h1
          className="m-0 text-5xl text-white sm:text-6xl md:text-[clamp(3.5rem,5.6vw,6.5rem)]"
          style={{
            fontFamily: "'Saira', sans-serif",
            fontStyle: 'italic',
            fontWeight: 800,
            fontStretch: '125%',
            lineHeight: 0.95,
          }}
        >
          DeerHacks{' '}
          <span className="bg-gradient-to-r from-[#d4c4ff] to-[#7f8cff] bg-clip-text pr-2 text-transparent md:block md:w-fit">
            2027
          </span>
        </h1>
        <p className="m-0 font-osd text-2xl leading-tight text-white">
          36-hour student hackathon
          <br />
          <span className="text-[#b9a4ff]">{EVENT_DATE_LABEL}</span>
        </p>
        {open ? (
          <Link href="/login" className="win-btn px-6 font-bold no-underline">
            Apply
          </Link>
        ) : (
          <PreregisterDialog />
        )}
      </div>
      {/* After the text so phones show the dialog first; on md+ the links are absolute, so position here doesn't matter. */}
      <nav
        aria-label="Desktop"
        className="relative z-10 grid grid-cols-4 justify-items-center gap-2 py-2 sm:grid-cols-6 md:static md:block md:p-0"
      >
        {icons.map((icon, i) => {
          const { label } = icon
          const shared = {
            className: ICON_CLASS,
            style: { '--i': i } as React.CSSProperties,
            children: (
              <>
                <DesktopIcon label={label} />
                <span className="px-1 leading-tight [text-shadow:1px_1px_0_#000]">{label}</span>
              </>
            ),
          }
          return 'popup' in icon ? (
            <PopupLink key={label} name={icon.popup} {...shared} />
          ) : (
            <Link
              key={label}
              href={icon.href}
              aria-current={router.pathname === icon.href ? 'page' : undefined}
              {...shared}
            />
          )
        })}
      </nav>
      <dl className="relative z-10 m-0 mx-auto grid max-md:[@media(max-height:740px)]:hidden w-full max-w-4xl md:ml-[9.5rem] md:mr-0 md:w-auto md:max-w-none grid-cols-3 border-t border-[#b9a4ff]/40 pt-3 text-center">
        {stats.map(([label, value]) => (
          <div key={label} className="border-l border-[#b9a4ff]/40 px-3 first:border-l-0">
            <dt className="text-[0.65rem] font-bold uppercase tracking-[0.25em] text-[#b9a4ff] sm:text-xs">
              {label}
            </dt>
            <dd className="m-0 font-osd text-lg text-white sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default Hero
