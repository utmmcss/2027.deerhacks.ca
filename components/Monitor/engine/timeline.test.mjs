import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TIMELINE, bootTimeline } from './timeline.ts'

test('power-on timeline is unchanged', () => {
  assert.deepEqual(TIMELINE.on, { cam: [0.35, 2.0], fade: [0.7, 1.6], morph: [2.0, 2.9], end: 3.0 })
  assert.deepEqual(TIMELINE.reducedOn, { cut: 0.55, fade: [0.55, 1.05], end: 1.25 })
})
test('boot bar runs about one second from when the glass lights', () => {
  const { bar } = bootTimeline(false)
  assert.deepEqual(bar, [0.7, 1.7])
})
test('boot screen is gone before the screen expands', () => {
  const { out } = bootTimeline(false)
  assert.ok(out[0] < out[1] && out[1] <= TIMELINE.on.morph[0], JSON.stringify(out))
})
test('reduced motion: no bar, fades out by the end of power-on', () => {
  const b = bootTimeline(true)
  assert.equal(b.bar, null)
  assert.deepEqual(b.out, [1.05, 1.25])
})
