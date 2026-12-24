import { ReactNode } from 'react'

import LoadingDialog from '@/components/Retro/LoadingDialog'
import RetroLayout from '@/components/Retro/RetroLayout'
import xpMuiTheme from '@/styles/xpTheme'

type Props = {
  title: string
  children?: ReactNode
  /** Widest the content gets, in px. `false` uses the whole screen. */
  maxWidth?: number | false
  loading?: boolean
}

/** XP desktop with the taskbar, shared by the dashboard and its pages. */
const DashboardLayout = ({ title, children, maxWidth = 1200, loading = false }: Props) => (
  <RetroLayout title={title} theme={xpMuiTheme} showFooter={false}>
    {loading ? (
      <div className="flex min-h-[calc(var(--screen-h)-var(--taskbar-h)-8rem)] items-center justify-center px-4">
        <LoadingDialog text="Loading your dashboard…" />
      </div>
    ) : (
      <div
        className="mx-auto -mt-8 w-full px-3 sm:px-6"
        style={{ maxWidth: maxWidth || undefined }}
      >
        {children}
      </div>
    )}
  </RetroLayout>
)

export default DashboardLayout
