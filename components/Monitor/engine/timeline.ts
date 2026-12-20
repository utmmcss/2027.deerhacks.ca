export type Range = [number, number]

// Seconds from the button press.
export const TIMELINE = {
  on: { cam: [0.35, 2.0] as Range, fade: [0.7, 1.6] as Range, morph: [2.0, 2.9] as Range, end: 3.0 },
  off: { morph: [0, 0.8] as Range, fade: [0.7, 1.1] as Range, clip: 0.9, cam: [1.0, 2.6] as Range, end: 2.7 },
  reducedOn: { cut: 0.55, fade: [0.55, 1.05] as Range, end: 1.25 },
  reducedOff: { fade: [0, 0.45] as Range, cut: 0.45, clip: 0.45, end: 1.75 },
}

export type BootTimes = { bar: Range | null; out: Range }

/** When the boot screen's progress bar runs and when it fades out, in seconds from the power button press. */
export function bootTimeline(reduced: boolean): BootTimes {
  if (reduced) return { bar: null, out: [TIMELINE.reducedOn.fade[1], TIMELINE.reducedOn.end] }
  const bar: Range = [TIMELINE.on.fade[0], TIMELINE.on.fade[0] + 1.0]
  return { bar, out: [bar[1], TIMELINE.on.morph[0] - 0.05] }
}
