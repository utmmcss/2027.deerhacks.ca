import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JUNK_FILES } from '../content.ts'
import { runCommand, SECRETS } from './commands.ts'

const run = (line) => runCommand(line, JUNK_FILES)

test('commands open the site windows', () => {
  assert.equal(run('register').open, 'join')
  assert.equal(run('  SCHEDULE ').open, 'schedule')
})
test('every listed file can be opened by the name dir prints', () => {
  const names = run('dir').output.split('\n')
  assert.deepEqual(
    names.map((n) => run(`open ${n}`).open),
    JUNK_FILES.map((f) => f.popup),
  )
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
test('secret commands answer by name, alias and next word', () => {
  assert.equal(run('py').output, run('PYTHON').output)
  assert.match(run('pip install numpy').output, /different Python/)
  assert.match(run('pip wat').output, /new version of pip/)
  assert.match(run('git constructor').output, /repo/)
  assert.equal(run('python main.py').open, 'main')
  assert.ok(run('fortune').output)
})
test('deersay wraps long text and has something to say by default', () => {
  assert.match(run('deersay').output, /oh deer/)
  assert.match(
    run('deersay please sleep before the hackathon starts').output,
    /\| hackathon starts/,
  )
  const lines = run(`deersay ${'a'.repeat(100)}`).output.split('\n')
  assert.ok(lines.every((l) => l.length <= 32))
})
test('every secret and variation reports itself, so all of them can be found', () => {
  for (const [name, variations] of Object.entries(SECRETS)) {
    assert.deepEqual(run(name).secret, [name])
    for (const v of variations) {
      assert.equal(run(v).secret[0], name)
      assert.ok(run(v).secret.includes(v), v)
    }
  }
  assert.deepEqual(run('PIP3 install x').secret, ['pip', 'pip3', 'pip install'])
  assert.equal(run('help').secret, undefined)
  assert.equal(run('frobnicate').secret, undefined)
})
test('no joke hides a desktop file', () => {
  for (const f of JUNK_FILES) assert.equal(run(f.label).open, f.popup)
})
