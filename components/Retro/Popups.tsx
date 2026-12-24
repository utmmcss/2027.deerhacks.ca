import dynamic from 'next/dynamic'
import Image from 'next/image'
import NextLink from 'next/link'
import { useRouter } from 'next/router'
import {
  type AnchorHTMLAttributes,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'

import { isPopupName, popupHref, type PopupName } from './content'
import { Window } from './win95'

const CodeOfConduct = dynamic(() => import('./CodeOfConduct'))
const PrivacyPolicy = dynamic(() => import('./PrivacyPolicy'))
const Schedule = dynamic(() => import('./Schedule'))

const photos = [
  {
    src: '/photos/gallery/large_DSC_02062_4f050471fd.jpg',
    alt: 'Hackers at DeerHacks',
    caption: 'DeerHacks 2024',
  },
  {
    src: '/photos/gallery/large_DSC_02254_a34ea72c91.jpg',
    alt: 'Hackers working in a lecture hall',
    caption: 'late nights',
  },
  {
    src: '/photos/gallery/large_DSC_02481_e4a7fcd682.jpg',
    alt: 'Participants gathered at DeerHacks',
    caption: 'see you soon',
  },
]

const PastDeerHacks = () => (
  <div className="grid gap-3 sm:grid-cols-3">
    {photos.map((p) => (
      <figure key={p.src} className="m-0">
        <div className="win-sunken retro-photocopy relative aspect-square w-full p-0">
          <Image
            src={p.src}
            alt={p.alt}
            fill
            sizes="(min-width: 640px) 280px, 90vw"
            className="object-cover p-[3px]"
          />
        </div>
        <figcaption className="mt-1 text-center text-sm">{p.caption}</figcaption>
      </figure>
    ))}
  </div>
)

const TEXT = 'space-y-8 p-4 sm:p-6'
const POPUPS: Record<PopupName, { title: string; body: ReactNode; bodyClass: string }> = {
  past: { title: 'Past DeerHacks', body: <PastDeerHacks />, bodyClass: 'p-3' },
  schedule: { title: 'Schedule', body: <Schedule />, bodyClass: 'p-3' },
  code: { title: 'Code of Conduct', body: <CodeOfConduct />, bodyClass: TEXT },
  privacy: { title: 'Privacy Policy', body: <PrivacyPolicy />, bodyClass: TEXT },
}
const NAMES = Object.keys(POPUPS) as PopupName[]

const OpenPopup = createContext<(name: PopupName) => void>(() => {})

/** Opens a popup over the current page. Must be inside RetroLayout. */
export const PopupLink = ({
  name,
  onClick,
  ...props
}: { name: PopupName } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) => {
  const open = useContext(OpenPopup)
  return (
    <NextLink
      {...props}
      href={popupHref(name)}
      onClick={(e) => {
        onClick?.(e)
        // Ctrl/cmd/shift-click still opens the link in a new tab or window.
        if (e.ctrlKey || e.metaKey || e.shiftKey) return
        e.preventDefault()
        open(name)
      }}
    />
  )
}

type PopupProps = {
  name: PopupName
  /** 0 is the back window. */
  depth: number
  onFront: (name: PopupName) => void
  onClose: (name: PopupName) => void
}

const TITLEBAR_H = 28
const MIN_VISIBLE = 80

/** An open program on the desktop. Not modal: the page and taskbar stay usable around it. */
const Popup = ({ name, depth, onFront, onClose }: PopupProps) => {
  const { title, body, bodyClass } = POPUPS[name]
  const areaRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  // Windows opened on top of others start a little lower and to the right.
  const start = { x: depth * 24, y: depth * 24 }
  const [pos, setPos] = useState(start)

  // Focus the scrolling body so arrow keys work at once; give focus back on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    bodyRef.current?.focus()
    return () => opener?.focus()
  }, [])

  // A smaller screen could leave a dragged window out of reach.
  useEffect(() => {
    const recentre = () => setPos({ x: 0, y: 0 })
    window.addEventListener('resize', recentre)
    return () => window.removeEventListener('resize', recentre)
  }, [])

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return
    const bar = e.currentTarget
    const area = areaRef.current!.getBoundingClientRect()
    const win = bar.parentElement!.getBoundingClientRect()
    const from = { x: e.clientX, y: e.clientY }
    const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

    const move = (m: PointerEvent) => {
      // Part of the title bar always stays on screen, so the window can be dragged back.
      const dx = clamp(
        m.clientX - from.x,
        area.left + MIN_VISIBLE - win.right,
        area.right - MIN_VISIBLE - win.left,
      )
      const dy = clamp(m.clientY - from.y, area.top - win.top, area.bottom - TITLEBAR_H - win.top)
      setPos({ x: pos.x + dx, y: pos.y + dy })
    }
    const stop = () => {
      bar.removeEventListener('pointermove', move)
      bar.removeEventListener('lostpointercapture', stop)
    }
    bar.setPointerCapture(e.pointerId)
    bar.addEventListener('pointermove', move)
    bar.addEventListener('lostpointercapture', stop)
  }

  // Two open windows can share section ids, so #links look only inside their own window.
  const followAnchor = (e: React.MouseEvent) => {
    const hash = (e.target as HTMLElement).closest('a')?.getAttribute('href')
    if (!hash?.startsWith('#')) return
    e.preventDefault()
    bodyRef.current?.querySelector(`[id="${hash.slice(1)}"]`)?.scrollIntoView()
  }

  return (
    <div
      ref={areaRef}
      role="dialog"
      aria-label={title}
      style={{ zIndex: 20 + depth }}
      className="pointer-events-none fixed inset-x-0 bottom-[var(--taskbar-h)] top-0 flex items-center justify-center p-3 sm:p-6"
    >
      <Window
        title={title}
        buttons={['×']}
        onClose={() => onClose(name)}
        onTitlePointerDown={startDrag}
        onPointerDownCapture={() => onFront(name)}
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
        className="pointer-events-auto flex max-h-full w-full max-w-3xl flex-col md:max-h-[80%]"
        bodyClassName="flex min-h-0 flex-col"
      >
        <div
          ref={bodyRef}
          tabIndex={-1}
          onClick={followAnchor}
          className={`relative min-h-0 overflow-y-auto overscroll-contain outline-none ${bodyClass}`}
        >
          {body}
        </div>
      </Window>
    </div>
  )
}

