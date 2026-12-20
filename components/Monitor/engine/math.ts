// Pure maths for the stage. Import-free so `node --test` can load it directly.

export type Pose = { az: number; el: number; dist: number; target: { x: number; y: number; z: number } }

/** CSS matrix3d mapping a w×h box onto quad [TL, TR, BR, BL] (projective, Heckbert). */
export function homography(w: number, h: number, quad: [number, number][]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = quad
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3
  let g = 0, hh = 0
  const det = dx1 * dy2 - dx2 * dy1
  if (Math.abs(det) > 1e-9 && (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9)) {
    g = (dx3 * dy2 - dx2 * dy3) / det
    hh = (dx1 * dy3 - dx3 * dy1) / det
  }
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1]
  return `matrix3d(${m.map((n) => +n.toFixed(9)).join(',')})`
}

export function lerpPose(a: Pose, b: Pose, k: number): Pose {
  let dAz = b.az - a.az
  dAz = Math.atan2(Math.sin(dAz), Math.cos(dAz)) // shortest way round
  const lerp = (p: number, q: number) => p + (q - p) * k
  return {
    az: a.az + dAz * k,
    el: lerp(a.el, b.el),
    dist: lerp(a.dist, b.dist),
    target: { x: lerp(a.target.x, b.target.x), y: lerp(a.target.y, b.target.y), z: lerp(a.target.z, b.target.z) },
  }
}
