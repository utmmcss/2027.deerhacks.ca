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
  useMemo,
  useRef,
  useState,
} from 'react'

import CommandPrompt from './home/CommandPrompt'
import { CopyingFiles, Homework, MainPy, RecycleBin, Todo, WrongZip } from './home/Mess'
import { isPopupName, popupHref, type PopupName } from './content'
import PreregisterDialog from './PreregisterDialog'
import Sponsors from './Sponsors'
import { Window, XpIcon, type XpIconName } from './win95'

const CodeOfConduct = dynamic(() => import('./CodeOfConduct'))
const PrivacyPolicy = dynamic(() => import('./PrivacyPolicy'))
const Schedule = dynamic(() => import('./Schedule'))

const photos = [
  // DeerHacks V, from MLH's public event gallery. Wide, so nobody is cropped out.
  {
    src: '/photos/gallery/2026-group.jpg',
    alt: 'Prize winners and organizers together at the front of a lecture hall',
    wide: true,
  },
  {
    src: '/photos/gallery/2026-lecture-hall.jpg',
    alt: 'Hackers on laptops in a full lecture hall',
    wide: true,
  },
  {
    src: '/photos/gallery/2026-poker.jpg',
    alt: 'Hackers playing poker around a green table',
    wide: true,
  },
  {
    src: '/photos/gallery/2026-snow.jpg',
    alt: 'Snow falling on campus at night',
    wide: true,
  },
  {
    src: '/photos/gallery/2026-winners.jpg',
    alt: 'Hackers and organizers posing with prizes',
    wide: true,
  },
  {
    src: '/photos/gallery/large_DSC_02062_4f050471fd.jpg',
    alt: 'Hackers at DeerHacks',
  },
  {
    src: '/photos/gallery/large_DSC_02671_11e286d794.jpg',
    alt: 'Three hackers working around a laptop',
  },
  {
    src: '/photos/gallery/large_DSC_02481_e4a7fcd682.jpg',
    alt: 'Participants gathered at DeerHacks',
  },
]

const GALLERY = 'https://majorleaguehacking.smugmug.com/Event-Photos/DeerHacks-V-s202/n-WTmxvx'

/** Two large photos on top, then rows of three. */
const PastDeerHacks = () => (
  <>
    <div className="grid gap-3 sm:grid-cols-6">
      {photos.map((p, i) => (
        <div
          key={p.src}
          className={`win-sunken relative w-full p-0 ${p.wide ? 'aspect-[3/2]' : 'aspect-square'} ${
            i < 2 ? 'sm:col-span-3' : 'sm:col-span-2'
          }`}
        >
          <Image
            src={p.src}
            alt={p.alt}
            fill
            sizes={`(min-width: 640px) ${i < 2 ? 400 : 280}px, 90vw`}
            className="object-cover p-[3px]"
          />
        </div>
      ))}
    </div>
    <p className="m-0 mt-4 mb-1 text-center">
      <a
        href={GALLERY}
        target="_blank"
        rel="noopener noreferrer"
        className="win-btn px-6 font-bold no-underline"
      >
        See past DeerHacks
      </a>
    </p>
  </>
)

const TEXT = 'space-y-8 p-4 sm:p-6'
const POPUPS: Record<
  PopupName,
  {
    title: string
    icon: XpIconName
    body: ReactNode
    bodyClass: string
    width?: string
    /** Where it opens on wide screens, as a share of the window away from the centre. */
    at?: { x: number; y: number }
  }
