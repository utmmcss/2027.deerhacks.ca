import { test } from 'node:test'
import assert from 'node:assert/strict'
import { homography, lerpPose } from './math.ts'

test('homography of the identity quad is a pure scale/translate', () => {
  const m = homography(100, 50, [[10, 20], [110, 20], [110, 70], [10, 70]])
  const v = m.slice(9, -1).split(',').map(Number)
  assert.deepEqual([v[0], v[1], v[3], v[5], v[7], v[12], v[13]], [1, 0, 0, 1, 0, 10, 20])
})

test('lerpPose turns the short way round', () => {
  const t = { x: 0, y: 0, z: 0 }
  const p = lerpPose({ az: 3.0, el: 0, dist: 1, target: t }, { az: -3.0, el: 0, dist: 1, target: t }, 0.5)
  assert.ok(Math.abs(Math.abs(p.az) - Math.PI) < 1e-9)
})
