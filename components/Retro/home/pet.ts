// What the desktop deer does and when. Frames live in public/home/desktop/deer-sprite.png:
// 4 columns by 10 rows of 40px cells, one row per animation, facing right.

export type Action =
  | 'idle'
  | 'walk'
  | 'hop'
  | 'doze'
  | 'sleep'
  | 'pounce'
  | 'hack'
  | 'snack'
  | 'oops'
  | 'held'
  | 'fall'
  | 'land'
  | 'splat'
  | 'dizzy'

/** Milliseconds per tick; every frame lasts a whole number of ticks. */
export const TICK = 130
export const SLEEP_AFTER = 45_000
export const POUNCE_AFTER = 1_500

type Clip = { row: number; frames: number[] }

const hold = (frame: number, ticks: number): number[] => Array(ticks).fill(frame)
const times = (count: number, ...frames: number[]): number[] =>
  Array.from({ length: count }, () => frames).flat()

/** One column number per tick. */
export const CLIPS: Record<Action, Clip> = {
  idle: {
    row: 0,
    frames: [...times(2, ...hold(0, 5), ...hold(1, 5)), 0, 0, 2, ...hold(0, 4), 3, 3, 0, 0],
  },
  walk: { row: 1, frames: [0, 0, 1, 1, 2, 2, 3, 3] },
  hop: { row: 2, frames: [0, 0, 1, 2, 2, 3, 3] },
  doze: { row: 3, frames: [...hold(0, 12), ...hold(1, 8)] },
  sleep: { row: 3, frames: [...hold(2, 8), ...hold(3, 8)] },
  pounce: { row: 4, frames: [...times(4, 0, 0, 1, 1), 2, 2, ...hold(3, 24)] },
  hack: { row: 5, frames: times(3, ...times(5, 0, 1), ...times(4, 2, 1), ...hold(3, 7)) },
  snack: { row: 6, frames: [...hold(0, 7), ...hold(1, 4), ...times(5, 2, 2, 3, 3)] },
  oops: { row: 7, frames: [0, 0, 0, 1, 1, 1, ...hold(2, 14), ...times(3, 3, 3, 2)] },
  held: { row: 8, frames: [0, 0, 1, 2, 2, 3] },
  fall: { row: 9, frames: [0, 1] },
  land: { row: 2, frames: [3, 3, 3, 0] },
  splat: { row: 9, frames: [...hold(2, 9), ...hold(3, 5)] },
  dizzy: { row: 7, frames: [...hold(2, 8), ...times(3, 3, 3, 2)] },
}

type Mood = {
  last: Action
  /** Milliseconds since the visitor last did anything. */
  quiet: number
  /** The mouse is resting on the desktop within reach. */
  prey: boolean
}

/** Picks what follows an action that has played through. `random` is 0 to 1. */
export const nextAction = ({ last, quiet, prey }: Mood, random: number): Action => {
  if (last === 'splat') return 'dizzy'
  if (last === 'doze' || last === 'sleep') return 'sleep'
  if (quiet >= SLEEP_AFTER) return 'doze'
  if (prey) return 'pounce'
  // A breather between tricks.
  if (last !== 'idle') return last === 'walk' && random < 0.12 ? 'oops' : 'idle'
  if (random < 0.6) return 'walk'
  if (random < 0.75) return 'snack'
  if (random < 0.87) return 'hack'
  return 'idle'
}

/** A window the deer can stand on, in desktop pixels. */
export type Ledge = { left: number; right: number; top: number; bottom: number; z: number }

const inside = (box: Ledge, x: number, y: number) =>
  x >= box.left && x <= box.right && y >= box.top && y <= box.bottom

/** Whether a window in front of level `z` hides the point. */
export const hiddenAt = (ledges: Ledge[], x: number, y: number, z: number) =>
  ledges.some((ledge) => ledge.z > z && inside(ledge, x, y))

/**
 * The window whose top edge catches feet dropping from `from` to `to` at x, or null.
 * Where another window covers that edge there is nothing to land on.
 */
export const catchAt = <T extends Ledge>(ledges: T[], x: number, from: number, to: number) =>
  ledges
    .filter(
      (ledge) =>
        x >= ledge.left &&
        x <= ledge.right &&
        ledge.top >= from &&
        ledge.top <= to &&
        !hiddenAt(ledges, x, ledge.top, ledge.z),
    )
    .sort((a, b) => a.top - b.top || b.z - a.z)[0] ?? null
