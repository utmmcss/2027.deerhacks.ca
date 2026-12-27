import { ReactNode } from 'react'

import DesktopDeer from './home/DesktopDeer'
import DesktopSelection from './home/DesktopSelection'
import RetroLayout from './RetroLayout'

/** The home page's desktop, hill and deer included, with one message in the middle of it. */
const DesktopScreen = ({ title, children }: { title: string; children: ReactNode }) => (
  <RetroLayout title={title} desktop>
    {/* Pulled up under main's pt-16 so the wallpaper reaches the top edge. */}
    <div className="xp-desktop -mt-16 flex flex-col">
      <DesktopDeer />
      <DesktopSelection />
      <div className="xp-desktop-message">{children}</div>
    </div>
  </RetroLayout>
)

export default DesktopScreen
