import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catchAt, CLIPS, hiddenAt, nextAction, SLEEP_AFTER } from './pet.ts'

const awake = { last: 'idle', quiet: 0, prey: false }

test('every frame exists in the sprite', () => {
  for (const [name, { row, frames }] of Object.entries(CLIPS)) {
    assert.ok(row >= 0 && row < 10, name)
    assert.ok(frames.length > 0 && frames.every((f) => f >= 0 && f < 4), name)
  }
})

test('falls asleep when nobody is around and stays asleep', () => {
  assert.equal(nextAction({ ...awake, quiet: SLEEP_AFTER, prey: true }, 0), 'doze')
  assert.equal(nextAction({ ...awake, last: 'doze' }, 0), 'sleep')
  assert.equal(nextAction({ ...awake, last: 'sleep' }, 0.9), 'sleep')
})

test('goes for a resting mouse', () => {
  assert.equal(nextAction({ ...awake, prey: true }, 0.9), 'pounce')
})

test('rests between tricks and only trips after walking', () => {
  assert.equal(nextAction({ ...awake, last: 'snack' }, 0), 'idle')
  assert.equal(nextAction({ ...awake, last: 'walk' }, 0), 'oops')
  assert.equal(nextAction({ ...awake, last: 'walk' }, 0.5), 'idle')
})

const code = { left: 100, right: 500, top: 50, bottom: 400, z: 20 }
const terminal = { left: 50, right: 600, top: 300, bottom: 600, z: 22 }

test('lands on the first window top it passes, back or front', () => {
  const both = [terminal, code]
  assert.equal(catchAt(both, 300, 0, 700), code)
  assert.equal(catchAt(both, 300, 60, 700), terminal)
  assert.equal(catchAt(both, 550, 0, 700), terminal)
  assert.equal(catchAt(both, 300, 60, 200), null)
  assert.equal(catchAt(both, 700, 0, 700), null)
})

test('cannot land on an edge that another window covers', () => {
  const buried = { ...code, top: 350 }
  assert.equal(catchAt([buried, terminal], 300, 310, 700), null)
  assert.equal(hiddenAt([buried, terminal], 300, 350, buried.z), true)
  assert.equal(hiddenAt([buried, terminal], 300, 350, terminal.z), false)
})

test('a hard landing leaves it dizzy', () => {
  assert.equal(nextAction({ ...awake, last: 'splat' }, 0), 'dizzy')
})