/** Holds the open popups for a retro page. `/?open=<name>` starts with that one open. */
export const PopupProvider = ({ children }: { children: ReactNode }) => {
  const { query } = useRouter()
  // Back to front.
  const [stack, setStack] = useState<PopupName[]>([])

  const open = useCallback(
    (name: PopupName) =>
      setStack((s) => (s.at(-1) === name ? s : [...s.filter((n) => n !== name), name])),
    [],
  )
  const close = useCallback((name: PopupName) => setStack((s) => s.filter((n) => n !== name)), [])

  useEffect(() => {
    if (isPopupName(query.open)) open(query.open)
  }, [query.open, open])

  useEffect(() => {
    if (!stack.length) return
    const onKey = (e: KeyboardEvent) => {
      // An open Start menu is on top, so Escape closes that first.
      if (e.key !== 'Escape' || document.querySelector('.retro-start-menu')) return
      setStack((s) => s.slice(0, -1))
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [stack.length])

  return (
    <OpenPopup.Provider value={open}>
      {children}
      {/* Fixed order, stacked by z-index: moving DOM nodes would lose their scroll position. */}
      {NAMES.filter((n) => stack.includes(n)).map((n) => (
        <Popup key={n} name={n} depth={stack.indexOf(n)} onFront={open} onClose={close} />
      ))}
    </OpenPopup.Provider>
  )
}
