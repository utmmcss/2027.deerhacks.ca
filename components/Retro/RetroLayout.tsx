import Head from 'next/head'
import { ReactNode } from 'react'

import { Theme, ThemeProvider } from '@mui/material/styles'

import retroMuiTheme from '@/styles/retroTheme'

import { PopupProvider } from './Popups'
import RetroFooter from './RetroFooter'
import RetroNav from './RetroNav'

type Props = {
  children: ReactNode
  title: string
  showFooter?: boolean
  /** One screen, no page scroll: the content fills everything above the taskbar. */
  desktop?: boolean
  description?: string
  theme?: Theme
}

const RetroLayout = ({
  children,
  title,
  showFooter = true,
  desktop = false,
  description,
  theme = retroMuiTheme,
}: Props) => (
  <ThemeProvider theme={theme}>
    <Head>
      <title>{`${title} | DeerHacks`}</title>
      {description && <meta name="description" content={description} />}
    </Head>
    <div className="retro-theme relative min-h-[var(--screen-h)] overflow-x-hidden">
      <PopupProvider>
        <main className={`relative z-10 pt-16 ${desktop ? '' : 'pb-4'}`}>{children}</main>
        {showFooter && !desktop && <RetroFooter />}
        <div
          aria-hidden="true"
          className={desktop ? 'h-[var(--taskbar-h)]' : 'h-[calc(var(--taskbar-h)+12px)]'}
        />
        <RetroNav />
      </PopupProvider>
    </div>
  </ThemeProvider>
)

export default RetroLayout
