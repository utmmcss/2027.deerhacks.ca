import Image from 'next/image'

import { SPONSOR_CONTACT } from './content'

const pastSponsors = [
  { name: 'Featherless AI', logo: '/events/featherless-full-original.svg', width: 160, height: 30 },
  { name: 'Deloitte', logo: '/events/deloitte.png', width: 140, height: 35 },
  { name: 'IMI UTM', logo: '/events/imi.jpg', width: 150, height: 41 },
  { name: 'BIG Data AI Hub', logo: '/events/imibdh.svg', width: 150, height: 33 },
  { name: 'UofT Mississauga', logo: '/events/utm.png', width: 100, height: 42 },
]

const TILE = 'win-sunken flex items-center justify-center p-4'
const LOGO = 'h-auto max-w-full object-contain'

/** The Sponsors window. MLH requires its member events to show its logo among their partners. */
const Sponsors = () => (
  <div className="space-y-4">
    <section>
      <h2 className="m-0 mb-2 text-base font-bold">Past sponsors</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {pastSponsors.map((s) => (
          <div key={s.name} className={TILE}>
            <Image src={s.logo} alt={s.name} width={s.width} height={s.height} className={LOGO} />
          </div>
        ))}
      </div>
    </section>
    <section>
      <h2 className="m-0 mb-2 text-base font-bold">Partners</h2>
      <a href="https://www.mlh.com" target="_blank" rel="noopener noreferrer" className={TILE}>
        <Image
          src="/events/mlh.svg"
          alt="Major League Hacking"
          width={119}
          height={50}
          className={LOGO}
        />
      </a>
    </section>
    <section className="text-center">
      <p className="m-0 mb-3">Want to help make DeerHacks 2027 happen? We&apos;d love to hear from you.</p>
      <a href={SPONSOR_CONTACT} className="win-btn px-6 font-bold no-underline">
        Sponsor DeerHacks 2027
      </a>
    </section>
  </div>
)

export default Sponsors
