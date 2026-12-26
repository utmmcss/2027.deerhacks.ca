import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react'

import { useScreen } from '@/components/Monitor/ScreenContext'

import { OWN_REST, say, type Topic } from './deerLines'
import {
  type Action,
  catchAt,
  CLIPS,
  hiddenAt,
  type Ledge,
  nextAction,
  POUNCE_AFTER,
  TICK,
} from './pet'

const SIZE = 80 // .xp-deer
const HALF = SIZE / 2
const STEP = 4 // px per tick: two of the sprite's own pixels
const CURSOR_X = 68 // where the sprite's stolen cursor sits in its cell, facing right
const REACH = 320
const POUNCE_REST = 30_000
const GRAVITY = 1900 // px per second, per second
const HARD_FALL = 260 // px
const SCRUFF = 50 // how far above its feet the mouse holds it
const IN_HAND = 59 // z-index: over every window, under the taskbar
const HEADROOM = 24 // window tops nearer the top of the screen than this would hide it
const EDGE = 12 // how close to a window's corners it walks
const SPEECH = 4000 // how long a bubble stays
const FIRST_REMARK = 10_000
const TAIL = 8 // .xp-deer-bubble::after
/** Top of its head above its feet, when standing and when lying down. */
const HEAD = 58
const HEAD_DOWN = 34
const LYING: Action[] = ['doze', 'sleep', 'splat', 'pounce']

type Platform = Ledge & { el: HTMLElement }

type Pet = {
  /** Left side of the sprite and height of the feet, from the desktop's top left corner. */
  x: number
  y: number
  left: boolean
  /** The window it stands on. Null on the ground or in the air. */
  on: HTMLElement | null
  air: boolean
  /** Dropped onto the ground in front of a window, and not clear of it yet. */
  front: boolean
}

type Controls = { poke: () => void; grab: (event: ReactPointerEvent<HTMLButtonElement>) => void }

/**
 * A pixel deer that lives on the desktop. Click it to make it hop, or pick it up and drop it: it
 * lands on the taskbar or on top of a window, and is only ever as far forward as what it stands on.
 * What it says is in deerLines.ts.
 */
