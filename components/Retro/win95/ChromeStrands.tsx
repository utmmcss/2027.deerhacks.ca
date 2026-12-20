// Chrome wireframe strands bursting from one point, after the moodboard references. Decorative.
// Seeded maths instead of Math.random so the server and client render identical paths.
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

const [OX, OY] = [175, 55]
const f = (n: number) => n.toFixed(1)

// Most strands sweep left across the scene, a few flick back right. Control points sit along the
// strand's direction with a same-side bow, so each one is a smooth arc rather than a loop.
const strands = Array.from({ length: 26 }, (_, i) => {
  const back = i % 4 === 3
  const a = (back ? 0 : Math.PI) + (rand(i) - 0.5) * 0.9
  const len = back ? 35 + rand(i + 50) * 35 : 110 + rand(i + 50) * 120
  const [dx, dy] = [Math.cos(a), Math.sin(a) * 0.5]
  const bow = (rand(i + 100) - 0.5) * 50
  const ex = OX + dx * len
  const ey = OY + dy * len
  const c1x = OX + dx * len * 0.33 - dy * bow
  const c1y = OY + dy * len * 0.33 + dx * bow * 0.5
  const c2x = OX + dx * len * 0.66 - dy * bow
  const c2y = OY + dy * len * 0.66 + dx * bow * 0.5
  return {
    d: `M${OX} ${OY}C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}`,
    w: 0.3 + rand(i + 300) * 0.9,
  }
})

// The first few strands are drawn as thick chrome tubes with a dark core line.
const TUBES = 5

const ChromeStrands = () => (
  <svg viewBox="0 0 220 140" aria-hidden="true" className="retro-strands">
    <defs>
      <linearGradient id="retro-chrome-stroke" x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.35" stopColor="#b9a4ff" />
        <stop offset="0.5" stopColor="#ffffff" />
        <stop offset="0.7" stopColor="#00e5ff" />
        <stop offset="1" stopColor="#e6e1f5" />
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#retro-chrome-stroke)" strokeLinecap="round">
      {strands.map((s, i) =>
        i < TUBES ? (
          <g key={s.d}>
            <path d={s.d} strokeWidth={3 + s.w * 4} />
            <path d={s.d} stroke="#07060b" strokeWidth={0.4} />
          </g>
        ) : (
          <path key={s.d} d={s.d} strokeWidth={s.w} opacity={0.8} />
        ),
      )}
    </g>
  </svg>
)

export default ChromeStrands
