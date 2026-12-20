import { useRouter } from 'next/router'
import { RefObject, useEffect, useRef, useState } from 'react'

import { createStage, type Phase, type Stage } from './engine/stage'
import type { Screen } from './ScreenContext'

type Props = {
  pageRef: RefObject<HTMLDivElement>
  scrollRef: RefObject<HTMLDivElement>
  initialScene: 'scene1' | 'scene2'
  onScreen: (screen: Screen) => void
  onReady: () => void
  onFail: () => void
}

const MODEL_URL = '/models/Computer.glb'

/** The room, the computer and its two power buttons; turns .monitor-page into the screen. */
const MonitorStage = ({ pageRef, scrollRef, initialScene, onScreen, onReady, onFail }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const powerOnRef = useRef<HTMLButtonElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const prevPhase = useRef<Phase | null>(null)
  const [phase, setPhase] = useState<Phase | null>(null)
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    const page = pageRef.current!
    createStage({
      container: containerRef.current!,
      panel: page,
      frame: frameRef.current!,
      button: powerOnRef.current!,
      modelUrl: MODEL_URL,
      initialScene,
      isCancelled: () => cancelled,
      onSceneChange: (next) => {
        if (!cancelled) setPhase(next)
      },
    })
      .then((stage) => {
        if (!stage) return
        if (cancelled) return stage.dispose()
        stageRef.current = stage
        document.documentElement.dataset.monitor = 'active'
        onReady()
      })
      .catch((err) => {
        if (cancelled) return // a load we already gave up on (timeout, unmount) is not an error
        console.error('DeerHacks: 3D monitor unavailable, showing the site directly.', err)
        onFail()
      })
    return () => {
      cancelled = true
      stageRef.current?.dispose()
      stageRef.current = null
      page.removeAttribute('style')
      page.removeAttribute('inert')
      page.removeAttribute('aria-hidden')
    }
  }, [pageRef, initialScene, onReady, onFail])

  // The screen is only usable in Scene 2; focus follows the scene.
  useEffect(() => {
    const page = pageRef.current
    const scroller = scrollRef.current
    if (!page || !scroller || !phase) return
    const before = prevPhase.current
    prevPhase.current = phase
    const live = phase === 'scene2'
    page.toggleAttribute('inert', !live)
    if (live) page.removeAttribute('aria-hidden')
    else page.setAttribute('aria-hidden', 'true')
    scroller.tabIndex = -1
    onScreen({ active: true, scene: phase, scroller, powerOff: () => stageRef.current?.powerOff() })
    if (live) {
      scroller.focus({ preventScroll: true })
      try {
        window.localStorage.setItem('deerhacks-monitor-on', '1')
      } catch {
        // storage blocked: `remember` just won't remember
      }
    }
    if (phase === 'scene1' && before === 'poweringOff') {
      // The stage reveals the hit target on its next frame; focus after that.
      let raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => powerOnRef.current?.focus({ preventScroll: true }))
      })
      return () => cancelAnimationFrame(raf)
    }
  }, [phase, pageRef, scrollRef, onScreen])

  // Client-side navigation stays inside the screen: new pages start at the top, #hash links scroll to their target.
  useEffect(() => {
    const onDone = (url: string) => {
      const scroller = scrollRef.current
      if (!scroller || !stageRef.current) return
      const hash = url.split('#')[1]
      const target = hash ? document.getElementById(decodeURIComponent(hash)) : null
      if (target) target.scrollIntoView()
      else scroller.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
    router.events.on('routeChangeComplete', onDone)
    router.events.on('hashChangeComplete', onDone)
    return () => {
      router.events.off('routeChangeComplete', onDone)
      router.events.off('hashChangeComplete', onDone)
    }
  }, [router.events, scrollRef])

  return (
    <>
      <div ref={containerRef} className="monitor-stage">
        <div ref={frameRef} className="monitor-frame" />
        <button
          ref={powerOnRef}
          type="button"
          className="power-hit"
          aria-label="Turn on monitor"
          hidden={phase !== 'scene1'}
          onClick={() => stageRef.current?.powerOn()}
        >
          <span className="power-ring" aria-hidden="true" />
        </button>
      </div>
      {/* Outside the stage (z-index 1) so it floats above the page (z-index 2); hidden on retro pages, which use Start > Shut Down. */}
      <button
        type="button"
        className="power-off"
        aria-label="Turn off monitor"
        title="Turn off"
        hidden={phase !== 'scene2'}
        onClick={() => stageRef.current?.powerOff()}
      >
        <span className="power-off-cap" aria-hidden="true" />
      </button>
    </>
  )
}

export default MonitorStage
