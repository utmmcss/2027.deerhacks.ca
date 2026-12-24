import { Github, Instagram, Linkedin } from 'lucide-react'

import { PopupLink } from './Popups'

export const socialLinks = [
  { icon: Instagram, href: 'https://instagram.com/deerhacks', label: 'Instagram' },
  { icon: Github, href: 'https://github.com/utmmcss', label: 'GitHub' },
  { icon: Linkedin, href: 'https://linkedin.com/company/deerhacks', label: 'LinkedIn' },
]

const linkClass = 'text-[#b9a4ff] underline underline-offset-2 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white'

const RetroFooter = () => (
  <footer className="relative z-10 mx-2 my-2 py-3 text-[#e6e1f5]">
    <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center font-win text-xs sm:px-6">
      <div className="flex items-center gap-3">
        {socialLinks.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
            className="win-btn !h-7 !w-7 !min-w-0 !p-0"
          >
            <s.icon size={14} />
          </a>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        <PopupLink name="code" className={linkClass}>Code of Conduct</PopupLink>
        <PopupLink name="privacy" className={linkClass}>Privacy Policy</PopupLink>
        <a href="https://mlh.io" target="_blank" rel="noopener noreferrer" className={linkClass}>
          MLH Guidelines
        </a>
      </div>

      <p className="m-0">
        ✨ by{' '}
        <a href="https://github.com/anthonytedja" rel="noopener" className={linkClass}>Anthony Tedja</a>
        {' & '}
        <a href="https://github.com/Multivalence" rel="noopener" className={linkClass}>Shiva Mulwani</a>
      </p>
      <p className="m-0">DeerHacks © 2027</p>
    </div>
  </footer>
)

export default RetroFooter
