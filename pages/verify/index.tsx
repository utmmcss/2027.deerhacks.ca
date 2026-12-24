import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/router'

import DesktopScreen from '@/components/Retro/DesktopScreen'
import LoadingDialog from '@/components/Retro/LoadingDialog'
import MessageBox from '@/components/Retro/MessageBox'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { useEmailVerify } from '@/hooks/Email/useEmailVerify'
import Error404Page from '@/pages/404'
import Error500Page from '@/pages/500'

const Verify = () => {
  const { toggles } = useFeatureToggle()
  const router = useRouter()
  const token = useSearchParams().get('code')
  const { data, mutate: emailVerify, isIdle, isError } = useEmailVerify()

  // The code in the address is only readable once the router is ready.
  if (!toggles.dashboard || (router.isReady && !token)) return <Error404Page />
  if (isError) return <Error500Page />

  const goToDashboard = () => router.replace('/dashboard')
  const signup = data?.context === 'signup'

  const renderContent = () => {
    if (!token) return <LoadingDialog text="Loading…" />
    if (isIdle)
      return (
        <MessageBox
          title="Email verification"
          kind="info"
          heading="Confirm Email Verification"
          actions={[
            { label: 'Confirm', onClick: () => emailVerify({ token }) },
            { label: 'Cancel', onClick: goToDashboard },
          ]}
          onClose={goToDashboard}
        >
          <p className="m-0">
            By clicking confirm, you will verify your email using the provided token. Do you wish to
            proceed?
          </p>
        </MessageBox>
      )
    if (!data) return <LoadingDialog text="Verifying your email…" />

    const done = {
      title: 'Email verification',
      actions: [{ label: 'Go to Dashboard', onClick: goToDashboard }],
      onClose: goToDashboard,
    }
    if (data.status === 'success')
      return (
        <MessageBox {...done} kind="success" heading="Welcome to DeerHacks">
          <p className="m-0">
            {signup
              ? "Voila, email verification successful. Let's get started on your DeerHacks application!"
              : 'Your RSVP has been received. We look forward to seeing you at DeerHacks!'}
          </p>
        </MessageBox>
      )
    if (data.status === 'expired')
      return (
        <MessageBox {...done} kind="warning" heading="Expired Link">
          <p className="m-0">
            The link has expired.{' '}
            {signup
              ? 'Resend a verification link from your account settings.'
              : 'Please open a ticket in the DeerHacks server for assistance.'}
          </p>
        </MessageBox>
      )
    return (
      <MessageBox {...done} kind="error" heading="Invalid Token">
        <p className="m-0">The token is invalid / has already been redeemed.</p>
      </MessageBox>
    )
  }

  return <DesktopScreen title="Verify">{renderContent()}</DesktopScreen>
}

export default Verify
