import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loginMessageKind, safeRedirect } from './login.ts'

test('login returns to a page on this site', () =>
  assert.equal(safeRedirect('/claim?x=1'), '/claim?x=1'))
test('login never redirects off-site', () => {
  for (const r of [null, undefined, '', 'https://evil.com', '//evil.com', '/\\evil.com', '/\t/evil.com', 'dashboard'])
    assert.equal(safeRedirect(r), '/dashboard', String(r))
})
test('login message follows ?context=', () => {
  assert.equal(loginMessageKind(null), null)
  assert.equal(loginMessageKind(''), 'error')
  assert.equal(loginMessageKind('nope'), 'error')
  for (const k of ['auth', 'unverified', 'busy']) assert.equal(loginMessageKind(k), k)
})
