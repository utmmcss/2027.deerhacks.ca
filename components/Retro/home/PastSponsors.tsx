import Image from 'next/image'

import { SPONSOR_CONTACT } from '../content'
import { Window } from '../win95'

const sponsors = [
  { name: 'Featherless AI', logo: '/events/featherless-full-original.svg', width: 160, height: 30 },
  { name: 'Deloitte', logo: '/events/deloitte.png', width: 140, height: 35 },
  { name: 'IMI UTM', logo: '/events/imi.jpg', width: 150, height: 41 },
  { name: 'BIG Data AI Hub', logo: '/events/imibdh.svg', width: 150, height: 33 },
  { name: 'UofT Mississauga', logo: '/events/utm.png', width: 100, height: 42 },
]

const PastSponsors = () => (
  <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6">
    <Window id="sponsors" title="Past sponsors" spec="PARTNERS // ⑤" className="scroll-mt-24">
      <p className="m-0 mb-4 text-center">Thank you to the organizations that have supported DeerHacks before.</p>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {sponsors.map((s) => (
          <div key={s.name} className="win-sunken flex items-center justify-center p-4">
            <Image src={s.logo} alt={s.name} width={s.width} height={s.height} className="max-w-full object-contain" />
          </div>
        ))}
      </div>
      <div className="text-center">
        <a href={SPONSOR_CONTACT} className="win-btn px-6 font-bold no-underline">
          Sponsor DeerHacks 2027
        </a>
      </div>
    </Window>
  </div>
)

export default PastSponsors
