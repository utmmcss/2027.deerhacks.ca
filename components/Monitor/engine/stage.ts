import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

import { type Computer, loadComputer } from './computer'
import { createDesk } from './desk'
import { homography, lerpPose, type Pose } from './math'
import { type Range, TIMELINE } from './timeline'

/*
 * The 3D stage. Scene 1: computer off, the room is free to explore (drag / scroll / pinch /
 * arrow keys) and anything registered with addEasterEgg() is clickable. Scene 2: computer on,
 * the site fills the whole window; powering off (Start menu or corner button) returns to Scene 1.
 * Between them run 'poweringOn' / 'poweringOff'. Every frame the stage keeps three DOM layers
 * aligned with the model: the power-button hit target, the site panel (mapped onto the CRT glass
 * with a CSS homography, then expanded to the window) and the flat bezel frame.
 */

export type Phase = 'scene1' | 'poweringOn' | 'scene2' | 'poweringOff'

type EggEvent = { object: Object3D; point: Vector3; stage: Stage }
type Egg = { onActivate?: (e: EggEvent) => void; label?: string }

export type Stage = {
  readonly state: Phase
  powerOn(): void
  powerOff(): void
  addEasterEgg(o: Object3D, cfg: Egg): () => void
  invalidate(): void
  dispose(): void
}

type StageOptions = {
  container: HTMLElement
  panel: HTMLElement
  frame: HTMLElement
  button: HTMLButtonElement
  modelUrl: string
  initialScene: 'scene1' | 'scene2'
  isCancelled: () => boolean
  onSceneChange: (p: Phase) => void
}

type VPose = Pose & { target: Vector3 }
type Pt = [number, number]

// Scene 1 is a room: the camera may wander, but not through the floor or out of the room.
const ROOM = {
  camera: new Box3(new Vector3(-4, 0.03, -4), new Vector3(4, 2.6, 4)),
  target: new Box3(new Vector3(-1.0, 0.05, -1.0), new Vector3(1.0, 0.7, 1.0)),
}

// three@0.159 has no scene.environmentIntensity; set it per material instead.
const ENV_INTENSITY = 0.42

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ramp = (t: number, [a, b]: Range) => clamp01((t - a) / (b - a))
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const smooth = (x: number) => x * x * (3 - 2 * x)
const lerp = MathUtils.lerp

function boxCorners({ min, max }: Box3) {
  const pts: Vector3[] = []
  for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) pts.push(new Vector3(x, y, z))
  return pts
}

function applyPose(camera: PerspectiveCamera, { az, el, dist, target }: Pose) {
  camera.position.set(
    target.x + dist * Math.sin(az) * Math.cos(el),
    target.y + dist * Math.sin(el),
    target.z + dist * Math.cos(az) * Math.cos(el),
  )
  camera.lookAt(target.x, target.y, target.z)
  camera.updateMatrixWorld(true)
}

function poseFromCamera(camera: PerspectiveCamera, target: Vector3): VPose {
  const offset = camera.position.clone().sub(target)
  const dist = offset.length()
  return { az: Math.atan2(offset.x, offset.z), el: Math.asin(MathUtils.clamp(offset.y / dist, -1, 1)), dist, target: target.clone() }
}

const _v = new Vector3()
function ndcBounds(camera: PerspectiveCamera, points: Vector3[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const p of points) {
    _v.copy(p).project(camera)
    minX = Math.min(minX, _v.x); maxX = Math.max(maxX, _v.x)
    minY = Math.min(minY, _v.y); maxY = Math.max(maxY, _v.y)
  }
  return { minX, minY, maxX, maxY }
}

