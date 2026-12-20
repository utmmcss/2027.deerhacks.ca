import Image from 'next/image'

import Hero from './home/Hero'
import RetroLayout from './RetroLayout'
import { Window } from './win95'

const photos = [
  { src: '/photos/gallery/large_DSC_02062_4f050471fd.jpg', alt: 'Hackers at DeerHacks', caption: 'DeerHacks 2024' },
  { src: '/photos/gallery/large_DSC_02254_a34ea72c91.jpg', alt: 'Hackers working in a lecture hall', caption: 'late nights' },
  { src: '/photos/gallery/large_DSC_02481_e4a7fcd682.jpg', alt: 'Participants gathered at DeerHacks', caption: 'see you soon' },
]

const ComingSoon = () => (
  <RetroLayout
    title="Coming Soon"
    description="DeerHacks 2027 is under construction. Follow us for dates, applications, and sneak peeks."
  >
    <Hero />
    <div className="retro-collage mx-auto flex max-w-3xl flex-col gap-6 px-3 pb-8 sm:px-6">
      <Window id="past" title="Past DeerHacks" spec="ARCHIVE // ②" className="relative scroll-mt-24" bodyClassName="grid gap-3 p-3 sm:grid-cols-3">
        <span aria-hidden="true" className="retro-sticker retro-sticker-lavender -bottom-3 -left-3">FREE ENTRY</span>
        {photos.map((p, i) => (
          <figure key={p.src} className="m-0">
            <div className="win-sunken retro-photocopy relative aspect-square w-full p-0">
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes="(min-width: 640px) 240px, 90vw"
                loading={i === 0 ? 'eager' : 'lazy'}
                className="object-cover p-[3px]"
              />
            </div>
            <figcaption className="mt-1 text-center text-sm">{p.caption}</figcaption>
          </figure>
        ))}
      </Window>
    </div>
  </RetroLayout>
)

export default ComingSoon
