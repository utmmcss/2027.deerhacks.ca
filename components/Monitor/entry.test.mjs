import { test } from 'node:test'
import assert from 'node:assert/strict'
import { entryMode, resolveEntry, firstPaintScript, BARE_ROUTES } from './entry.ts'

const base = { mode: 'always', pathname: '/dashboard', bareWindow: false, remembered: false }
test('always starts every page in the room', () => assert.equal(resolveEntry(base), 'scene1'))
test('bare window wins over everything', () => assert.equal(resolveEntry({ ...base, bareWindow: true }), 'bare'))
test('bare route is bare', () => assert.equal(resolveEntry({ ...base, pathname: '/login/callback/' }), 'bare'))
test('frontPageOnly: deep link opens on', () => assert.equal(resolveEntry({ ...base, mode: 'frontPageOnly' }), 'scene2'))
test('frontPageOnly: front page starts off', () => assert.equal(resolveEntry({ ...base, mode: 'frontPageOnly', pathname: '/' }), 'scene1'))
test('remember: front page on once remembered', () =>
  assert.equal(resolveEntry({ ...base, mode: 'remember', pathname: '/', remembered: true }), 'scene2'))
test('unknown setting falls back to always', () => assert.equal(entryMode('nonsense'), 'always'))

const runScript = (pathname, storage) => {
  const html = { dataset: {}, timers: [] }
  const setTimeout = (fn, ms) => html.timers.push({ fn, ms })
  new Function('document', 'sessionStorage', 'location', 'setTimeout', firstPaintScript(BARE_ROUTES))(
    { documentElement: html }, storage, { pathname }, setTimeout)
  return html
}
const memoryStorage = () => {
  const data = {}
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v) } }
}

test('first-paint script survives blocked storage', () => {
  const throwing = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  assert.equal(runScript('/', throwing).dataset.monitor, 'pending')
})

test('first-paint on a bare route marks the window bare and leaves the page visible', () => {
  const storage = memoryStorage()
  assert.equal(runScript('/login/callback', storage).dataset.monitor, undefined)
  assert.equal(storage.data['deerhacks-bare'], '1')
  assert.equal(runScript('/dashboard', storage).dataset.monitor, undefined) // same window, later page
})

test('first-paint script gives up on a pending page after 12 s (React never ran)', () => {
  const html = runScript('/dashboard', memoryStorage())
  assert.equal(html.timers.length, 1)
  assert.equal(html.timers[0].ms, 12000)
  html.timers[0].fn()
  assert.equal(html.dataset.monitor, undefined)
})

test('first-paint safety timer leaves an active monitor alone', () => {
  const html = runScript('/dashboard', memoryStorage())
  html.dataset.monitor = 'active'
  html.timers[0].fn()
  assert.equal(html.dataset.monitor, 'active')
})

test('first-paint on a bare route schedules no timer', () => {
  assert.equal(runScript('/login/callback', memoryStorage()).timers.length, 0)
})