/** Camera distance and re-centred target so `points` fill the given NDC half-extents. */
function fitPose(camera: PerspectiveCamera, base: { az: number; el: number; target: Vector3 }, points: Vector3[], fillX: number, fillY: number): VPose {
  const pose: VPose = { ...base, dist: 1, target: base.target.clone() }
  const right = new Vector3()
  const up = new Vector3()
  for (let pass = 0; pass < 3; pass++) {
    let lo = 0.25, hi = 30
    for (let i = 0; i < 32; i++) {
      pose.dist = (lo + hi) / 2
      applyPose(camera, pose)
      const b = ndcBounds(camera, points)
      if ((b.maxX - b.minX) / 2 <= fillX && (b.maxY - b.minY) / 2 <= fillY) hi = pose.dist
      else lo = pose.dist
    }
    pose.dist = hi
    applyPose(camera, pose)
    const b = ndcBounds(camera, points)
    const tanV = Math.tan(MathUtils.degToRad(camera.fov) / 2)
    const tanH = tanV * camera.aspect
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)
    pose.target
      .addScaledVector(right, ((b.maxX + b.minX) / 2) * pose.dist * tanH)
      .addScaledVector(up, ((b.maxY + b.minY) / 2) * pose.dist * tanV)
  }
  return pose
}

function rectFromPoints(pts: Pt[]) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const x = Math.min(...xs), y = Math.min(...ys)
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }
}

function boxOf(scene: Object3D, name: string) {
  const o = scene.getObjectByName(name)
  if (!o) throw new Error(`Computer.glb is missing "${name}"`)
  return new Box3().setFromObject(o)
}

