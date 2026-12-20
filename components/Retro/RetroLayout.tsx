import Head from 'next/head'
import { ReactNode } from 'react'

import { ThemeProvider } from '@mui/material/styles'

import retroMuiTheme from '@/styles/retroTheme'

import RetroFooter from './RetroFooter'
import RetroNav from './RetroNav'

type Props = {
  children: ReactNode
  title: string
  showFooter?: boolean
  description?: string
}

const RetroLayout = ({ children, title, showFooter = true, description }: Props) => (
  <ThemeProvider theme={retroMuiTheme}>
    <Head>
      <title>{title} | DeerHacks</title>
      {description && <meta name="description" content={description} />}
    </Head>
    <div className="retro-theme relative min-h-[var(--screen-h)] overflow-x-hidden">
      <main className="relative z-10 pb-4 pt-16">{children}</main>
      {showFooter && <RetroFooter />}
      <div aria-hidden="true" className="h-[calc(var(--taskbar-h)+12px)]" />
      <RetroNav />
    </div>
  </ThemeProvider>
)

export default RetroLayout
