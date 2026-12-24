import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isPopupName, popupHref, accountLink, retroNavLinks, EVENT_DATE_LABEL, formatTapeTime } from './content.ts'

test('coming-soon nav has no in-page anchors', () =>
  assert.equal(retroNavLinks(false).some((l) => l.href?.includes('#')), false))
test('full home nav links every home section', () =>
  assert.deepEqual(
    retroNavLinks(true).filter((l) => l.href?.startsWith('/#')).map((l) => l.href),
    ['/#about', '/#schedule', '/#faq', '/#sponsors']))
test('both navs open the schedule, code and privacy popups', () => {
  for (const full of [false, true]) {
    const popups = retroNavLinks(full).map((l) => l.popup)
    for (const p of ['schedule', 'code', 'privacy']) assert.ok(popups.includes(p), p)
  }
})
test('date placeholder', () => assert.equal(EVENT_DATE_LABEL, 'Winter 2027 · dates soon'))
test('tape timer formats HH:MM:SS', () => {
  assert.equal(formatTapeTime(0), '00:00:00')
  assert.equal(formatTapeTime(1227999), '00:20:27')
  assert.equal(formatTapeTime(3600000 * 5 + 61000), '05:01:01')
  assert.equal(formatTapeTime(3600000 * 123), '123:00:00')
  assert.equal(formatTapeTime(-5000), '00:00:00')
})
test('popup links and names', () => {
  assert.equal(popupHref('code'), '/?open=code')
  assert.equal(isPopupName('privacy'), true)
  for (const v of ['nope', undefined, ['code']]) assert.equal(isPopupName(v), false)
})
test('Start menu account entry follows the login state', () => {
  assert.equal(accountLink(false).href, '/login')
  assert.equal(accountLink(true).href, '/dashboard')
})