export async function createStage({
  container,
  panel,
  frame,
  button,
  modelUrl,
  initialScene,
  isCancelled,
  onSceneChange,
}: StageOptions): Promise<Stage | null> {
  // The stage owns its canvas so a cancelled (e.g. StrictMode) mount never shares a GL context.
  const canvas = document.createElement('canvas')
  canvas.className = 'stage-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  container.prepend(canvas)

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  } catch (err) {
    canvas.remove()
    throw err
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.setClearColor(0x000000, 1)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.background = new Color(0x000000)
  // The room falls away into darkness beyond the lit desk.
  const fog = new Fog(0x000000, 2.2, 5.5)
  scene.fog = fog
  const pmrem = new PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTexture

  // Soft studio light: broad key from upper-left-front, gentle fill, faint rim.
  const key = new DirectionalLight(0xfff4e6, 1.35)
  key.position.set(-0.9, 1.4, 1.6)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -0.95
  key.shadow.camera.right = 0.95
  key.shadow.camera.top = 0.75
  key.shadow.camera.bottom = -0.75
  key.shadow.camera.near = 0.5
  key.shadow.camera.far = 4
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.004
  key.shadow.radius = 6
  const fill = new DirectionalLight(0xe8eef5, 0.3)
  fill.position.set(1.4, 0.4, 1.0)
  const rim = new DirectionalLight(0xffffff, 0.35)
  rim.position.set(0.6, 1.0, -1.4)
  scene.add(key, fill, rim, new HemisphereLight(0xffffff, 0x111111, 0.25))

  // Everything that lives in the room around the monitor (easter eggs) goes in here.
  const room = new Group()
  room.name = 'Room'
  scene.add(room)
  const camera = new PerspectiveCamera(28, 1, 0.01, 50)
  const fitCamera = camera.clone() // scratch camera for framing maths

  const disposeGl = () => {
    envTexture.dispose()
    pmrem.dispose()
    renderer.dispose()
    canvas.remove()
  }

  let monitor: Computer
  try {
    monitor = await loadComputer(modelUrl)
  } catch (err) {
    disposeGl()
    throw err
  }
  if (isCancelled()) {
    monitor.dispose()
    disposeGl()
    return null
  }
  // A model missing a landmark node throws in the setup below; fail here, before anything is added to the scene.
  try {
    for (const name of ['Monitor', 'Tower', 'Keyboard', 'Mouse_Body']) boxOf(monitor.scene, name)
  } catch (err) {
    monitor.dispose()
    disposeGl()
    throw err
  }
  scene.add(monitor.scene)
  monitor.scene.traverse((o) => {
    if (o instanceof Mesh && o.name !== 'Screen' && o.name !== 'ScreenGlow') {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  monitor.scene.updateMatrixWorld(true)

  // ---- Model landmarks ----
  const modelBox = new Box3().setFromObject(monitor.scene)
  const modelPoints = boxCorners(modelBox)
  const modelCenter = modelBox.getCenter(new Vector3())
  const headBox = boxOf(monitor.scene, 'Monitor')
  const headPoints = boxCorners(headBox)
  const headFront = [
    new Vector3(headBox.min.x, headBox.max.y, headBox.max.z), new Vector3(headBox.max.x, headBox.max.y, headBox.max.z),
    new Vector3(headBox.max.x, headBox.min.y, headBox.max.z), new Vector3(headBox.min.x, headBox.min.y, headBox.max.z),
  ]
  const screenCorners = monitor.screenCorners // world, [TL, TR, BR, BL]
  const SCREEN_ASPECT = monitor.screenWidth / monitor.screenHeight
  const screenCenter = new Box3().setFromPoints(screenCorners).getCenter(new Vector3())
  const buttonNode = monitor.button
  const buttonBox = new Box3().setFromObject(buttonNode)
  const buttonCenter = buttonBox.getCenter(new Vector3()).setZ(buttonBox.max.z + 0.0005)
  const buttonEdge = buttonCenter.clone().add(new Vector3((buttonBox.max.x - buttonBox.min.x) / 2, 0, 0))
  const towerButton = monitor.towerButton

  // The desk is sized to the whole setup (monitor, tower, keyboard, mouse).
  const desk = createDesk({
    width: Math.max(1.3, modelBox.max.x - modelBox.min.x + 0.6),
    depth: Math.max(0.62, modelBox.max.z - modelBox.min.z + 0.16),
    centerX: modelCenter.x,
    centerZ: modelCenter.z,
    contacts: ['Monitor', 'Tower', 'Keyboard', 'Mouse_Body'].map((name) => {
      const b = boxOf(monitor.scene, name)
      return { x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, w: (b.max.x - b.min.x) * 1.25, d: (b.max.z - b.min.z) * 1.25 }
    }),
  })
  room.add(desk.group)
  key.target.position.set(modelCenter.x, 0, modelCenter.z)
  scene.add(key.target)
  scene.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshStandardMaterial) o.material.envMapIntensity = ENV_INTENSITY
  })

  // ---- Scene 1 navigation ----
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.rotateSpeed = 0.6
  controls.zoomSpeed = 0.8
  controls.panSpeed = 0.8
  controls.screenSpacePanning = true
  controls.minDistance = 0.3
  controls.maxDistance = 2.4
  controls.maxPolarAngle = MathUtils.degToRad(94)
  controls.listenToKeyEvents(window)

  // ---- State ----
  type Layout = ReturnType<typeof computeLayout>
  let width = 1, height = 1
  let layout: Layout | null = null
  let state: Phase = 'scene1'
  let t = 0, startedAt = 0, clipFired = false
  let fromPose: VPose | null = null
  let userMoved = false
  let dirty = true
  let disposed = false
  let lastPanelKey = ''
  const eggs = new Map<Object3D, Egg>()
  const raycaster = new Raycaster()
  const ndc = new Vector2()

  const reduced = () => reducedQuery.matches

  function project(p: Vector3): Pt {
    _v.copy(p).project(camera)
    return [((_v.x + 1) / 2) * width, ((1 - _v.y) / 2) * height]
  }

  function computeLayout() {
    fitCamera.aspect = width / height
    fitCamera.updateProjectionMatrix()
    const portrait = width < height
    // Scene 1 home shot: three-quarter view from the front-left, a little above.
    const home = fitPose(fitCamera, { az: -0.36, el: 0.24, target: modelCenter }, modelPoints, portrait ? 0.8 : 0.64, 0.68)
    // Reveal shot: square-on, whole bezel in view, ready to expand to full screen.
    const end = fitPose(fitCamera, { az: 0, el: 0.02, target: screenCenter }, headPoints, portrait ? 0.92 : 0.86, 0.8)
    const R = { x: 0, y: 0, w: Math.round(width), h: Math.round(height) }
    // The part of the full-size page that first appears on the glass.
    const band =
      R.w / R.h > SCREEN_ASPECT
        ? { w: R.h * SCREEN_ASPECT, h: R.h, x: (R.w - R.h * SCREEN_ASPECT) / 2, y: 0 } // centred: the retro pages centre their content
        : { w: R.w, h: R.w / SCREEN_ASPECT, x: 0, y: (R.h - R.w / SCREEN_ASPECT) / 2 }
    return { home, end, R, band }
  }

  function goHome() {
    if (!layout) return
    applyPose(camera, layout.home)
    controls.target.copy(layout.home.target)
    controls.update()
    userMoved = false
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight
    if (!w || !h) return
    width = w
    height = h
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    layout = computeLayout()
    panel.style.width = `${layout.R.w}px`
    panel.style.height = `${layout.R.h}px`
    document.documentElement.style.setProperty('--screen-h', `${layout.R.h}px`)
    // Let the camera reach (and back off a little past) the home shot, and fade the room beyond it.
    controls.maxDistance = Math.max(2.4, layout.home.dist * 1.5)
    fog.near = layout.home.dist + 0.4
    fog.far = layout.home.dist + 4
    if (state === 'scene1' && !userMoved) goHome()
    lastPanelKey = ''
    dirty = true
  }

  function clampToRoom() {
    ROOM.target.clampPoint(controls.target, controls.target)
    ROOM.camera.clampPoint(camera.position, camera.position)
  }

  /** Normalised progress of camera move, site fade, full-screen morph, bezel chrome and canvas. */
  function progress() {
    if (state === 'scene1') return { cam: 0, fade: 0, morph: 0, chrome: 0, canvas: 1 }
    if (state === 'scene2') return { cam: 1, fade: 1, morph: 1, chrome: 1, canvas: 0 }
    const on = state === 'poweringOn'
    if (reduced()) {
      // No camera travel or expansion: cut, and cross-fade between the 3D view and the site.
      const T = on ? TIMELINE.reducedOn : TIMELINE.reducedOff
      const f = on ? smooth(ramp(t, T.fade)) : 1 - smooth(ramp(t, T.fade))
      const past = t >= T.cut
      return { cam: past ? 1 : 0, fade: f, morph: on === past ? 1 : 0, chrome: f, canvas: 1 - f }
    }
    const T = on ? TIMELINE.on : TIMELINE.off
    const cam = easeInOutCubic(ramp(t, T.cam))
    const fade = on ? smooth(ramp(t, T.fade)) : 1 - smooth(ramp(t, T.fade))
    const morph = on ? easeInOutCubic(ramp(t, T.morph)) : 1 - easeInOutCubic(ramp(t, T.morph))
    return { cam, fade, morph, chrome: ramp(morph, [0, 0.12]), canvas: 1 - smooth(ramp(morph, [0.08, 0.5])) }
  }

  function buttonReachable() {
    _v.copy(camera.position).sub(buttonCenter)
    const dist = _v.length()
    if (_v.normalize().z < 0.2) return false // looking at the back or edge of the monitor
    raycaster.set(camera.position, _v.clone().negate())
    const hit = raycaster.intersectObjects([monitor.scene, room], true)[0]
    return !hit || hit.object === buttonNode || hit.distance >= dist - 0.003
  }

  function updateDom(p: ReturnType<typeof progress>) {
    if (!layout) return
    // Scene 1 power-button hit target.
    if (state === 'scene1' && buttonReachable()) {
      const [bx, by] = project(buttonCenter)
      const [ex, ey] = project(buttonEdge)
      const r = Math.max(4, Math.hypot(ex - bx, ey - by))
      const size = Math.min(140, Math.max(48, r * 6))
      button.style.transform = `translate(${(bx - size / 2).toFixed(2)}px, ${(by - size / 2).toFixed(2)}px)`
      button.style.width = button.style.height = `${size.toFixed(1)}px`
      button.style.setProperty('--ring', `${(r * 2 + 8).toFixed(1)}px`)
      button.style.visibility = 'visible'
    } else {
      button.style.visibility = 'hidden'
    }

    canvas.style.opacity = p.canvas.toFixed(3)
    const visible = state !== 'scene1' && p.fade > 0
    panel.style.visibility = visible ? 'visible' : 'hidden'
    frame.style.visibility = p.chrome > 0 ? 'visible' : 'hidden'
    frame.style.opacity = p.chrome.toFixed(3)
    if (!visible && p.chrome <= 0) return
    panel.style.opacity = p.fade.toFixed(3)

    const { R, band } = layout
    const m = p.morph

    // Bezel frame: grows from the 3D bezel's silhouette to the window edges.
    const F0 = rectFromPoints(headFront.map(project))
    frame.style.left = `${lerp(F0.x, 0, m).toFixed(2)}px`
    frame.style.top = `${lerp(F0.y, 0, m).toFixed(2)}px`
    frame.style.width = `${lerp(F0.w, width, m).toFixed(2)}px`
    frame.style.height = `${lerp(F0.h, height, m).toFixed(2)}px`
    frame.style.borderRadius = `${lerp(F0.w * 0.04, 0, m).toFixed(1)}px`

    // Site panel: the band of the full-size page mapped onto the glass, then expanded.
    let transform: string, clip: string
    if (m >= 1) {
      transform = `translate(${R.x}px, ${R.y}px)`
      clip = 'none'
    } else {
      const quad = screenCorners.map(project)
      const Rc: Pt[] = [[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w, R.y + R.h], [R.x, R.y + R.h]]
      const dst: Pt[] = quad.map((q, i) => [lerp(q[0], Rc[i][0], m), lerp(q[1], Rc[i][1], m)])
      const src = { x: lerp(band.x, 0, m), y: lerp(band.y, 0, m), w: lerp(band.w, R.w, m), h: lerp(band.h, R.h, m) }
      transform = `${homography(src.w, src.h, dst)} translate(${(-src.x).toFixed(3)}px, ${(-src.y).toFixed(3)}px)`
      const top = src.y, left = src.x, right = R.w - src.x - src.w, bottom = R.h - src.y - src.h
      clip = `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px round ${lerp(3, 6, m).toFixed(1)}px)`
    }
    const keyStr = transform + clip
    if (keyStr !== lastPanelKey) {
      panel.style.transform = transform
      panel.style.clipPath = clip
      lastPanelKey = keyStr
    }
  }

  function setState(next: Phase) {
    state = next
    container.dataset.scene = next
    controls.enabled = next === 'scene1'
    canvas.style.cursor = next === 'scene1' ? 'grab' : ''
    dirty = true
    onSceneChange(next)
  }

  function tick() {
    if (disposed) return
    requestAnimationFrame(tick)
    if (!layout) return
    const transitioning = state === 'poweringOn' || state === 'poweringOff'
    if (transitioning) {
      // Wall-clock timeline so the sequence keeps its pacing even when frames are dropped.
      const now = (performance.now() - startedAt) / 1000
      const dt = Math.max(0, now - t)
      t = now
      if (state === 'poweringOff' && !clipFired) {
        const at = reduced() ? TIMELINE.reducedOff.clip : TIMELINE.off.clip
        if (t >= at) {
          clipFired = true
          monitor.powerOff({ reducedMotion: reduced() })
        }
      }
      monitor.update(dt)
    } else if (state === 'scene1' && controls.update()) {
      clampToRoom()
      dirty = true
    }
    if (!transitioning && !dirty) return

    const p = progress()
    if (state === 'poweringOn' && fromPose) applyPose(camera, lerpPose(fromPose, layout.end, p.cam))
    else if (state === 'poweringOff') applyPose(camera, lerpPose(layout.end, layout.home, p.cam))
    else if (state === 'scene2') applyPose(camera, layout.end)
    if (p.canvas > 0) renderer.render(scene, camera)
    updateDom(p)
    dirty = false

    if (transitioning) {
      const end =
        state === 'poweringOn'
          ? reduced() ? TIMELINE.reducedOn.end : TIMELINE.on.end
          : reduced() ? TIMELINE.reducedOff.end : TIMELINE.off.end
      if (t >= end) {
        monitor.update(5) // settle the sequence on its final frame
        if (state === 'poweringOn') {
          setState('scene2')
        } else {
          goHome()
          setState('scene1')
        }
      }
    }
  }

  function startTransition(next: Phase) {
    t = 0
    startedAt = performance.now()
    clipFired = false
    setState(next)
  }

  function powerOn() {
    if (state !== 'scene1') return
    fromPose = poseFromCamera(camera, controls.target)
    startTransition('poweringOn')
    monitor.powerOn({ reducedMotion: reduced() })
  }

  function powerOff() {
    if (state !== 'scene2') return
    startTransition('poweringOff')
  }

  // ---- Scene 1 pointer input: drag = move around, click = easter eggs / power button ----
  let down: { x: number; y: number; time: number } | null = null
  function pick(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2)
    raycaster.setFromCamera(ndc, camera)
    const hit = raycaster.intersectObjects([monitor.scene, room], true)[0]
    if (!hit) return null
    if (hit.object === buttonNode || hit.object === towerButton) return { kind: 'power' as const }
    for (let o: Object3D | null = hit.object; o; o = o.parent) {
      const egg = eggs.get(o)
      if (egg) return { kind: 'egg' as const, object: o, egg, point: hit.point }
    }
    return null
  }
  function onPointerDown(event: PointerEvent) {
    if (state !== 'scene1') return
    down = { x: event.clientX, y: event.clientY, time: performance.now() }
    canvas.style.cursor = 'grabbing'
  }
  function onPointerUp(event: PointerEvent) {
    if (state !== 'scene1') return
    canvas.style.cursor = 'grab'
    const d = down
    down = null
    if (!d || Math.hypot(event.clientX - d.x, event.clientY - d.y) > 6 || performance.now() - d.time > 600) return
    const target = pick(event)
    if (target?.kind === 'power') powerOn()
    else if (target?.kind === 'egg') target.egg.onActivate?.({ object: target.object, point: target.point, stage: api })
  }
  function onPointerMove(event: PointerEvent) {
    if (state !== 'scene1' || down || event.pointerType === 'touch') return
    canvas.style.cursor = pick(event) ? 'pointer' : 'grab'
  }
  const onControlStart = () => {
    userMoved = true
  }
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointermove', onPointerMove)
  controls.addEventListener('start', onControlStart)

  const ro = new ResizeObserver(resize)
  ro.observe(container)
  const onMotionChange = () => {
    dirty = true
  }
  reducedQuery.addEventListener('change', onMotionChange)

  const api: Stage = {
    get state() {
      return state
    },
    powerOn,
    powerOff,
    /** Register a clickable object in the room (active in Scene 1). Returns an unregister function. */
    addEasterEgg(object, { onActivate, label } = {}) {
      if (!object.parent) room.add(object)
      eggs.set(object, { onActivate, label })
      dirty = true
      return () => {
        eggs.delete(object)
        object.removeFromParent()
        dirty = true
      }
    },
    /** Ask for a redraw after changing something in the room yourself. */
    invalidate() {
      dirty = true
    },
    dispose() {
      disposed = true
      ro.disconnect()
      reducedQuery.removeEventListener('change', onMotionChange)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointermove', onPointerMove)
      controls.removeEventListener('start', onControlStart)
      controls.dispose()
      desk.dispose()
      monitor.dispose()
      document.documentElement.style.removeProperty('--screen-h')
      disposeGl()
    },
  }

  resize()
  if (initialScene === 'scene2') {
    // Opened directly on: computer already on, reveal pose, site full-screen, no animation.
    monitor.powerOn({ reducedMotion: true })
    monitor.update(5)
    setState('scene2')
  } else {
    setState('scene1')
  }
  requestAnimationFrame(tick)
  return api
}
