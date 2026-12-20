import Image from 'next/image'
import { CSSProperties, useEffect, useState } from 'react'

import { bootTimeline } from './engine/timeline'
import { useScreen } from './ScreenContext'

/** DeerHacks loading screen over the screen during a real power-on, timed from the power-on timeline. */
const BootScreen = () => {
  const { scene } = useScreen()
  const [vars, setVars] = useState<CSSProperties | null>(null)

  useEffect(() => {
    if (scene !== 'poweringOn') return
    // Read at each power-on (never during render: SSR); the timeline is seconds from the button press.
    const { bar, out } = bootTimeline(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    setVars({
      '--boot-bar-delay': `${bar?.[0] ?? 0}s`,
      '--boot-bar-dur': `${bar ? bar[1] - bar[0] : 0}s`,
      '--boot-out-delay': `${out[0]}s`,
      '--boot-out-dur': `${out[1] - out[0]}s`,
      '--boot-bar-display': bar ? 'block' : 'none',
    } as CSSProperties)
  }, [scene])

  if (scene !== 'poweringOn' || !vars) return null
  return (
    <div className="boot-screen" data-boot aria-hidden="true" style={vars}>
      <div className="boot-grain" />
      <Image
        src="/deerhacks_logo_no_bg.png"
        alt=""
        width={192}
        height={192}
        className="boot-logo"
        priority
      />
      <p className="boot-title">DEERHACKS</p>
      <div className="boot-bar">
        <div className="boot-bar-fill" />
      </div>
      <p className="boot-text">LOADING…</p>
    </div>
  )
}

export default BootScreen
