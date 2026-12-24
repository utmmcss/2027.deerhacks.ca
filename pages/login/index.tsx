import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/router'
import { useEffect } from 'react'

import DesktopScreen from '@/components/Retro/DesktopScreen'
import LoadingDialog from '@/components/Retro/LoadingDialog'
import { loginMessageKind, safeRedirect } from '@/components/Retro/login'
import LoginDialog from '@/components/Retro/LoginDialog'
import { useAPI } from '@/contexts/API'
import { useAuth } from '@/contexts/Auth'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import Error404Page from '@/pages/404'

const Login = () => {
  const { toggles } = useFeatureToggle()
  const searchParams = useSearchParams()
  const { loading, authenticated } = useAuth()
  const router = useRouter()
  const { queryClient } = useAPI()

  // Empty on the first render of a hard load, so everything below reads the current value.
  const target = safeRedirect(searchParams.get('redirect'))

  // The Discord popup announces a finished login through localStorage.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'deerhacks-last-login') return
      // Invalidation in popup window does not affect main window
      queryClient.invalidateQueries({ queryKey: ['userGet'] })
      router.push(target)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [queryClient, router, target])

  useEffect(() => {
    if (!router.isReady || loading || !authenticated) return
    router.replace(target)
  }, [loading, authenticated, router, target])

  if (!toggles.dashboard) return <Error404Page />

  return (
    <DesktopScreen title="Login">
      {loading || authenticated ? (
        <LoadingDialog text="Checking your session…" />
      ) : (
        <LoginDialog
          message={loginMessageKind(searchParams.get('context'))}
          paused={toggles.applicationsPaused}
          onContinue={() =>
            window.open(
              process.env.NEXT_PUBLIC_DISCORD_OAUTH2_URL ?? '',
              '_blank',
              'width=500,height=750',
            )
          }
          onClose={() => router.push('/')}
        />
      )}
    </DesktopScreen>
  )
}

export default Login
