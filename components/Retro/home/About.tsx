import Image from 'next/image'

import { Code, Rocket, Users } from 'lucide-react'

import { Window } from '../win95'

const features = [
  {
    icon: Rocket,
    title: 'Launch Ideas',
    description: 'Transform your wildest ideas into reality in just 36 hours of intense building.',
  },
  {
    icon: Code,
    title: 'Build & Learn',
    description: 'Access workshops, mentors, and cutting-edge resources to level up your skills.',
  },
  {
    icon: Users,
    title: 'Connect',
    description: 'Network with fellow innovators, industry professionals, and top sponsors.',
  },
]

const stats = [
  { value: '36', label: 'Hours' },
  { value: '500+', label: 'Hackers' },
  { value: '50+', label: 'Projects' },
]

const photos = [
  { src: '/photos/2023.webp', alt: 'DeerHacks 2023 hackers', caption: 'DeerHacks 2023' },
  { src: '/photos/2024.webp', alt: 'DeerHacks 2024 hackers', caption: 'DeerHacks 2024' },
  { src: '/photos/gallery/large_DSC_02062_4f050471fd.jpg', alt: 'Hackers at DeerHacks', caption: 'building' },
  { src: '/photos/gallery/large_DSC_02254_a34ea72c91.jpg', alt: 'Hackers working in a lecture hall', caption: 'late nights' },
  { src: '/photos/gallery/large_DSC_02481_e4a7fcd682.jpg', alt: 'Participants gathered at DeerHacks', caption: 'together' },
]

const About = () => (
  <div className="mx-auto max-w-5xl px-3 py-4 sm:px-6">
    <Window id="about" title="What is DeerHacks?" spec="ARCHIVE // ②" className="relative scroll-mt-24">
      <span aria-hidden="true" className="retro-sticker retro-sticker-lavender -bottom-3 -left-3">FREE ENTRY</span>
      <p className="mx-auto mb-6 max-w-2xl text-center text-lg">
        DeerHacks is the University of Toronto Mississauga&apos;s premier hackathon, bringing together the brightest
        minds to explore, create, and innovate. Whether you&apos;re a first-time hacker or a seasoned developer,
        there&apos;s a place for you here.
      </p>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="win-raised p-3">
            <f.icon aria-hidden className="mb-2 h-8 w-8 text-navy" />
            <h3 className="m-0 mb-1 text-2xl leading-none">{f.title}</h3>
            <p className="m-0 text-sm leading-relaxed">{f.description}</p>
          </div>
        ))}
      </div>
      <div className="mb-6 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="win-sunken px-2 py-3 text-center">
            <div className="font-osd text-4xl leading-none sm:text-6xl">{s.value}</div>
            <div className="text-xs font-bold uppercase tracking-widest sm:text-sm">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {photos.map((p) => (
          <figure key={p.src} className="m-0">
            <div className="win-sunken retro-photocopy relative aspect-square w-full">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 180px, 45vw" className="object-cover p-[3px]" />
            </div>
            <figcaption className="mt-1 text-center text-sm">{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </Window>
  </div>
)

export default About
