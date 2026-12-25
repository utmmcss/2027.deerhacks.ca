import { type ReactNode, useId } from 'react'

type Fill = (name: keyof typeof GRADIENTS) => string

// Top-left to bottom-right, like XP's light source.
const GRADIENTS = {
  yellow: ['#fff3b0', '#f0b429'],
  gold: ['#ffd869', '#cf8d12'],
  paper: ['#ffffff', '#d5e1f5'],
  blue: ['#8ec5ff', '#1a5fd0'],
  red: ['#ff9a7a', '#c62a12'],
  green: ['#b4ec8a', '#2f9a2a'],
  grey: ['#fbfaf5', '#b9b5a4'],
} as const

const DRAWINGS = {
  folder: (f: Fill) => (
    <>
      <path d="M4 12a2 2 0 0 1 2-2h11l4 4h19a2 2 0 0 1 2 2v23H4z" fill={f('gold')} stroke="#9a6a08" />
      <path d="M4 20a2 2 0 0 1 2-2h37a2 2 0 0 1 2 2l-3 18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill={f('yellow')} stroke="#b07c10" />
    </>
  ),
  calendar: (f: Fill) => (
    <>
      <rect x="6" y="9" width="36" height="33" rx="2" fill={f('paper')} stroke="#5f7aa8" />
      <path d="M6 18v-7a2 2 0 0 1 2-2h32a2 2 0 0 1 2 2v7z" fill={f('red')} stroke="#8e2210" />
      <path d="M15 5v8M33 5v8" stroke="#6b7280" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 24h24M12 30h24M12 36h24" stroke="#86a3d3" strokeWidth="3" strokeDasharray="4 6" />
    </>
  ),
  document: (f: Fill) => (
    <>
      <path d="M10 4h20l9 9v31H10z" fill={f('paper')} stroke="#5f7aa8" />
      <path d="M30 4v9h9z" fill="#b4c8ea" stroke="#5f7aa8" />
      <path d="M15 19h18M15 24h18M15 29h18M15 34h11" stroke="#7c98cb" strokeWidth="1.8" />
    </>
  ),
  mail: (f: Fill) => (
    <>
      <rect x="4" y="11" width="40" height="28" rx="2" fill={f('paper')} stroke="#5f7aa8" />
      <path d="M5 38l15-14M43 38L28 24" stroke="#9db4dc" strokeWidth="1.5" />
      <path d="M5 12l19 16 19-16z" fill={f('yellow')} stroke="#b07c10" strokeLinejoin="round" />
    </>
  ),
  computer: (f: Fill) => (
    <>
      <rect x="6" y="6" width="36" height="27" rx="3" fill={f('grey')} stroke="#6d6a5c" />
      <rect x="10" y="10" width="28" height="19" fill={f('blue')} stroke="#123f92" />
      <path d="M10 10h28L10 24z" fill="#fff" opacity="0.28" />
      <path d="M19 33h10v4H19z" fill="#a7a392" />
      <rect x="10" y="37" width="28" height="6" rx="2" fill={f('grey')} stroke="#6d6a5c" />
    </>
  ),
  lock: (f: Fill) => (
    <>
      <path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#6b7280" strokeWidth="6" />
      <path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#dfe4ee" strokeWidth="3" />
      <rect x="9" y="21" width="30" height="22" rx="3" fill={f('gold')} stroke="#8a5d06" />
      <path d="M24 28a3 3 0 0 1 1.5 5.600V38h-3v-4.400A3 3 0 0 1 24 28z" fill="#5a3c04" />
    </>
  ),
  globe: (f: Fill) => (
    <>
      <circle cx="24" cy="24" r="19" fill={f('blue')} stroke="#123f92" />
      <path d="M12 12c6-5 13-5 15-1s-6 5-5 9-6 7-9 4-6-7-1-12zM29 22c5-3 11-1 12 3s-5 12-10 13-6-13-2-16z" fill={f('green')} stroke="#23761f" />
    </>
  ),
  question: (f: Fill) => (
    <>
      <circle cx="24" cy="24" r="19" fill={f('blue')} stroke="#123f92" />
      <path d="M17.500 19a6.500 6.500 0 1 1 9.500 5.800c-2 1.200-3 2.200-3 4.700" fill="none" stroke="#fff" strokeWidth="4.500" />
      <circle cx="24" cy="35.500" r="2.700" fill="#fff" />
    </>
  ),
  people: (f: Fill) => (
    <>
      <circle cx="32" cy="15" r="7" fill={f('yellow')} stroke="#9a6a08" />
      <path d="M20 41c0-12 5-17 12-17s12 5 12 17z" fill={f('green')} stroke="#23761f" />
      <circle cx="17" cy="18" r="7.500" fill={f('yellow')} stroke="#9a6a08" />
      <path d="M4 44c0-12 5-17 13-17s13 5 13 17z" fill={f('blue')} stroke="#123f92" />
    </>
  ),
  key: (f: Fill) => (
    <>
      <rect x="4" y="4" width="40" height="40" rx="6" fill={f('gold')} stroke="#fff" strokeWidth="2.500" />
      <circle cx="19" cy="19" r="7" fill="none" stroke="#fff" strokeWidth="5" />
      <path d="M24 24l12 12M31 31l4-4" stroke="#fff" strokeWidth="5" />
    </>
  ),
  power: (f: Fill) => (
    <>
      <rect x="4" y="4" width="40" height="40" rx="6" fill={f('red')} stroke="#fff" strokeWidth="2.500" />
      <path d="M17 16a11 11 0 1 0 14 0M24 11v13" fill="none" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" />
    </>
  ),
  zip: (f: Fill) => (
    <>
      <path d="M4 12a2 2 0 0 1 2-2h11l4 4h21a2 2 0 0 1 2 2v23a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill={f('yellow')} stroke="#9a6a08" />
      <path d="M30 14v18" stroke="#6b7280" strokeWidth="6" strokeDasharray="3 2" />
      <rect x="26" y="30" width="8" height="8" rx="1" fill={f('grey')} stroke="#4a4a4a" />
    </>
  ),
  terminal: (f: Fill) => (
    <>
      <rect x="4" y="7" width="40" height="34" rx="2" fill="#000" stroke="#6d6a5c" />
      <path d="M4 9a2 2 0 0 1 2-2h36a2 2 0 0 1 2 2v5H4z" fill={f('blue')} />
      <path d="M10 21l6 5-6 5M19 33h10" fill="none" stroke="#fff" strokeWidth="2.500" />
    </>
  ),
  bin: (f: Fill) => (
    <>
      <path d="M11 16l5-10 8 5 7-7 7 12z" fill={f('paper')} stroke="#5f7aa8" strokeLinejoin="round" />
      <path d="M8 15h32l-4 28a2 2 0 0 1-2 1H14a2 2 0 0 1-2-1z" fill={f('paper')} stroke="#5f7aa8" />
      <path d="M17 21l2 18M24 21v18M31 21l-2 18" stroke="#86a3d3" strokeWidth="2" />
    </>
  ),
  shield: (f: Fill) => (
    <>
      <path d="M24 4c6 4 11 5 17 5 0 17-4 28-17 35C11 37 7 26 7 9c6 0 11-1 17-5z" fill={f('green')} stroke="#fff" strokeWidth="2.500" />
      <path d="M15 24l7 7 12-14" fill="none" stroke="#fff" strokeWidth="5" />
    </>
  ),
  network: (f: Fill) => (
    <>
      <rect x="18" y="5" width="26" height="20" rx="2" fill={f('grey')} stroke="#4a4a4a" strokeWidth="2" />
      <rect x="22" y="9" width="18" height="12" fill={f('blue')} />
      <rect x="4" y="20" width="26" height="20" rx="2" fill={f('grey')} stroke="#4a4a4a" strokeWidth="2" />
      <rect x="8" y="24" width="18" height="12" fill={f('blue')} />
    </>
  ),
  speaker: (f: Fill) => (
    <>
      <path d="M6 18h8l12-11v34L14 30H6z" fill={f('grey')} stroke="#4a4a4a" strokeWidth="2" />
      <path d="M32 16c4 4 4 12 0 16M37 11c7 7 7 19 0 26" fill="none" stroke="#fff" strokeWidth="3.500" />
    </>
  ),
}
export type XpIconName = keyof typeof DRAWINGS

/** Decorative XP-style icon, 1em square: size it with font-size. */
const XpIcon = ({ name }: { name: XpIconName }) => {
  // Each icon carries its own gradients: a hidden one can't lend them to the others.
  const id = useId().replace(/:/g, '')
  const drawing: ReactNode = DRAWINGS[name]((g) => `url(#${id}${g})`)
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className="xp-icon">
      <defs>
        {Object.entries(GRADIENTS).map(([g, [from, to]]) => (
          <linearGradient key={g} id={id + g} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        ))}
      </defs>
      {drawing}
    </svg>
  )
}

export default XpIcon
