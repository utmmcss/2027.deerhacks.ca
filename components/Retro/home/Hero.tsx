import Link from 'next/link'

import { useFeatureToggle } from '@/contexts/FeatureToggle'

import { EVENT_DATE_LABEL } from '../content'
import PreregisterDialog from '../PreregisterDialog'

const LAYERS = [
  'back',
  '17-pixels-high',
  '18-pixels-low',
  'front',
  '21-petal-1',
  '22-petal-2',
  '23-petal-3',
  '24-petal-4',
  '25-petal-5',
  '26-petal-6',
  '27-glints',
]

const petalClass = (name: string) =>
  /^2[1-6]-/.test(name)
    ? `home-art-petal home-art-petal-${name[1]}`
    : name.startsWith('27')
      ? 'home-art-glint'
      : name.startsWith('17') || name.startsWith('18')
        ? 'home-art-pixels'
        : ''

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

const PastFolder = () => (
  <Link
    href="#past"
    className="group hidden w-24 flex-col items-center gap-1 rounded-sm border border-transparent p-1 text-center text-sm text-white no-underline outline-none hover:border-[#316ac5] hover:bg-[#316ac5]/60 focus-visible:border-white focus-visible:bg-[#316ac5]/60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white md:flex"
  >
    <Folder />
    <span className="px-1 [text-shadow:1px_1px_0_#000]">Past DeerHacks</span>
  </Link>
)

const Hero = () => {
  const { toggles } = useFeatureToggle()
  const open = toggles.dashboard && toggles.signupHacker && !toggles.applicationsPaused
  const stats = [
    ['Duration', '36 hours'],
    ['Location', 'U of T Mississauga'],
    ['Applications', open ? 'Open now' : 'Opening soon'],
  ]

  const full = toggles.fullHome
  const icons = [
    ['Home', '/'],
    ['Schedule', full ? '/#schedule' : '/schedule'],
    ...(full
      ? [
          ['FAQ', '/#faq'],
          ['Sponsors', '/#sponsors'],
        ]
      : []),
    ['Code of Conduct', '/code'],
    ...(full ? [] : [['Past DeerHacks', '#past']]),
  ]

  return (
    <section className="relative flex flex-col overflow-hidden px-3 pb-4 sm:px-6 md:min-h-[calc(var(--screen-h)-var(--taskbar-h)-4rem)]">
      <div
        aria-hidden="true"
        className="pointer-events-none relative aspect-[1152/756] w-full md:absolute md:right-[-14%] md:top-1/2 md:z-0 md:w-[62%] md:-translate-y-1/2"
      >
        {LAYERS.map((name) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={name}
            src={`/home/layers/${name}.webp`}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full ${petalClass(name)}`}
          />
        ))}
      </div>
      <div className="relative z-10 flex flex-1 flex-col items-center gap-4 py-6 text-center md:ml-28 md:mr-[40%] md:justify-center">
        <p className="m-0 font-osd text-xl uppercase tracking-[0.4em] text-[#b9a4ff]">
          36-Hour Student Hackathon
        </p>
        <h1
          className="m-0 text-5xl text-white sm:text-6xl md:text-7xl"
          style={{
            fontFamily: "'Saira', sans-serif",
            fontStyle: 'italic',
            fontWeight: 800,
            fontStretch: '125%',
            lineHeight: 1,
          }}
        >
          DeerHacks{' '}
          <span className="bg-gradient-to-r from-[#d4c4ff] to-[#7f8cff] bg-clip-text text-transparent">
            2027
          </span>
          <span aria-hidden="true" className="ml-2 align-top text-3xl text-white">
            ✦
          </span>
        </h1>
        <p className="m-0 font-osd text-[1.6rem] leading-none tracking-[0.15em] text-white">
          {EVENT_DATE_LABEL}
        </p>
        {open ? (
          <Link href="/login" className="win-btn px-6 font-bold no-underline">
            Apply
          </Link>
        ) : (
          <PreregisterDialog />
        )}
        {!full && <PastFolder />}
      </div>
      {/* After the text so phones show the dialog first; on md+ the links are absolute, so position here doesn't matter. */}
      <nav
        aria-label="Desktop"
        className="relative z-10 grid grid-cols-3 justify-items-center gap-2 py-2 sm:grid-cols-6 md:static md:block md:p-0"
      >
        {icons.map(([label, href], i) => (
          <Link
            key={label}
            href={href}
            className="group flex w-24 flex-col items-center gap-1 rounded-sm border border-transparent p-1 text-center text-sm text-white no-underline outline-none hover:border-[#316ac5] hover:bg-[#316ac5]/60 focus-visible:border-white focus-visible:bg-[#316ac5]/60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white md:absolute md:z-10"
            style={{ '--i': i } as React.CSSProperties}
          >
            <Folder />
            <span className="px-1 [text-shadow:1px_1px_0_#000]">{label}</span>
          </Link>
        ))}
      </nav>
      <dl className="relative z-10 m-0 grid grid-cols-3 border-t border-[#b9a4ff]/40 pt-3 text-center">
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
