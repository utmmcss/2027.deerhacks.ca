import { useRouter } from 'next/router'
import { type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react'

import { useFeatureToggle } from '@/contexts/FeatureToggle'

import { applicationsOpen, desktopLinks, JUNK_FILES } from '../content'
import { usePopups } from '../Popups'

import { runCommand } from './commands'
import { rememberSecrets } from './secrets'

const PROMPT = 'C:\\deerhacks> '
const LEFTOVERS = `${PROMPT}git commit -m "fix"
${PROMPT}git commit -m "actually fix"
${PROMPT}git commit -m "please"
${PROMPT}npm run build

  1 error, 847 warnings
  Error: works on my machine

`
const MAX_ENTRIES = 100

/** The Command Prompt left open on the home desktop. Type `help` in it. */
const CommandPrompt = () => {
  const router = useRouter()
  const { toggles } = useFeatureToggle()
  const { open, close } = usePopups()
  const [screen, setScreen] = useState([LEFTOVERS])
  const [line, setLine] = useState('')
  const [history, setHistory] = useState<string[]>([])
  // Steps back through the history; 0 is the line being typed.
  const [back, setBack] = useState(0)
  const screenRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    const el = screenRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [screen])

  const run = () => {
    const result = runCommand(line, JUNK_FILES)
    const entry = `${PROMPT}${line}\n${result.output ? `${result.output}\n\n` : ''}`
    setScreen((s) => (result.clear ? [] : [...s, entry].slice(-MAX_ENTRIES)))
    if (line.trim()) setHistory((h) => [...h, line].slice(-MAX_ENTRIES))
    setLine('')
    setBack(0)
    if (result.secret) rememberSecrets(result.secret)

    if (result.exit) return close('cmd')
    if (result.open === 'join') {
      const link = desktopLinks(applicationsOpen(toggles))[0]
      if ('popup' in link) open(link.popup)
      else router.push(link.href)
    } else if (result.open) open(result.open)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    const next = Math.min(Math.max(back + (e.key === 'ArrowUp' ? 1 : -1), 0), history.length)
    setBack(next)
    setLine(next ? history[history.length - next] : '')
  }

  return (
    <div
      ref={screenRef}
      className="xp-cmd"
      // Clicking anywhere types here, unless the click was selecting text.
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
      }}
    >
      <div role="log">
        {screen.map((entry, i) => (
          <pre key={i}>{entry}</pre>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run()
        }}
      >
        <span aria-hidden="true">{PROMPT}</span>
        <input
          ref={inputRef}
          data-autofocus
          aria-label="Command"
          placeholder={history.length ? undefined : 'type help'}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="go"
          maxLength={200}
          spellCheck={false}
          value={line}
          onChange={(e) => setLine(e.target.value)}
          onKeyDown={onKeyDown}
        />
      </form>
    </div>
  )
}

export default CommandPrompt
