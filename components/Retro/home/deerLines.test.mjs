import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LINES, OWN_REST, say } from './deerLines.ts'

const quiet = { last: '', since: OWN_REST }

test('always answers a click, however recently it spoke', () => {
  for (const random of [0, 0.5, 0.999]) {
    assert.ok(LINES.poke.includes(say('poke', { last: '', since: 0 }, () => random)))
    assert.ok(LINES.annoyed.includes(say('annoyed', { last: '', since: 0 }, () => random)))
  }
})

test('waits between remarks of its own, but not when something happens to it', () => {
  for (const topic of ['idle', 'snack', 'hack', 'sleep']) {
    assert.equal(
      say(topic, { last: '', since: OWN_REST - 1 }, () => 0),
      null,
      topic,
    )
    assert.ok(
      say(topic, quiet, () => 0),
      topic,
    )
  }
  assert.ok(say('held', { last: '', since: 0 }, () => 0))
})

test('does not comment on everything', () => {
  assert.equal(
    say('held', quiet, () => 0.99),
    null,
  )
  assert.equal(
    say('idle', quiet, () => 0.99),
    null,
  )
})

test('never says the same line twice in a row, unless it only has one', () => {
  for (const last of LINES.poke) {
    for (const random of [0, 0.3, 0.6, 0.999]) {
      assert.notEqual(
        say('poke', { last, since: 0 }, () => random),
        last,
      )
    }
  }
  assert.equal(
    say('sleep', { ...quiet, last: 'zzz' }, () => 0),
    'zzz',
  )
})

test('lines are unique and fit the balloon', () => {
  const all = Object.values(LINES).flat()
  assert.equal(new Set(all).size, all.length)
  for (const line of all) assert.ok(line.length > 0 && line.length <= 60, line)
})
