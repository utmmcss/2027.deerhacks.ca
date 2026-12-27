import { useEffect, useRef } from 'react'

/** The box a mouse drags out on the empty desktop, as in Windows. Icons it touches stay selected
    until the next click on the desktop. Must be a direct child of `.xp-desktop`. */
const DesktopSelection = () => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const desktop = box?.parentElement
    if (!box || !desktop) return

    /** Selects the icons under `area`, and only those. */
    const select = (area?: DOMRect) => {
      desktop.querySelectorAll('.xp-desktop-icons a').forEach((icon) => {
        const r = icon.getBoundingClientRect()
        const hit =
          !!area &&
          r.left < area.right &&
          r.right > area.left &&
          r.top < area.bottom &&
          r.bottom > area.top
        icon.classList.toggle('xp-selected', hit)
      })
    }

    const start = (e: PointerEvent) => {
      if (e.button !== 0) return
      select()
      // Fingers scroll. Icons, the deer and message windows have their own use for a drag.
      if (e.pointerType === 'touch' || e.target !== desktop) return

      const at = (p: PointerEvent) => {
        const { left, top, width, height } = desktop.getBoundingClientRect()
        return {
          x: Math.min(width, Math.max(0, p.clientX - left)),
          y: Math.min(height, Math.max(0, p.clientY - top)),
        }
      }
      const from = at(e)
      const move = (m: PointerEvent) => {
        const to = at(m)
        box.hidden = false
        box.style.left = `${Math.min(from.x, to.x)}px`
        box.style.top = `${Math.min(from.y, to.y)}px`
        box.style.width = `${Math.abs(to.x - from.x)}px`
        box.style.height = `${Math.abs(to.y - from.y)}px`
        select(box.getBoundingClientRect())
      }
      // Or the drag would also highlight the page's text.
      const keepText = (s: Event) => s.preventDefault()
      const stop = () => {
        box.hidden = true
        desktop.removeEventListener('pointermove', move)
        desktop.removeEventListener('selectstart', keepText)
        desktop.removeEventListener('lostpointercapture', stop)
      }
      desktop.setPointerCapture(e.pointerId)
      desktop.addEventListener('pointermove', move)
      desktop.addEventListener('selectstart', keepText)
      desktop.addEventListener('lostpointercapture', stop)
    }

    desktop.addEventListener('pointerdown', start)
    return () => desktop.removeEventListener('pointerdown', start)
  }, [])

  return <div ref={ref} className="xp-selection" aria-hidden hidden />
}

export default DesktopSelection
