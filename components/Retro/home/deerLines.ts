// What the desktop deer says, and when it feels like saying it. Keep lines under 60 characters.

export type Topic =
  'poke' | 'annoyed' | 'held' | 'splat' | 'pounce' | 'wake' | 'snack' | 'hack' | 'sleep' | 'idle'

export const LINES: Record<Topic, string[]> = {
  poke: [
    'Yes?',
    'Boop received.',
    'That was my nose.',
    'I am a deer, not a button.',
    'Still softer than your code.',
    'Do you have snacks?',
  ],
  annoyed: [
    'Look what you made me do.',
    'I am telling the organizers.',
    'Your click has been logged.',
  ],
  held: [
    'Put me down. Gently.',
    'I can see your taskbar from here.',
    'This is not in my contract.',
  ],
  splat: ['Ow.', 'Works on my machine.', 'Nobody saw that.'],
  pounce: ['This cursor is mine now.', 'Finders keepers.', 'You were not using it.'],
  wake: ['I was not asleep.', 'Five more minutes.', 'Is it demo time?'],
  snack: ['Breakfast. It is 3 a.m.', 'Grass: free, open source.', 'I would share, but no.'],
  hack: ['Fixed it. Do not ask how.', 'git push --force', 'One more bug. Then sleep.'],
  sleep: ['zzz'],
  idle: [
    'Have you had any water today?',
    'Save your work.',
    'Your windows make good shelves.',
    'It is always the semicolon.',
    'I live here. What is your excuse?',
    'You can pick me up. Politely.',
  ],
}

/** How often it has something to say about each. */
const CHANCE: Record<Topic, number> = {
  poke: 1,
  annoyed: 1,
  held: 0.7,
  splat: 0.7,
  pounce: 0.7,
  wake: 0.7,
  snack: 0.7,
  hack: 0.7,
  sleep: 1,
  idle: 0.4,
}

/** Remarks nobody prompted, which it keeps rare. */
const OWN: Topic[] = ['snack', 'hack', 'sleep', 'idle']
/** Milliseconds of quiet before a remark of its own. */
export const OWN_REST = 60_000

type Spoken = {
  last: string
  /** Milliseconds since it said that. */
  since: number
}

/** A line about the topic, or null to stay quiet. `random` gives 0 to 1. */
export const say = (topic: Topic, { last, since }: Spoken, random: () => number): string | null => {
  if (OWN.includes(topic) && since < OWN_REST) return null
  if (random() >= CHANCE[topic]) return null
  const lines = LINES[topic]
  const fresh = lines.length > 1 ? lines.filter((line) => line !== last) : lines
  return fresh[Math.floor(random() * fresh.length)]
}
