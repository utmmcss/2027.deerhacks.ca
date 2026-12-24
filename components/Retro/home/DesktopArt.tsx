const LAYERS = [
  'back',
  '17-pixels-high',
  '18-pixels-low',
  'front',
  '21-petal-1',
  '22-petal-2',
  '23-petal-3',
  '24-petal-4',
  '25-petal-5',
  '26-petal-6',
  '27-glints',
]

const petalClass = (name: string) =>
  /^2[1-6]-/.test(name) ? `home-art-petal home-art-petal-${name[1]}` : ''

/** The desktop wallpaper: deer art top right (in flow above the content on phones), flowers bottom left. */
const DesktopArt = () => (
  <>
    {/* The art is drawn to run off its own top and right edges, so md+ pins it to that corner. */}
    <div
      aria-hidden="true"
      className="home-art pointer-events-none relative -mx-3 shrink-0 sm:-mx-6 md:absolute md:right-0 md:top-0 md:mx-0"
    >
      {LAYERS.map((name) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={name}
          src={`/home/layers/${name}.webp`}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover object-[50%_25%] ${petalClass(name)}`}
        />
      ))}
    </div>
    {/* Drawn to run off its left and bottom edges, so it has to stay in that corner. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src="/home/layers/left-cluster.webp"
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 hidden w-[24%] lg:block"
    />
  </>
)

export default DesktopArt
