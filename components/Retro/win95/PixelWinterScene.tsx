const W = 96
const GROUND = 30
const SKY = ['#07060b', '#0e0a1c', '#160f2e', '#1f1440', '#2a1650', '#3a1f66']
const PEAKS: [number, number][] = [[14, 7], [40, 11], [70, 17], [92, 20]]
const TREES = [4, 10, 19, 27, 34, 49, 57]

const px = (x: number, y: number, w: number, h: number, fill: string) => (
  <rect key={`${x}-${y}-${w}-${h}-${fill}`} x={x} y={y} width={w} height={h} fill={fill} />
)

const sky = SKY.map((c, i) => px(0, i * 5, W, 5, c))

const mountains = Array.from({ length: W }, (_, x) => {
  const top = Math.round(Math.min(...PEAKS.map(([p, y]) => y + Math.abs(x - p) * 0.8)))
  if (top >= GROUND) return []
  // Near the ground the snow cap fills the whole column, so the body would have negative height.
  return [px(x, top, 1, Math.min(4, GROUND - top), '#b9a4ff'), px(x, top + 4, 1, Math.max(0, GROUND - top - 4), '#2b2540')]
}).flat()

const trees = TREES.flatMap((tx) => [
  px(tx, GROUND - 1, 1, 3, '#5a3a1a'),
  ...Array.from({ length: 8 }, (_, i) => px(tx - Math.floor(i / 1.5), GROUND - 9 + i, 2 * Math.floor(i / 1.5) + 1, 1, i < 2 ? '#e6e1f5' : '#0f3b4a')),
])

const ground = [px(0, GROUND, W, 10, '#cfd8ff'), px(0, GROUND + 6, W, 4, '#9fb0e0'), px(0, GROUND + 9, W, 1, '#00e5ff')]

const PixelWinterScene = ({ className }: { className?: string }) => (
  <svg
    viewBox={`0 0 ${W} 40`}
    preserveAspectRatio="xMidYMid slice"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className={`block w-full ${className ?? ''}`}
  >
    {sky}
    {mountains}
    {trees}
    {ground}
  </svg>
)

export default PixelWinterScene