const DesktopDeer = () => {
  const { active, scene } = useScreen()
  const running = !active || scene === 'scene2'
  const ref = useRef<HTMLButtonElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const controls = useRef<Controls>()
  // Kept so it carries on from there after the computer is switched off and on.
  const place = useRef<Pet>()
  const [still, setStill] = useState(true)
  /** Its answer to a click, for screen readers. They are spared its other remarks. */
  const [reply, setReply] = useState('')

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const deer = ref.current
    const bubble = bubbleRef.current
    const desktop = deer?.parentElement
    if (!deer || !bubble || !desktop || still || !running) return

    const room = () => Math.max(0, desktop.clientWidth - SIZE)
    const floor = () => desktop.clientHeight
    const pet = (place.current ??= {
      x: Math.round(room() * 0.42),
      y: floor(),
      left: false,
      on: null,
      air: false,
      front: false,
    })
    let action: Action = 'idle'
    let tick = 0
    let target = pet.x
    let hunting = false
    let clicks = 0
    let lastSeen = performance.now()
    let lastPounce = -POUNCE_REST
    let mouse: { x: number; y: number; at: number } | null = null
    let speed = { x: 0, y: 0 }
    let peak = pet.y
    let letGo: (() => void) | null = null
    let line = ''
    let spokeAt = performance.now() - OWN_REST + FIRST_REMARK
    let onLeft = 0 // where the window it stands on was last frame

    const measure = (el: HTMLElement): Platform => {
      const box = desktop.getBoundingClientRect()
      const { left, right, top, bottom } = el.getBoundingClientRect()
      return {
        el,
        left: left - box.left,
        right: right - box.left,
        top: top - box.top - 4, // the frame is drawn 4px outside the box
        bottom: bottom - box.top,
        z: Number(el.parentElement?.style.zIndex) || 0,
      }
    }
    /** Every window on screen. Minimized ones have no size. */
    const windows = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>(
          '[role="dialog"] > .win-window, .xp-desktop-message > .win-window',
        ),
      )
        .filter((el) => el.offsetWidth > 0)
        .map(measure)
    const standing = () => (pet.on?.isConnected && pet.on.offsetWidth ? measure(pet.on) : null)

    const draw = () => {
      const { row, frames } = CLIPS[action]
      const z = letGo || pet.air || pet.front ? IN_HAND : pet.on ? measure(pet.on).z + 1 : 0
      const x = Math.round(pet.x)
      const y = Math.round(pet.y - floor())
      deer.style.backgroundPosition = `${-frames[tick % frames.length] * SIZE}px ${-row * SIZE}px`
      deer.style.transform = `translate(${x}px, ${y}px) scaleX(${pet.left ? -1 : 1})`
      deer.style.zIndex = z ? String(z) : ''
    }
    /** Keeps the bubble over its head and on the screen. */
    const drawBubble = () => {
      const talking = line !== '' && performance.now() - spokeAt < SPEECH
      // Behind a window, the words would seem to come from the window.
      const hidden = !letGo && !pet.air && !pet.front && covered(windows(), pet.x)
      bubble.hidden = !talking || hidden
      if (bubble.hidden) return
      const { offsetWidth: width, offsetHeight: height } = bubble
      const middle = pet.x + HALF
      const most = Math.max(4, desktop.clientWidth - width - 4)
      const x = Math.round(Math.min(most, Math.max(4, middle - width / 2)))
      const above = pet.y - (LYING.includes(action) ? HEAD_DOWN : HEAD) - TAIL - height
      const below = above < 4
      bubble.classList.toggle('xp-deer-bubble-below', below)
      const y = Math.round(below ? pet.y + TAIL + 4 : above)
      bubble.style.transform = `translate(${x}px, ${y}px)`
      bubble.style.setProperty('--tail', `${Math.round(middle - x)}px`)
    }
    const speak = (topic: Topic) => {
      const now = performance.now()
      const words = say(topic, { last: line, since: now - spokeAt }, Math.random)
      if (!words) return
      line = words
      spokeAt = now
      bubble.textContent = words
      if (topic === 'poke' || topic === 'annoyed') setReply(words)
    }
    const start = (next: Action) => {
      action = next
      tick = 0
      if (
        next === 'idle' ||
        next === 'snack' ||
        next === 'hack' ||
        next === 'sleep' ||
        next === 'pounce' ||
        next === 'held' ||
        next === 'splat'
      ) {
        speak(next)
      }
      // The deer has the cursor now, so the real one disappears.
      desktop.classList.toggle('xp-cursor-stolen', next === 'pounce')
    }

    /** How far it can walk on what it stands on. */
    const range = () => {
      const ledge = standing()
      if (!ledge) return { min: 0, max: room() }
      const min = Math.max(0, ledge.left + EDGE - HALF)
      return { min, max: Math.max(min, Math.min(room(), ledge.right - EDGE - HALF)) }
    }
    const walkTo = (x: number) => {
      target = x
      pet.left = target < pet.x
      start('walk')
    }
    const covered = (ledges: Platform[], x: number) =>
      hiddenAt(ledges, x + HALF, pet.y - 30, standing()?.z ?? 0)
    /** Somewhere to stroll to. It may pass behind windows but tries not to stop there. */
    const wander = () => {
      const ledge = standing()
      if (ledge && Math.random() < 0.25) {
        // Off the edge, if there is any desktop on that side.
        const drops = [ledge.left - HALF - 6, ledge.right - HALF + 6].filter(
          (x) => x >= 0 && x <= room(),
        )
        if (drops.length) return walkTo(drops[Math.floor(Math.random() * drops.length)])
      }
      const { min, max } = range()
      const ledges = windows()
      const spots = Array.from({ length: 12 }, () => Math.round(min + Math.random() * (max - min)))
      walkTo(spots.find((x) => !covered(ledges, x)) ?? spots[0])
    }

    /** Where to stand to pounce on the resting mouse, if the deer can get to it. */
    const prey = (now: number) => {
      if (!mouse || now - mouse.at < POUNCE_AFTER || now - lastPounce < POUNCE_REST) return null
      const box = desktop.getBoundingClientRect()
      const x = mouse.x - box.left
      const above = pet.y - (mouse.y - box.top)
      if (Math.abs(x - pet.x - HALF) > REACH || above < 0 || above > SIZE * 1.5) return null
      const { min, max } = range()
      const spots = [
        { x: x - CURSOR_X, left: false },
        { x: x - (SIZE - CURSOR_X), left: true },
      ].filter((spot) => spot.x >= min && spot.x <= max)
      return spots.sort((a, b) => Math.abs(a.x - pet.x) - Math.abs(b.x - pet.x))[0] ?? null
    }

    const finish = (now: number) => {
      const spot = prey(now)
      if (hunting && spot) {
        hunting = false
        lastPounce = now
        pet.left = spot.left
        return start('pounce')
      }
      // A window was opened or dragged over it, or it was dropped in front of one.
      if (action === 'idle' && (pet.front || covered(windows(), pet.x))) return wander()
      const next = nextAction(
        { last: action, quiet: now - lastSeen, prey: spot !== null },
        Math.random(),
      )
      if (next === 'pounce' && spot) {
        hunting = true
        return walkTo(spot.x)
      }
      if (next === 'walk') return wander()
      start(next)
    }

    const step = (now: number) => {
      tick += 1
      if (letGo || pet.air) return
      if (hunting && !prey(now)) {
        hunting = false
        start('idle')
      } else if (!hunting && (action === 'idle' || action === 'walk') && prey(now)) {
        finish(now)
      } else if (action === 'walk') {
        const gap = target - pet.x
        pet.x += Math.sign(gap) * Math.min(STEP, Math.abs(gap))
        if (Math.abs(gap) <= STEP) finish(now)
      } else if (tick >= CLIPS[action].frames.length) finish(now)
    }

    const drop = (x = 0, y = 0) => {
      pet.on = null
      pet.air = true
      hunting = false
      speed = { x, y }
      peak = pet.y
      start('fall')
    }
    const land = (y: number, on: HTMLElement | null) => {
      pet.y = y
      pet.on = on
      pet.air = false
      // Without this it would vanish behind a window it had just been falling in front of.
      pet.front = !on
      if (on) onLeft = measure(on).left
      start(y - peak > HARD_FALL ? 'splat' : 'land')
    }

    const fly = (seconds: number) => {
      const from = pet.y
      speed.y += GRAVITY * seconds
      pet.x += speed.x * seconds
      pet.y += speed.y * seconds
      peak = Math.min(peak, pet.y)
      if (pet.x < 0 || pet.x > room()) {
        pet.x = Math.min(room(), Math.max(0, pet.x))
        speed.x *= -0.5
      }
      if (speed.y <= 0) return
      const to = Math.min(pet.y, floor())
      const ledge = catchAt(windows(), pet.x + HALF, Math.max(from, HEADROOM), to)
      if (ledge) land(ledge.top, ledge.el)
      else if (pet.y >= floor()) land(floor(), null)
    }

    /** Rides along with whatever it stands on, and falls when that is gone. */
    const stand = () => {
      if (pet.on) {
        const ledge = standing()
        if (!ledge || ledge.top < HEADROOM) return drop()
        pet.x += ledge.left - onLeft
        target += ledge.left - onLeft
        onLeft = ledge.left
        pet.y = ledge.top
        const middle = pet.x + HALF
        if (middle < ledge.left || middle > ledge.right) return drop()
      } else {
        pet.y = floor()
        if (pet.front) {
          pet.front = windows().some(
            (w) => w.right > pet.x && w.left < pet.x + SIZE && w.bottom > pet.y - SIZE,
          )
        }
      }
      pet.x = Math.min(room(), Math.max(0, pet.x))
    }

    let last = performance.now()
    let owed = 0
    let request = 0
    const frame = () => {
      request = requestAnimationFrame(frame)
      const now = performance.now()
      const passed = Math.min(now - last, 50)
      last = now
      if (!letGo) {
        if (pet.air) fly(passed / 1000)
        else stand()
      }
      owed += passed
      if (owed >= TICK) {
        owed -= TICK
        step(now)
      }
      draw()
      drawBubble()
    }

    const grab = (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0 || letGo) return
      const { pointerId, clientX, clientY } = event
      let held = false
      let trail = [{ x: clientX, y: clientY, at: performance.now() }]
      const move = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return
        if (!held) {
          if (Math.hypot(e.clientX - clientX, e.clientY - clientY) < 5) return
          held = true
          letGo = end
          hunting = false
          pet.on = null
          pet.air = false
          pet.front = false
          start('held')
        }
        const now = performance.now()
        trail = [...trail.filter((p) => now - p.at < 90), { x: e.clientX, y: e.clientY, at: now }]
        const box = desktop.getBoundingClientRect()
        if (Math.abs(e.movementX) > 1) pet.left = e.movementX < 0
        pet.x = Math.min(room(), Math.max(0, e.clientX - box.left - HALF))
        pet.y = Math.min(floor(), Math.max(HEADROOM, e.clientY - box.top + SCRUFF))
      }
      const end = () => {
        deer.removeEventListener('pointermove', move)
        deer.removeEventListener('pointerup', end)
        deer.removeEventListener('pointercancel', end)
        if (!held) return
        letGo = null
        lastPounce = performance.now()
        // Let go with its feet just inside a title bar still counts as on top.
        const near = Math.max(pet.y - 18, HEADROOM)
        pet.y = catchAt(windows(), pet.x + HALF, near, pet.y)?.top ?? pet.y
        // Thrown with the speed of the last moments of the drag.
        const now = performance.now()
        const recent = trail.filter((p) => now - p.at < 90)
        const [a, b] = [recent[0], recent[recent.length - 1]]
        const seconds = a && b ? (b.at - a.at) / 1000 : 0
        const throwAt = (distance: number) =>
          seconds > 0.01 ? Math.max(-900, Math.min(900, distance / seconds)) : 0
        drop(throwAt(b?.x - a?.x), throwAt(b?.y - a?.y))
        // The click that ends a drag is not a poke.
        dragged = true
        window.setTimeout(() => (dragged = false))
      }
      deer.setPointerCapture(pointerId)
      deer.addEventListener('pointermove', move)
      deer.addEventListener('pointerup', end)
      deer.addEventListener('pointercancel', end)
    }
    let dragged = false
    const poke = () => {
      if (dragged || letGo || pet.air) return
      hunting = false
      lastPounce = performance.now()
      clicks += 1
      start(clicks % 5 ? 'hop' : 'oops')
      speak(clicks % 5 ? 'poke' : 'annoyed')
    }
    controls.current = { poke, grab }

    const wake = () => {
      lastSeen = performance.now()
      if (action !== 'doze' && action !== 'sleep') return
      start('idle')
      speak('wake')
    }
    const giveBack = () => {
      if (action === 'pounce') start('idle')
    }
    const onMove = (event: PointerEvent) => {
      // Browsers can report a move when only the page under the mouse changed.
      if (mouse && event.clientX === mouse.x && event.clientY === mouse.y) return
      wake()
      giveBack()
      const onDesktop = event.pointerType === 'mouse' && desktop.contains(event.target as Node)
      mouse = onDesktop ? { x: event.clientX, y: event.clientY, at: lastSeen } : null
    }
    const onLeave = () => {
      mouse = null
    }

    if (pet.on) onLeft = standing()?.left ?? 0
    frame()
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', wake)
    window.addEventListener('pointerdown', giveBack)
    window.addEventListener('keydown', wake)
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      letGo?.()
      controls.current = undefined
      bubble.hidden = true
      desktop.classList.remove('xp-cursor-stolen')
      cancelAnimationFrame(request)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('pointerdown', giveBack)
      window.removeEventListener('keydown', wake)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [running, still])

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label="Pet the deer"
        disabled={still}
        className="xp-deer"
        onPointerDown={(event) => controls.current?.grab(event)}
        onClick={() => controls.current?.poke()}
      />
      <div ref={bubbleRef} className="xp-deer-bubble" aria-hidden hidden />
      <span role="status" className="sr-only">
        {reply}
      </span>
    </>
  )
}

export default DesktopDeer
