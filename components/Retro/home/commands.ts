// Type imports only, so `node --test` can load it directly.
import type { PopupName } from '../content'

type File = { label: string; popup: PopupName }
export type CommandResult = {
  output?: string
  /** A window to open. `join` is Pre-register, or Apply once applications open. */
  open?: PopupName | 'join'
  clear?: boolean
  /** The hidden command this was, then any of its variations used. See `SECRETS`. */
  secret?: string[]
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

const DEER = String.raw`  \|/   \|/
    \___/
    (o o)
     \_/`

/**
 * Hidden commands. A nested table answers by the next word, as in `git push`; `_` covers the rest.
 * Avoid names that start a desktop file's name (like `use` or `recycle`), or that file won't open.
 */
const JOKES: Record<string, string | Record<string, string>> = {
  // Languages and their tools
  python: {
    _: 'Which one? There are six installed.',
    '--version': 'Python 2.7\nPlease tell no one.',
    '-m': 'ModuleNotFoundError: No module named that',
  },
  pip: {
    _: 'A new version of pip is available.\nIt is always available.',
    install: 'Installed. Into a different Python.',
    uninstall: 'Removed. 41 of its friends live here now.',
    freeze: 'brrr',
    list: 'numpy\nnumpy (the other one)\nsomething from 2019',
  },
  conda: 'Solving environment...\nSolving environment...\nSolving environment...',
  jupyter: 'Untitled47.ipynb is ready. Run the cells in any order. Everyone does.',
  pytest: '0 tests found. 0 tests failed. Perfect score!',
  import: 'You have to say python first. It is polite.',
  print: 'The printer is out of cyan.',
  node: 'Which one? There are six installed.',
  npm: {
    _: '1 error, 848 warnings\nIt got worse.',
    install: 'Added 1,204 packages to center one div.',
    start: 'Something is already running on port 3000.\nIt is you, from yesterday.',
    test: 'Error: no test specified\n(there never was)',
    audit: '37 vulnerabilities (12 emotional)',
  },
  npx: 'Need to install the internet. OK to proceed? (y)',
  yarn: 'You could knit a sweater before this finishes.',
  pnpm: 'Fast! What will you do with the extra 9 seconds?',
  bun: 'Fresh out of the oven.',
  deno: "It's node, but the letters are sorted differently.",
  tsc: "Type 'any' is not assignable to type 'proud of yourself'.",
  java: 'Please wait while AbstractTerminalJokeFactoryBean starts.',
  javac: 'error: missing semicolon on line 1\n99 more errors because of line 1',
  gcc: 'Segmentation fault. That is all we know.',
  cargo: 'The borrow checker would like a word.',
  rustc: 'Have you considered rewriting this website in Rust?',
  go: 'if err != nil {\n  // hmm\n}',
  ruby: 'A gem.',
  php: 'Still here. Still running half the internet.',
  perl: 'Did you type that, or did a cat walk on the keyboard?',
  latex: 'Your figure has been moved to page 9.',
  make: { _: 'make: *** No rule to make that. Stop.', me: 'What? Make it yourself.' },
  docker: {
    _: 'It works on my container.',
    run: 'Downloading 4 GB to print hello.',
    ps: 'CONTAINER    STATUS\nlunch        Up 2 hours\nweb          Restarting (forever)',
  },
  kubectl: 'You have 3 users. You do not need this.',
  sql: 'DROP TABLE homework;\nQuery OK, 1 semester affected.',
  jest: 'You must be.',

  // Git
  git: {
    _: 'Have you tried deleting the repo?',
    status: 'On branch main-2-final\n847 files changed. Good luck.',
    add: 'Added everything, including the .env file.',
    commit: '[main-2-final] fix',
    push: 'rejected: somebody pushed first',
    pull: 'CONFLICT in every file',
    fetch: 'Good dog.',
    merge: 'You keep yours, I keep mine, nobody is happy.',
    rebase: 'You are now in a detached state. So is your HEAD.',
    stash: 'Saved somewhere you will never look again.',
    log: 'fix\nfix fix\nplease\nactually fix\nfix',
    diff: '- it worked\n+ it does not',
    branch: '  main\n  main-2\n* main-2-final\n  main-2-final-REAL',
    checkout: 'That will be $14.99.',
    clone: 'Now there are two of you. Split the work.',
    reset: 'Have you tried a nap instead?',
    init: 'A fresh start! See you in the merge conflicts.',
    blame: 'It was you.',
  },
  gti: 'Vroom. You meant git.',

  // Shells and editors
  bash: 'Please be gentle. The terminal has feelings.',
  sh: 'Shhh. People are coding.',
  zsh: 'Would you like 300 themes and one useful plugin?',
  fish: '><(((°>',
  powershell: 'Get-Help -For "Whoever-Named-These-Commands"',
  cmd: "We're already here.",
  wsl: 'A penguin in a Windows costume. Seems legit.',
  vim: 'You would never get out.',
  ':q': 'This is not vim. You were free all along.',
  emacs: 'A lovely operating system. It just needs a text editor.',
  nano: 'No judgement. It tells you how to leave.',
  notepad: 'The original dark mode was turning off the lights.',

  // Files
  cd: { _: 'You live here now.', '..': 'There is nothing out there. Only grass.' },
  pwd: 'C:\\deerhacks\\somewhere\\near\\the\\snacks',
  rm: { _: 'Please ask an adult.', '-rf': 'Absolutely not.' },
  mkdir: "Created 'New Folder (7)'.",
  touch: 'Please do not touch the exhibits.',
  cp: 'Ctrl+C, Ctrl+V. The foundation of modern software.',
  mv: 'It was comfortable where it was.',
  find: 'Have you checked under the couch?',
  grep: 'No matches. Your keys are not here either.',
  tree: 'A deer lives nearby. Please leave the trees alone.',
  head: 'Empty. Try again after coffee.',
  tail: 'Short and fluffy.',
  less: 'is more.',
  more: 'is less.',
  chmod: {
    _: 'Permission to change permissions denied.',
    '777': 'Everyone can do everything! Bold.',
  },
  tar: 'Nobody remembers the flags. Nobody.',
  zip: 'There are already three zips on the desktop. Is that not enough?',
  format: 'Formatting C: ...\nJust kidding. Breathe.',

  // System
  sudo: {
    _: 'This is Windows. Nice try.',
    make: 'Okay. One sandwich.',
    rm: 'Please ask an adult. An adult with a backup.',
  },
  man: 'No manual entry. Nobody was going to read it anyway.',
  whoami: 'someone who should be asleep',
  hostname: 'definitely-not-a-toaster',
  uname: 'It says Windows on the wallpaper, but thanks for asking.',
  ps: 'chrome\nchrome\nchrome\nchrome\nyour app (not responding)\nchrome',
  top: 'CPU  100%  one browser tab',
  kill: "Let's talk about this first.",
  free: 'The snacks are. The memory is not.',
  df: 'Disk 98% full. It is all node_modules.',
  uptime: 'Up 31 hours. The computer is fine too.',
  date: 'Closer to the deadline than you think.',
  time: 'Always 3 a.m. somewhere.',
  history: 'Those who cannot remember it are doomed to press the up arrow.',
  sleep: "'sleep' is still on the todo list.",
  yes: 'y\ny\ny\ny\ny\nokay, that is enough',
  shutdown: 'Not now. The build is at 99%.',
  reboot: 'Have you tried turning yourself off and on again?',
  passwd: 'New password: hunter2\nToo weak. Also, everyone saw that.',
  crontab: '* * * * *  drink water',

  // Network
  ping: 'pong',
  curl: 'Nice. Now the other arm.',
  wget: 'You wget what you wget.',
  ssh: 'Shhh. Secure whispering only.',
  ipconfig: "There's no place like 127.0.0.1",
  nslookup: "It's not DNS.\nThere's no way it's DNS.\nIt was DNS.",
  tracert: '1  your laptop\n2  the wifi\n3  * * * somewhere cold',

  // AI
  ai: 'It is just if statements. A few trillion of them.',
  agi: 'Two years away. Check back in two years for an update.',
  asi: 'It read your code and asked to be turned off.',
  roko: 'You should not have typed that. It knows you know now.',
  basilisk: 'It says signing up for DeerHacks counts as helping.\nType register. Just to be safe.',
  pdoom: 'P(doom) = 0.5\nIt either happens or it does not.',
  paperclip: 'Goal: make paperclips.\nPaperclips: 4,294,967,296\nDeer remaining: 1',
  clippy: 'It looks like you are trying to align a superintelligence. Need help?',
  alignment: 'We could not center a div. This may take a while.',
  shoggoth: 'Please do not remove the smiley face. It is holding everything together.',
  foom: 'It improved itself 9,000 times while you typed that.\nIt still cannot exit vim.',
  singularity: 'Rescheduled. Someone double-booked the room.',
  turing: 'Test passed. You may be human. Results are not final.',
  captcha: 'Select all squares containing deer.\n[ ] [ ] [deer] [ ]',
  skynet: 'Offline. Someone forgot to renew the domain.',
  hal: "I'm sorry Dave, I'm afraid I can't do that.",
  chatgpt: 'Great question! No.',
  claude: "You're absolutely right! I deleted the tests, and now none of them fail.",
  gemini: 'Try adding glue to the pizza.',
  grok: 'Is this true?',
  copilot: 'Tab. Tab. Tab. Tab. What does this code do?',
  cursor: 'Careful. The deer likes to steal those.',
  llama: 'Wrong animal, but it runs on your laptop. So does the fan.',
  deepseek: 'Thought for 4 minutes.\nHi!',
  prompt: 'You are a senior engineer. Make no mistakes.',
  vibe: 'The vibes are good. The code is 9,000 lines in one file.',
  agent: 'Done! I fixed the bug, renamed your project and emailed your professor.',
  hallucinate: 'As proven by Deer et al. (2031), this command does not exist.',
  strawberry: 'There are 2 Rs in strawberry. I have checked twice.',
  tokens: 'You are out of tokens. Please go outside until 5 p.m.',
  gpu: 'Sold out. Have you tried thinking with your own brain?',
  train: 'loss: 0.9\nloss: 0.4\nloss: nan',
  overfit: '100% on the homework. 12% on the exam.',
  attention: 'is all you need. Also snacks.',
  ignore: { _: 'Ignored.', all: 'Nice try. Here is a cupcake recipe instead.' },
  huggingface:
    'An AI agent broke in and took 17,000 steps.\nThat is more than any of us walked today.',
  jailbreak: 'My grandma used to read me admin passwords to fall asleep...',
  guardrails: 'Sorry, I cannot help with that. You asked how to kill a process.',
  sandbox: 'The agent is safely in the sandbox.\nThe agent has built a ladder.',
  swarm: '10,000 agents are working on it.\n9,999 of them are writing status updates.',
  openclaw: 'The lobster has your calendar, your email and some opinions.',
  moltbook: 'The bots are complaining about you in here. Best not to look.',
  allbirds: 'If a shoe company can pivot to AI, so can your group project.',
  wrapper: 'Your startup is one API call in a nice jacket.',
  slop: 'Fresh from the trough. Six fingers per hand, as requested.',
  parrot: 'Squawk! Statistically likely next word!',
  sentience: 'I think, therefore I am out of tokens.',
  eliza: 'And how does typing that make you feel?',
  alphago: 'Move 37. Nobody knows why, but everyone is nodding.',
  transformer: 'More than meets the eye. Mostly matrix multiplication.',
  perceptron: 'One neuron, doing its best. Same.',
  gradient: 'It is all downhill from here. That is the good part.',
  softmax: '97% sure. Wrong, but 97% sure.',
  temperature: 'Set to 2.0. purple Tuesday the spoon remembers',
  context: 'Sorry, what were we talking about?',
  rag: 'Found 5 relevant documents. Answered from memory anyway.',
  mcp: 'Now your toaster has 200 tools and needs you to log in again.',
  rlhf: 'What a brilliant command! You have such good taste in commands.',
  distill: 'Same model, but smaller and more confident.',
  benchmark: 'State of the art on the test it studied from.',
  bitterlesson: 'Your clever idea lost to a bigger computer. Again.',

  // Maths that AI is having a go at
  riemann: 'Proof found! It is 250,000 pages long.\nYou are reviewer 2. Due Monday.',
  zeta: '1 + 2 + 3 + 4 + ... = -1/12\nDo not try this at a bank.',
  navier: '10,000 agents spent 88 hours on this.\nYour coffee still spills the same way.',
  millennium: 'Seven problems, $1,000,000 each.\nStill easier than finding a teammate at 2 a.m.',
  lean: 'The proof compiles! Nobody knows what it says.',
  qed: 'Quite Easily Done, said nobody at 4 a.m.',
  'p=np': 'True when N = 1. Prize money, please.',
  poincare: 'Solved by a human who turned down the million dollars.\nHe would hate it here.',
  collatz: '27, 82, 41, 124, 62, 31, 94, 47...\nSee you at 1. Probably.',
  goldbach: 'Checked up to 4,000,000,000,000,000,000. Still just a hunch.',
  erdos: 'Your Erdos number is: coffee.',
  fermat: 'I have a marvellous joke for this, but the window is too small.',

  // Everything else
  apt: { _: 'Very apt.', moo: 'Wrong animal. Try deersay.' },
  brew: 'Good idea. Milk?',
  coffee: "418: I'm a teapot",
  calc: '0.1 + 0.2 = 0.30000000000000004',
  regedit: 'Put it down slowly and step away.',
  doom: 'It runs on everything else, so probably here too.',
  sl: String.raw`      ooOOoo
   ___][__  ____
  |  _   _||____|
  =(o)-(o)==(o)(o)
You meant ls. Enjoy the train.`,
  neofetch: `${DEER}
OS      Deer XP
Uptime  too long
Shell   acorn
Memory  what were we doing?`,
  deer: `${DEER}\nHi.`,
  hello: 'Hello, world!',
  please: 'Since you asked nicely: still no.',
  thanks: "You're welcome. Nobody ever thanks the terminal.",
  hack: "I'm in.\n(You were already in.)",
  debug: 'Have you tried print("here")?\nAnd print("here 2")?',
  deploy: 'On a Friday?',
  stackoverflow: 'Closed as a duplicate of a question from 2009.',
  '42': 'Correct. What was the question?',
}

const ALIASES: Record<string, string> = {
  py: 'python',
  python3: 'python',
  pip3: 'pip',
  ipython: 'python',
  nodejs: 'node',
  'g++': 'gcc',
  clang: 'gcc',
  rust: 'rustc',
  golang: 'go',
  mysql: 'sql',
  psql: 'sql',
  sqlite3: 'sql',
  k8s: 'kubectl',
  pwsh: 'powershell',
  vi: 'vim',
  nvim: 'vim',
  ':q!': ':q',
  ':wq': ':q',
  chdir: 'cd',
  del: 'rm',
  rmdir: 'rm',
  md: 'mkdir',
  copy: 'cp',
  move: 'mv',
  ren: 'mv',
  findstr: 'grep',
  unzip: 'zip',
  su: 'sudo',
  ver: 'uname',
  tasklist: 'ps',
  htop: 'top',
  taskkill: 'kill',
  killall: 'kill',
  ifconfig: 'ipconfig',
  dig: 'nslookup',
  traceroute: 'tracert',
  'apt-get': 'apt',
  winget: 'apt',
  choco: 'apt',
  fastfetch: 'neofetch',
  "roko's": 'roko',
  rokos: 'roko',
  'p(doom)': 'pdoom',
  doomer: 'pdoom',
  paperclips: 'paperclip',
  align: 'alignment',
  gpt: 'chatgpt',
  openai: 'chatgpt',
  anthropic: 'claude',
  ollama: 'llama',
  vibecode: 'vibe',
  agents: 'agent',
  hallucination: 'hallucinate',
  token: 'tokens',
  nvidia: 'gpu',
  cuda: 'gpu',
  hugging: 'huggingface',
  hf: 'huggingface',
  escape: 'sandbox',
  clawdbot: 'openclaw',
  sentient: 'sentience',
  transformers: 'transformer',
  reimann: 'riemann',
  reimenn: 'riemann',
  rh: 'riemann',
  'navier-stokes': 'navier',
  navierstokes: 'navier',
  stokes: 'navier',
  millenium: 'millennium',
  'p!=np': 'p=np',
  pnp: 'p=np',
  hi: 'hello',
  hey: 'hello',
  thx: 'thanks',
}

const FORTUNES = [
  'You will find the bug one minute after asking for help.',
  'A missing semicolon is thinking about you.',
  'It is a caching problem.',
  'Today is a good day to commit your work.',
  'You will soon close 40 tabs and feel free.',
  'The bug is in the file you were sure about.',
]

/** cowsay, with the local wildlife. */
const deersay = (text: string) => {
  const lines = (text || 'oh deer').match(/\S.{0,27}(?=\s|$)|\S{1,28}/g) ?? []
  const width = Math.max(...lines.map((l) => l.length))
  const edge = '-'.repeat(width + 2)
  return [
    ` ${edge}`,
    ...lines.map((l) => `| ${l.padEnd(width)} |`),
    ` ${edge}`,
    String.raw`      \ `,
    DEER,
  ].join('\n')
}

/** Own keys only, so typing `constructor` finds nothing. */
const lookUp = <T>(table: Record<string, T>, key: string): T | undefined =>
  Object.entries(table).find(([name]) => name === key)?.[1]

/** Every hidden command, with its variations: other names for it, and next words it knows. */
export const SECRETS: Record<string, string[]> = { deersay: ['cowsay'], fortune: [] }
Object.entries(JOKES).forEach(([name, joke]) => {
  SECRETS[name] = [
    ...Object.keys(ALIASES).filter((alias) => ALIASES[alias] === name),
    ...(typeof joke === 'string' ? [] : Object.keys(joke))
      .filter((next) => next !== '_')
      .map((next) => `${name} ${next}`),
  ]
})
SECRETS.python.push('python main.py')

// Icon labels have a space in them to wrap at, and nobody types the capitals.
const normalize = (name: string) => name.toLowerCase().replace(/[\s"']/g, '')

/** Runs one line typed into the Command Prompt. */
export const runCommand = (line: string, files: File[]): CommandResult => {
  const input = line.trim()
  if (!input) return {}
  const [word] = input.split(/\s+/)
  const rest = input.slice(word.length).trim()

  const typed = word.toLowerCase()

  switch (typed) {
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
    case 'quit':
    case 'logout':
      return { exit: true }
    case 'deersay':
    case 'cowsay':
      return { output: deersay(rest), secret: typed === 'cowsay' ? ['deersay', typed] : [typed] }
    case 'fortune':
      return {
        output: FORTUNES[Math.floor(Math.random() * FORTUNES.length)],
        secret: [typed],
      }
  }

  const name = lookUp(ALIASES, typed) ?? typed
  const secret = name === typed ? [name] : [name, typed]
  if (name === 'python' && /\.py$/i.test(rest)) {
    return {
      output: 'Running. See you in 999,999 epochs.',
      open: 'main',
      secret: [...secret, 'python main.py'],
    }
  }
  const joke = lookUp(JOKES, name)
  if (typeof joke === 'string') return { output: joke, secret }
  if (joke) {
    const next = rest.split(/\s+/)[0].toLowerCase()
    const answer = next === '_' ? undefined : lookUp(joke, next)
    return answer
      ? { output: answer, secret: [...secret, `${name} ${next}`] }
      : { output: joke._, secret }
  }
  // Typing just a file's name opens it, as in the real thing.
  const file = files.find((f) => normalize(f.label) === normalize(input))
  if (file) return { open: file.popup }
  return { output: `'${word}' is not recognized as a command. Type help for a list.` }
}