> = {
  past: { title: 'Past DeerHacks', icon: 'folder', body: <PastDeerHacks />, bodyClass: 'p-3' },
  schedule: { title: 'Schedule', icon: 'calendar', body: <Schedule />, bodyClass: 'p-3' },
  sponsors: {
    title: 'Sponsors',
    icon: 'people',
    body: <Sponsors />,
    bodyClass: 'p-4',
    width: 'max-w-xl',
  },
  code: { title: 'Code of Conduct', icon: 'document', body: <CodeOfConduct />, bodyClass: TEXT },
  privacy: { title: 'Privacy Policy', icon: 'lock', body: <PrivacyPolicy />, bodyClass: TEXT },
  preregister: {
    title: 'Pre-register',
    icon: 'mail',
    body: <PreregisterDialog />,
    bodyClass: 'p-4',
    width: 'max-w-md',
  },
  todo: {
    title: 'todo.txt - Notepad',
    icon: 'document',
    body: <Todo />,
    bodyClass: '',
    width: 'max-w-xs',
    at: { x: -0.06, y: -0.17 },
  },
  main: {
    title: 'main (copy) (2).py - Notepad',
    icon: 'document',
    body: <MainPy />,
    bodyClass: '',
    width: 'max-w-sm',
    at: { x: 0.19, y: -0.19 },
  },
  cmd: {
    title: 'Command Prompt',
    icon: 'terminal',
    body: <CommandPrompt />,
    bodyClass: '',
    width: 'max-w-lg',
    at: { x: 0.19, y: 0.27 },
  },
  zip1: {
    title: 'deerhacks_FINAL.zip',
    icon: 'zip',
    body: (
      <WrongZip
        file="deerhacks_FINAL.zip"
        next={{ file: 'deerhacks_FINAL_v2.zip', popup: 'zip2' }}
      />
    ),
    bodyClass: 'p-4',
    width: 'max-w-sm',
  },
  zip2: {
    title: 'deerhacks_FINAL_v2.zip',
    icon: 'zip',
    body: (
      <WrongZip file="deerhacks_FINAL_v2.zip" next={{ file: 'USE THIS ONE.zip', popup: 'zip3' }} />
    ),
    bodyClass: 'p-4',
    width: 'max-w-sm',
  },
  zip3: {
    title: 'USE THIS ONE.zip',
    icon: 'zip',
    body: <WrongZip file="USE THIS ONE.zip" />,
    bodyClass: 'p-4',
    width: 'max-w-sm',
  },
  homework: {
    title: 'homework',
    icon: 'folder',
    body: <Homework />,
    bodyClass: 'p-4',
    width: 'max-w-sm',
  },
  copy: {
    title: 'Copying...',
    icon: 'folder',
    body: <CopyingFiles />,
    bodyClass: 'p-4',
    width: 'max-w-xs',
    at: { x: -0.21, y: 0.25 },
  },
  bin: {
    title: 'Recycle Bin',
    icon: 'bin',
    body: <RecycleBin />,
    bodyClass: 'p-2',
    width: 'max-w-md',
  },
}
const NAMES = Object.keys(POPUPS) as PopupName[]

type Popups = {
  /** Opens a window, or restores it and brings it to the front. */
  open: (name: PopupName) => void
  minimize: (name: PopupName) => void
  close: (name: PopupName) => void
  /** Opens windows as part of the scenery, back to front, without taking focus. */
  leaveOpen: (names: PopupName[]) => void
  /** In the order they were opened, for the taskbar. */
  windows: { name: PopupName; title: string; icon: XpIconName; front: boolean }[]
}
const PopupsContext = createContext<Popups>({
  open: () => {},
  minimize: () => {},
  close: () => {},
  leaveOpen: () => {},
  windows: [],
})
/** Id of a window's taskbar button, which takes focus when the window is minimized. */
export const taskId = (name: PopupName) => `task-${name}`

export const usePopups = () => useContext(PopupsContext)

/** Opens a popup over the current page. Must be inside RetroLayout. */
export const PopupLink = ({
  name,
  onClick,
  ...props
}: { name: PopupName } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) => {
  const { open } = usePopups()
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
  /** How many ordinary windows are under it, to start clear of them. */
  cascade: number
  minimized: boolean
  /** Was open on load and not touched yet, so it must not take focus. */
  quiet: boolean
  onFront: (name: PopupName) => void
  onMinimize: (name: PopupName) => void
  onClose: (name: PopupName) => void
}

const TITLEBAR_H = 28
const MIN_VISIBLE = 80
const placeAt = ({ x, y }: { x: number; y: number }) =>
  window.innerWidth < 1024
    ? { x: 0, y: 0 }
    : { x: x * window.innerWidth, y: y * window.innerHeight }

