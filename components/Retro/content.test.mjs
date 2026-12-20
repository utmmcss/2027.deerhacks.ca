import { test } from 'node:test'
import assert from 'node:assert/strict'
import { retroNavLinks, RETRO_PAGES, EVENT_DATE_LABEL, formatTapeTime } from './content.ts'

test('coming-soon nav has no in-page anchors', () =>
  assert.equal(retroNavLinks(false).some((l) => l.href.includes('#')), false))
test('full home nav links every home section', () =>
  assert.deepEqual(
    retroNavLinks(true).filter((l) => l.href.startsWith('/#')).map((l) => l.href),
    ['/#about', '/#schedule', '/#faq', '/#sponsors']))
test('both navs keep schedule, code and privacy pages', () => {
  for (const full of [false, true]) {
    const hrefs = retroNavLinks(full).map((l) => l.href)
    for (const p of ['/schedule', '/code', '/privacy']) assert.ok(hrefs.includes(p), p)
  }
})
test('public pages and date placeholder', () => {
  assert.deepEqual(RETRO_PAGES, ['/', '/schedule', '/code', '/privacy'])
  assert.equal(EVENT_DATE_LABEL, 'Winter 2027 · dates soon')
})
test('tape timer formats HH:MM:SS', () => {
  assert.equal(formatTapeTime(0), '00:00:00')
  assert.equal(formatTapeTime(1227999), '00:20:27')
  assert.equal(formatTapeTime(3600000 * 5 + 61000), '05:01:01')
  assert.equal(formatTapeTime(3600000 * 123), '123:00:00')
  assert.equal(formatTapeTime(-5000), '00:00:00')
})
