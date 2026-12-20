import type { AppProps } from 'next/app'
import { useRouter } from 'next/router'
import Script from 'next/script'

import CssBaseline from '@mui/material/CssBaseline'
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles'

import MonitorHost from '@/components/Monitor/MonitorHost'
import { RETRO_PAGES } from '@/components/Retro/content'
import Footer from '@/components/Shared/Footer'
import Toast from '@/components/Shared/Toast'
import { APIProvider } from '@/contexts/API'
import { AuthProvider } from '@/contexts/Auth'
import { FeatureToggleProvider } from '@/contexts/FeatureToggle'
import { ToastProvider } from '@/contexts/Toast'
import theme from '@/styles/theme'

import '../styles/global.css'
import '../styles/monitor.css'
import '../styles/retro.css'

import '../types/extensions'

/**
 * https://nextjs.org/docs/pages/building-your-application/routing/custom-app
 */
export default function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter()
  const showSharedFooter = !RETRO_PAGES.includes(router.pathname)

  return (
    <APIProvider>
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={theme}>
          <CssBaseline>
            {process.env.NODE_ENV !== 'development' && (
              <>
                <Script
                  strategy="lazyOnload"
                  src="https://www.googletagmanager.com/gtag/js?id=G-W6CQEYBHZ5"
                />
                <Script id="analytics" strategy="lazyOnload">
                  {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-W6CQEYBHZ5', {
                page_path: window.location.pathname,
                });
              `}
                </Script>
              </>
            )}
            <ToastProvider>
              <FeatureToggleProvider>
                <AuthProvider>
                  <MonitorHost>
                    <Component {...pageProps} />
                    {showSharedFooter && <Footer />}
                    <Toast />
                  </MonitorHost>
                </AuthProvider>
              </FeatureToggleProvider>
            </ToastProvider>
          </CssBaseline>
        </ThemeProvider>
      </StyledEngineProvider>
    </APIProvider>
  )
}
