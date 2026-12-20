// Left half of a 24x24 grid; mirrored to build the full sprite.
const HALF = [
  '..a.a.......',
  '...aa.......',
  '....a.a.....',
  '.....aa.....',
  '....bb.bbbbb',
  '...bdbbbbbbb',
  '....bbbbbbbb',
  '....bbbbbbbb',
  '....bbkbbbbb',
  '....bbbbbbbb',
  '.....bbbwwww',
  '.....bbwwwww',
  '......bwwwkk',
  '.......bbbbb',
  '......rrrrrr',
  '......rrrrrr',
  '.....bbbrrrr',
  '.....bbbbbbb',
  '....bbbbbbbb',
  '....bbbbbbbb',
  '....bbbbbbbb',
  '....bbbbbbbb',
  '....bb..bbbb',
  '....dd..dddd',
]
const COLORS: Record<string, string> = {
  a: '#d9b36c',
  b: '#8b5a2b',
  d: '#4e3118',
  w: '#f1e0c5',
  k: '#000',
  r: '#ff2a2a',
}

const rects = HALF.flatMap((row, y) => {
  const full = row + row.split('').reverse().join('')
  return full.split('').flatMap((c, x) => (COLORS[c] ? [<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />] : []))
})

type Props = { size?: number; className?: string; title?: string }

const PixelDeer = ({ size = 96, className, title }: Props) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    shapeRendering="crispEdges"
    className={className}
    {...(title ? { role: 'img' } : { 'aria-hidden': true })}
  >
    {title && <title>{title}</title>}
    {rects}
  </svg>
)

export default PixelDeer
