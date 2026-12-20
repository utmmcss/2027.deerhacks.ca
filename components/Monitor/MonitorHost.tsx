import dynamic from 'next/dynamic'
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import BootScreen from './BootScreen'
import { type Entry, entryMode, resolveEntry } from './entry'
import { PENDING_SCREEN, PLAIN_SCREEN, type Screen, ScreenProvider } from './ScreenContext'

// The 3D room is client-only; the server renders the plain page inside .monitor-page.
const MonitorStage = dynamic(() => import('./MonitorStage'), { ssr: false })

const LOAD_TIMEOUT_MS = 10_000

const readStorage = (storage: () => Storage, key: string) => {
  try {
    return storage().getItem(key) === '1'
  } catch {
    return false
  }
}

const MonitorHost = ({ children }: { children: ReactNode }) => {
  const pageRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [entry, setEntry] = useState<Entry | null>(null)
  const [screen, setScreen] = useState<Screen>(PENDING_SCREEN)

  // Decided once per page load from the URL the window first opened (client navigation never re-decides).
  useEffect(() => {
    const decided = resolveEntry({
      mode: entryMode(process.env.NEXT_PUBLIC_MONITOR_ENTRY),
      pathname: window.location.pathname,
      bareWindow: readStorage(() => window.sessionStorage, 'deerhacks-bare'),
      remembered: readStorage(() => window.localStorage, 'deerhacks-monitor-on'),
    })
    if (decided === 'bare') {
      delete document.documentElement.dataset.monitor
      setScreen(PLAIN_SCREEN)
    }
    setEntry(decided)
  }, [])

  // Show the plain page: no WebGL, model failed or too slow. Unmounting the stage disposes a late one.
  const fallback = useCallback(() => {
    delete document.documentElement.dataset.monitor
    setScreen(PLAIN_SCREEN)
    setEntry('bare')
  }, [])

  // Slow phone or event Wi-Fi: give up on the room 10 s after navigation start.
  const ready = useRef(false)
  const onReady = useCallback(() => {
    ready.current = true
  }, [])
  const waiting = entry === 'scene1' || entry === 'scene2'
  useEffect(() => {
    if (!waiting) return
    const id = window.setTimeout(() => {
      if (!ready.current) fallback()
    }, Math.max(0, LOAD_TIMEOUT_MS - performance.now()))
    return () => window.clearTimeout(id)
  }, [waiting, fallback])

  return (
    <ScreenProvider value={screen}>
      <div ref={pageRef} className="monitor-page">
        <div ref={scrollRef} className="monitor-scroll">
          {children}
        </div>
        <BootScreen />
        <div id="monitor-portal" />
      </div>
      {(entry === 'scene1' || entry === 'scene2') && (
        <MonitorStage
          pageRef={pageRef}
          scrollRef={scrollRef}
          initialScene={entry}
          onScreen={setScreen}
          onReady={onReady}
          onFail={fallback}
        />
      )}
    </ScreenProvider>
  )
}

export default MonitorHost
