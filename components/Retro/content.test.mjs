import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isPopupName, popupHref, accountLink, applicationsOpen, desktopLinks, POPUP_NAMES, JUNK_FILES, JUNK_NAMES, startMenuLinks, EVENT_DATE_LABEL, formatTapeTime, LINK_ICONS } from './content.ts'

test('coming-soon Start menu has no in-page anchors', () =>
  assert.equal(startMenuLinks(false).some((l) => l.href?.includes('#')), false))
test('full home Start menu links the home sections', () =>
  assert.deepEqual(
    startMenuLinks(true).filter((l) => l.href?.startsWith('/#')).map((l) => l.href),
    ['/#about', '/#faq', '/#sponsors']))
test('the Start menu reaches every popup', () => {
  for (const full of [false, true]) {
    const popups = [...desktopLinks(false), ...startMenuLinks(full)].map((l) => l.popup)
    for (const p of POPUP_NAMES) assert.ok(popups.includes(p), p)
  }
})
test('applications are open only with both toggles on and no pause', () => {
  const on = { dashboard: true, signupHacker: true, applicationsPaused: false }
  assert.equal(applicationsOpen(on), true)
  assert.equal(applicationsOpen({ ...on, applicationsPaused: true }), false)
  assert.equal(applicationsOpen({ ...on, signupHacker: false }), false)
})
test('Pre-register becomes Apply once applications open', () => {
  assert.deepEqual(desktopLinks(false)[0], { label: 'Pre-register', popup: 'preregister' })
  assert.deepEqual(desktopLinks(true)[0], { label: 'Apply', href: '/login' })
})
test('every desktop and Start menu link has an icon', () => {
  for (const on of [false, true])
    for (const l of [...desktopLinks(on), ...startMenuLinks(on)]) assert.ok(LINK_ICONS[l.label], l.label)
})
test('every joke popup has one file on the desktop', () =>
  assert.deepEqual(JUNK_FILES.map((f) => f.popup).sort(), [...JUNK_NAMES].sort()))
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
  assert.equal(isPopupName('todo'), true)
  for (const v of ['nope', undefined, ['code']]) assert.equal(isPopupName(v), false)
})
test('Start menu account entry follows the login state', () => {
  assert.equal(accountLink(false).href, '/login')
  assert.equal(accountLink(true).href, '/dashboard')
})
