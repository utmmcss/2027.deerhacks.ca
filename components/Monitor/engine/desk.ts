import {
  BoxGeometry,
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/*
 * The desk the monitor stands on. Top surface sits at y = 0 (where the stand's foot rests),
 * so anything placed "on the desk" just needs y = 0 plus its own height.
 */

export const DESK = {
  width: 1.3,
  depth: 0.62,
  thickness: 0.03,
  height: 0.74, // floor to desktop
  centerZ: -0.06,
}

/** Deterministic pseudo-random so the grain looks the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function woodTexture() {
  const w = 2048, h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  const rand = rng(1337)

  // Muted walnut base with gentle lengthwise variation.
  const base = ctx.createLinearGradient(0, 0, 0, h)
  base.addColorStop(0, '#5e4635')
  base.addColorStop(0.5, '#563f2f')
  base.addColorStop(1, '#5b4333')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  // Long grain lines running along the desk's width.
  for (let i = 0; i < 260; i++) {
    const y0 = rand() * h
    const amp = 2 + rand() * 7
    const freq = 0.002 + rand() * 0.004
    const phase = rand() * Math.PI * 2
    const dark = rand() < 0.7
    ctx.strokeStyle = dark ? `rgba(34, 22, 14, ${0.06 + rand() * 0.14})` : `rgba(150, 115, 85, ${0.04 + rand() * 0.07})`
    ctx.lineWidth = 0.6 + rand() * 2.2
    ctx.beginPath()
    for (let x = 0; x <= w; x += 16) {
      const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.1 + phase) * amp * 0.3
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  // A few soft pores / flecks.
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = `rgba(50, 32, 20, ${0.04 + rand() * 0.08})`
    ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 6, 0.8 + rand() * 1.2)
  }

  // Soft light falloff toward the desk's ends, as if lit by a lamp near the monitor.
  ctx.save()
  ctx.translate(w * 0.5, h * 0.5)
  ctx.scale(1, h / w)
  const pool = ctx.createRadialGradient(0, 0, w * 0.12, 0, 0, w * 0.62)
  pool.addColorStop(0, 'rgba(0,0,0,0)')
  pool.addColorStop(1, 'rgba(0,0,0,0.6)')
  ctx.fillStyle = pool
  ctx.fillRect(-w / 2, -w / 2, w, w)
  ctx.restore()

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  return texture
}

/** Soft radial blob that grounds the stand on the desktop. */
function contactShadowTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(0,0,0,0.55)')
  g.addColorStop(0.45, 'rgba(0,0,0,0.28)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

type Contact = { x: number; z: number; w: number; d: number }

/** Top size (m) and centre, plus footprints that get a soft contact shadow. */
export function createDesk({
  width = DESK.width,
  depth = DESK.depth,
  centerX = 0,
  centerZ = DESK.centerZ,
  contacts = [] as Contact[],
} = {}) {
  const group = new Group()
  group.name = 'Desk'
  const disposables: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(x: T): T => (disposables.push(x), x)

  // Top
  const wood = keep(woodTexture())
  const topGeo = keep(new RoundedBoxGeometry(width, DESK.thickness, depth, 4, 0.008))
  const topMat = keep(new MeshStandardMaterial({ map: wood, color: 0xffffff, roughness: 0.7, metalness: 0 }))
  const top = new Mesh(topGeo, topMat)
  top.name = 'DeskTop'
  top.position.set(centerX, -DESK.thickness / 2, centerZ)
  top.receiveShadow = true
  group.add(top)

  // Legs: slim graphite steel, inset from the corners.
  const legH = DESK.height - DESK.thickness
  const legGeo = keep(new BoxGeometry(0.032, legH, 0.032))
  const legMat = keep(new MeshStandardMaterial({ color: 0x2b2c2d, roughness: 0.45, metalness: 0.6 }))
  const ix = width / 2 - 0.06
  const iz = depth / 2 - 0.06
  for (const [x, z] of [[-ix, -iz], [ix, -iz], [-ix, iz], [ix, iz]]) {
    const leg = new Mesh(legGeo, legMat)
    leg.position.set(centerX + x, -DESK.thickness - legH / 2, centerZ + z)
    leg.castShadow = true
    group.add(leg)
  }

  // Apron rail under the front and back edges ties the legs together visually.
  const railGeo = keep(new BoxGeometry(width - 0.14, 0.05, 0.018))
  for (const z of [-iz, iz]) {
    const rail = new Mesh(railGeo, legMat)
    rail.position.set(centerX, -DESK.thickness - 0.025, centerZ + z)
    group.add(rail)
  }

  // Soft contact shadows under whatever stands on the desk.
  const shadowTex = keep(contactShadowTexture())
  const shadowGeo = keep(new PlaneGeometry(1, 1))
  const shadowMat = keep(new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }))
  for (const c of contacts) {
    const contact = new Mesh(shadowGeo, shadowMat)
    contact.name = 'DeskContactShadow'
    contact.rotation.x = -Math.PI / 2
    contact.scale.set(c.w, c.d, 1)
    contact.position.set(c.x, 0.0006, c.z)
    contact.renderOrder = 1
    contact.raycast = () => {}; // never blocks clicks
    group.add(contact)
  }

  return {
    group,
    dispose() {
      group.removeFromParent()
      for (const d of disposables) d.dispose()
    },
  }
}