/** An open program on the desktop. Not modal: the page and taskbar stay usable around it. */
const Popup = ({
  name,
  depth,
  cascade,
  minimized,
  quiet,
  onFront,
  onMinimize,
  onClose,
}: PopupProps) => {
  const { title, icon, body, bodyClass, width = 'max-w-3xl', at } = POPUPS[name]
  const areaRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  // Windows opened on top of others start a little lower and to the right. Phones have no room for it.
  const [pos, setPos] = useState(() => {
    if (at) return placeAt(at)
    const step = window.innerWidth < 640 ? 0 : cascade * 24
    return { x: step, y: step }
  })

  // Closing gives focus back to whatever opened the window. Declared before the effect that moves it.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    return () => opener?.focus()
  }, [])

  // Opened or restored: focus the form field, or the scrolling body so arrow keys work at once.
  useEffect(() => {
    if (minimized || quiet) return
    const content = bodyRef.current
    ;(content?.querySelector<HTMLElement>('[data-autofocus]') ?? content)?.focus()
  }, [minimized, quiet])

  // A smaller screen could leave a dragged window out of reach.
  useEffect(() => {
    const recentre = () => setPos(at ? placeAt(at) : { x: 0, y: 0 })
    window.addEventListener('resize', recentre)
    return () => window.removeEventListener('resize', recentre)
  }, [at])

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
      // Hidden, not unmounted, when minimized: scroll position and typed text stay.
      // Every other level is free, for the deer to stand on a window and behind the next one.
      style={{ zIndex: 20 + depth * 2, display: minimized ? 'none' : undefined }}
      className="pointer-events-none fixed inset-x-0 bottom-[var(--taskbar-h)] top-0 flex items-center justify-center p-3 sm:p-6"
    >
      <Window
        title={title}
        icon={<XpIcon name={icon} />}
        buttons={['_', '×']}
        onMinimize={() => onMinimize(name)}
        onClose={() => onClose(name)}
        onTitlePointerDown={startDrag}
        onPointerDownCapture={() => onFront(name)}
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
        className={`pointer-events-auto flex max-h-full w-full flex-col md:max-h-[80%] ${width}`}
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
  // In the order they were opened.
  const [opened, setOpened] = useState<PopupName[]>([])
  // The ones on screen, back to front. An opened window missing from here is minimized.
  const [stack, setStack] = useState<PopupName[]>([])

  const [quiet, setQuiet] = useState<PopupName[]>([])

  const open = useCallback((name: PopupName) => {
    setQuiet((q) => (q.includes(name) ? q.filter((n) => n !== name) : q))
    setOpened((o) => (o.includes(name) ? o : [...o, name]))
    setStack((s) => (s.at(-1) === name ? s : [...s.filter((n) => n !== name), name]))
  }, [])
  const leaveOpen = useCallback((names: PopupName[]) => {
    const add = (list: PopupName[]) => [...names.filter((n) => !list.includes(n)), ...list]
    setQuiet(names)
    setOpened(add)
    setStack(add)
  }, [])
  const minimize = useCallback((name: PopupName) => {
    setStack((s) => s.filter((n) => n !== name))
    document.getElementById(taskId(name))?.focus()
  }, [])
  const close = useCallback((name: PopupName) => {
    setOpened((o) => o.filter((n) => n !== name))
    setStack((s) => s.filter((n) => n !== name))
  }, [])

  useEffect(() => {
    if (isPopupName(query.open)) open(query.open)
  }, [query.open, open])

  const front = stack.at(-1)
  useEffect(() => {
    if (!front) return
    const onKey = (e: KeyboardEvent) => {
      // An open Start menu is on top, so Escape closes that first.
      if (e.key !== 'Escape' || document.querySelector('.retro-start-menu')) return
      close(front)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [front, close])

  const context = useMemo(
    () => ({
      open,
      minimize,
      close,
      leaveOpen,
      windows: opened.map((name) => ({
        name,
        title: POPUPS[name].title,
        icon: POPUPS[name].icon,
        front: name === front,
      })),
    }),
    [open, minimize, close, leaveOpen, opened, front],
  )

  return (
    <PopupsContext.Provider value={context}>
      {children}
      {/* Fixed order, stacked by z-index: moving DOM nodes would lose their scroll position. */}
      {NAMES.filter((n) => opened.includes(n)).map((n) => (
        <Popup
          key={n}
          name={n}
          depth={Math.max(0, stack.indexOf(n))}
          cascade={
            stack.slice(0, Math.max(0, stack.indexOf(n))).filter((s) => !POPUPS[s].at).length
          }
          minimized={!stack.includes(n)}
          quiet={quiet.includes(n)}
          onFront={open}
          onMinimize={minimize}
          onClose={close}
        />
      ))}
    </PopupsContext.Provider>
  )
}
