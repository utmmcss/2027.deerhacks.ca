import { ReactNode } from 'react'

import DesktopArt from './home/DesktopArt'
import RetroLayout from './RetroLayout'

/** One screen of XP desktop (deer art, taskbar, no page scroll) with its content in the middle. */
const DesktopScreen = ({ title, children }: { title: string; children: ReactNode }) => (
  <RetroLayout title={title} desktop>
    {/* Same frame as the home desktop: pulled up under main's pt-16 so the art reaches the top. */}
    <div className="logon-desktop relative -mt-16 flex min-h-[calc(var(--screen-h)-var(--taskbar-h))] flex-col overflow-hidden px-3 pb-3 sm:px-6 md:py-6">
      <DesktopArt />
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
        {children}
      </div>
    </div>
  </RetroLayout>
)

export default DesktopScreen
