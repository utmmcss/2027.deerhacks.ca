import {
  BufferGeometry,
  Color,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Texture,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/*
 * Loads Computer.glb (exported from Computer.blend by tools/export_computer.py) and plays its
 * power sequence in code, since the model ships no animation:
 *   on  — monitor button press, green power LED, CRT warm-up (a bright line that opens into a glow)
 *   off — button press, CRT collapse (line, then dot), LED off
 */

const ON_SECONDS = 1.2
const OFF_SECONDS = 0.65
const GLOW = new Color('#f4f1ea')
const FLASH = new Color('#ffffff')
const LED_ON = new Color('#43ff72')

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

type Mode = 'off' | 'on' | 'poweringOn' | 'poweringOff'
type PowerOptions = { reducedMotion?: boolean }

export type Computer = Awaited<ReturnType<typeof loadComputer>>

function required(scene: Object3D, name: string): Mesh {
  const o = scene.getObjectByName(name)
  if (!(o instanceof Mesh)) throw new Error(`Computer.glb is missing mesh "${name}"`)
  return o
}

export async function loadComputer(url: string) {
  const { scene } = await new GLTFLoader().loadAsync(url)
  scene.updateMatrixWorld(true)

  const screen = required(scene, 'Screen')
  const button = required(scene, 'Mon_PowerButton')
  const towerButton = scene.getObjectByName('Tower_PowerButton') ?? null
  const led = scene.getObjectByName('Mon_PowerLED')

  // Screen corners in world space, ordered for a viewer in front (+Z): TL, TR, BR, BL.
  const pos = screen.geometry.attributes.position
  const pts: Vector3[] = []
  for (let i = 0; i < pos.count; i++) pts.push(new Vector3().fromBufferAttribute(pos, i).applyMatrix4(screen.matrixWorld))
  const byY = [...pts].sort((a, b) => b.y - a.y)
  const [tl, tr] = byY.slice(0, 2).sort((a, b) => a.x - b.x)
  const [bl, br] = byY.slice(2, 4).sort((a, b) => a.x - b.x)
  const screenCorners = [tl, tr, br, bl]
  const right = tr.clone().sub(tl)
  const up = tl.clone().sub(bl)
  const screenWidth = right.length()
  const screenHeight = up.length()
  const normal = new Vector3().crossVectors(right, up).normalize()
  const center = tl.clone().add(tr).add(br).add(bl).multiplyScalar(0.25)

  // CRT glow: a plane just in front of the glass that the warm-up / collapse scales.
  const glowMat = new MeshBasicMaterial({ color: GLOW.clone(), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })
  const glow = new Mesh(new PlaneGeometry(screenWidth, screenHeight), glowMat)
  glow.name = 'ScreenGlow'
  glow.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(right.clone().normalize(), up.clone().normalize(), normal))
  glow.position.copy(center).addScaledVector(normal, 0.0006)
  glow.visible = false
  glow.raycast = () => {}
  scene.add(glow)

  // Power LED gets its own emissive material.
  let ledMat: MeshStandardMaterial | null = null
  if (led instanceof Mesh) {
    ledMat = new MeshStandardMaterial({ color: '#16301c', roughness: 0.3, emissive: LED_ON, emissiveIntensity: 0 })
    led.material = ledMat
  }

  // The button travels a couple of millimetres into the bezel.
  const rest = button.position.clone()
  const worldCenter = new Vector3()
  button.geometry.computeBoundingBox()
  button.geometry.boundingBox!.getCenter(worldCenter).applyMatrix4(button.matrixWorld)
  const parentInv = new Matrix4().copy(button.parent!.matrixWorld).invert()
  const pressed = worldCenter
    .clone()
    .addScaledVector(normal, -0.0018)
    .applyMatrix4(parentInv)
    .sub(worldCenter.clone().applyMatrix4(parentInv))
    .add(rest)

  // Track geometry/materials for disposal.
  const geometries = new Set<BufferGeometry>([glow.geometry])
  const materials = new Set<Material>([glowMat, ...(ledMat ? [ledMat] : [])])
  scene.traverse((o) => {
    if (!(o instanceof Mesh)) return
    geometries.add(o.geometry)
    for (const m of ([] as Material[]).concat(o.material)) materials.add(m)
  })

  let mode: Mode = 'off'
  let t = 0
  let reduced = false

  const setPress = (k: number) => button.position.lerpVectors(rest, pressed, k)
  const pressCurve = (tt: number) => (tt < 0.12 ? easeOut(tt / 0.12) : 1 - easeInOut(ramp(tt, 0.12, 0.34)))

  function apply() {
    if (mode === 'poweringOn') {
      setPress(pressCurve(t))
      if (ledMat) ledMat.emissiveIntensity = 3 * easeOut(ramp(t, 0.17, 0.4))
      if (reduced) {
        glow.visible = t > 0.2
        glow.scale.set(1, 1, 1)
        glowMat.color.copy(GLOW)
        glowMat.opacity = easeOut(ramp(t, 0.2, 0.9))
        return
      }
      // a bright line appears, opens vertically, then settles to a soft glow
      glow.visible = t >= 0.24
      const open = easeOut(ramp(t, 0.3, 0.62))
      glow.scale.set(easeOut(ramp(t, 0.24, 0.3)) * 0.98 + 0.02, Math.max(0.006, open), 1)
      glowMat.opacity = Math.min(1, ramp(t, 0.24, 0.27))
      glowMat.color.copy(FLASH).lerp(GLOW, ramp(t, 0.55, 1.1))
    } else if (mode === 'poweringOff') {
      setPress(pressCurve(t))
      if (ledMat) ledMat.emissiveIntensity = 3 * (1 - ramp(t, 0.2, 0.42))
      if (reduced) {
        glowMat.opacity = 1 - ramp(t, 0, 0.5)
        glow.visible = glowMat.opacity > 0
        return
      }
      // collapse: squash to a line, shrink to a dot, fade out
      glowMat.color.copy(GLOW).lerp(FLASH, ramp(t, 0, 0.12))
      glow.scale.set(
        Math.max(0.012, 1 - easeInOut(ramp(t, 0.16, 0.32))),
        Math.max(0.006, 1 - easeInOut(ramp(t, 0, 0.17))),
        1,
      )
      glowMat.opacity = 1 - ramp(t, 0.36, OFF_SECONDS)
      glow.visible = glowMat.opacity > 0
    } else if (mode === 'on') {
      setPress(0)
      if (ledMat) ledMat.emissiveIntensity = 3
      glow.visible = true
      glow.scale.set(1, 1, 1)
      glowMat.opacity = 1
      glowMat.color.copy(GLOW)
    } else {
      setPress(0)
      if (ledMat) ledMat.emissiveIntensity = 0
      glow.visible = false
    }
  }

  return {
    scene,
    button,
    towerButton,
    screenCorners,
    screenWidth,
    screenHeight,
    powerOn({ reducedMotion = false }: PowerOptions = {}) {
      if (mode === 'on' || mode === 'poweringOn') return
      reduced = reducedMotion
      mode = 'poweringOn'
      t = 0
      apply()
    },
    powerOff({ reducedMotion = false }: PowerOptions = {}) {
      if (mode === 'off' || mode === 'poweringOff') return
      reduced = reducedMotion
      mode = 'poweringOff'
      t = 0
      apply()
    },
    update(dt: number) {
      if (mode !== 'poweringOn' && mode !== 'poweringOff') return
      t += dt
      if (mode === 'poweringOn' && t >= ON_SECONDS) mode = 'on'
      if (mode === 'poweringOff' && t >= OFF_SECONDS) mode = 'off'
      apply()
    },
    dispose() {
      scene.removeFromParent()
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => {
        for (const value of Object.values(m)) if (value instanceof Texture) value.dispose()
        m.dispose()
      })
    },
  }
}
