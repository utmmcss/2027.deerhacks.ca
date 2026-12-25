import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JUNK_FILES } from '../content.ts'
import { runCommand } from './commands.ts'

const run = (line) => runCommand(line, JUNK_FILES)

test('commands open the site windows', () => {
  assert.equal(run('register').open, 'join')
  assert.equal(run('  SCHEDULE ').open, 'schedule')
})
test('every listed file can be opened by the name dir prints', () => {
  const names = run('dir').output.split('\n')
  assert.deepEqual(names.map((n) => run(`open ${n}`).open), JUNK_FILES.map((f) => f.popup))
})
test('a bare file name opens it', () => assert.equal(run('todo.txt').open, 'todo'))
test('blank, unknown and odd input', () => {
  assert.deepEqual(run('   '), {})
  assert.match(run('frobnicate now').output, /'frobnicate' is not recognized/)
  assert.match(run('constructor').output, /not recognized/)
  assert.match(run('open nope.txt').output, /Cannot find nope\.txt/)
  assert.match(run('git').output, /repo/)
})
test('cls and exit', () => {
  assert.equal(run('cls').clear, true)
  assert.equal(run('exit').exit, true)
})
