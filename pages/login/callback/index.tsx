import Head from 'next/head'
import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/router'
import { useEffect, useRef } from 'react'

import LoadingDialog from '@/components/Retro/LoadingDialog'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { useUserLogin } from '@/hooks/User/useUserLogin'
import Error404Page from '@/pages/404'

const Callback = () => {
  const { toggles } = useFeatureToggle()

  const searchParams = useSearchParams()
  const token = searchParams.get('code')
  const error = searchParams.has('error')
  const initialized = useRef(false)
  const router = useRouter()

  const { mutate: userLogin } = useUserLogin()

  useEffect(() => {
    // Workaround since React StrictMode runs twice in development
    if (initialized.current || !toggles.dashboard) return
    // Wait until URL params are available before locking initialized
    if (!token && !error) return
    initialized.current = true

    if (error) {
      router.replace('/login?context=auth')
      return
    }

    userLogin({ token: token! })
  }, [userLogin, token, error, toggles.dashboard, router])

  // The code in the address is only readable once the router is ready.
  if (!toggles.dashboard || (router.isReady && !token && !error)) return <Error404Page />

  return (
    <>
      <Head>
        <title>Redirecting | DeerHacks</title>
      </Head>
      {/* A small popup window, so no taskbar. */}
      <div className="retro-theme flex min-h-[var(--screen-h)] items-center justify-center px-4">
        <LoadingDialog text="Logging you in…" />
      </div>
    </>
  )
}

export default Callback
