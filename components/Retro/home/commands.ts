// Type imports only, so `node --test` can load it directly.
import type { PopupName } from '../content'

type File = { label: string; popup: PopupName }
export type CommandResult = {
  output?: string
  /** A window to open. `join` is Pre-register, or Apply once applications open. */
  open?: PopupName | 'join'
  clear?: boolean
  exit?: boolean
}

const HELP = `register   sign up for DeerHacks
schedule   what happens when
code       code of conduct
past       photos from past years
dir        list files
open FILE  open a file
cls        clear the screen
exit       close this window

Some other things work too.`

const JOKES: Record<string, string> = {
  coffee: "418: I'm a teapot",
  sudo: 'This is Windows. Nice try.',
  rm: 'Please ask an adult.',
  del: 'Please ask an adult.',
  vim: 'You would never get out.',
  whoami: 'someone who should be asleep',
  sleep: "'sleep' is still on the todo list.",
  cd: 'You live here now.',
  python: 'Which one? There are six installed.',
  node: 'Which one? There are six installed.',
}

const GIT: Record<string, string> = {
  status: 'On branch main-2-final\n847 files changed. Good luck.',
  push: 'rejected: somebody pushed first',
  pull: 'CONFLICT in every file',
  commit: '[main-2-final] fix',
  blame: 'It was you.',
}

// Icon labels have a space in them to wrap at, and nobody types the capitals.
const normalize = (name: string) => name.toLowerCase().replace(/[\s"']/g, '')

/** Runs one line typed into the Command Prompt. */
export const runCommand = (line: string, files: File[]): CommandResult => {
  const input = line.trim()
  if (!input) return {}
  const [word] = input.split(/\s+/)
  const rest = input.slice(word.length).trim()

  switch (word.toLowerCase()) {
    case 'help':
    case '?':
      return { output: HELP }
    case 'register':
    case 'signup':
    case 'apply':
      return { output: 'Good choice.', open: 'join' }
    case 'schedule':
      return { open: 'schedule' }
    case 'code':
      return { open: 'code' }
    case 'past':
      return { open: 'past' }
    case 'dir':
    case 'ls':
      return { output: files.map((f) => f.label.replace('_ ', '_')).join('\n') }
    case 'open':
    case 'start':
    case 'type':
    case 'cat': {
      if (!rest) return { output: `Which file? Try: ${word} todo.txt` }
      const file = files.find((f) => normalize(f.label) === normalize(rest))
      return file
        ? { open: file.popup }
        : { output: `Cannot find ${rest}. Type dir to list files.` }
    }
    case 'echo':
      return { output: rest }
    case 'cls':
    case 'clear':
      return { clear: true }
    case 'exit':
      return { exit: true }
    case 'git':
      return {
        output: GIT[rest.split(/\s+/)[0].toLowerCase()] ?? 'Have you tried deleting the repo?',
      }
    case 'npm':
      return { output: '1 error, 848 warnings\nIt got worse.' }
  }
  const joke = Object.entries(JOKES).find(([name]) => name === word.toLowerCase())
  if (joke) return { output: joke[1] }
  // Typing just a file's name opens it, as in the real thing.
  const file = files.find((f) => normalize(f.label) === normalize(input))
  if (file) return { open: file.popup }
  return { output: `'${word}' is not recognized as a command. Type help for a list.` }
}
