import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'

import DesktopScreen from '@/components/Retro/DesktopScreen'
import LoadingDialog from '@/components/Retro/LoadingDialog'
import MessageBox from '@/components/Retro/MessageBox'
import type { MessageKind } from '@/components/Retro/MessageIcon'
import { useAuth } from '@/contexts/Auth'
import { useWorkshopClaim } from '@/hooks/Workshop/useWorkshopClaim'

type ClaimState = 'loading' | 'success' | 'already_claimed' | 'expired' | 'inactive' | 'error'

type SuccessResult = {
  points_awarded: number
  total_points: number
  event_title: string
}

const PROBLEMS: Record<
  Exclude<ClaimState, 'loading' | 'success'>,
  { kind: MessageKind; heading: string; text: string }
> = {
  already_claimed: {
    kind: 'warning',
    heading: 'Already Claimed',
    text: 'You have already claimed points for this workshop.',
  },
  expired: {
    kind: 'error',
    heading: 'Invalid QR Code',
    text: 'Please scan the code shown on screen.',
  },
  inactive: {
    kind: 'error',
    heading: 'Not Active',
    text: 'This workshop is not currently active for point claiming.',
  },
  error: {
    kind: 'error',
    heading: 'Something went wrong',
    text: 'Please try scanning the QR code again.',
  },
}

const ClaimPage = () => {
  const router = useRouter()
  const { loading, authenticated } = useAuth()
  const { mutate: claim } = useWorkshopClaim()
  const [state, setState] = useState<ClaimState>('loading')
  const [result, setResult] = useState<SuccessResult | null>(null)
  const hasClaimed = useRef(false)

  const { event_id, token } = router.query
  const eventId = Number(event_id)

  // Redirect to login if not authenticated, preserving the claim URL for redirect back
  useEffect(() => {
    if (loading) return
    if (!authenticated) {
      const redirectUrl = encodeURIComponent(router.asPath)
      router.replace(`/login?redirect=${redirectUrl}`)
    }
  }, [loading, authenticated, router])

  // Attempt claim once authenticated and query params are available
  useEffect(() => {
    if (!router.isReady || !authenticated || !event_id || !token || typeof token !== 'string' || isNaN(eventId)) return
    if (hasClaimed.current) return
    hasClaimed.current = true

    claim(
      { event_id: eventId, token },
      {
        onSuccess: (data) => {
          if (data.already_claimed) {
            setState('already_claimed')
            return
          }
          setResult(data)
          setState('success')
        },
        onError: (err: any) => {
          const status = err?.apiError?.status
          // 409 is how older backends report a repeat scan
          if (status === 409) setState('already_claimed')
          else if (status === 410) setState('expired')
          else if (status === 403) setState('inactive')
          else setState('error')
        },
      }
    )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, authenticated, event_id, token])

  const renderContent = () => {
    if (state === 'loading') return <LoadingDialog text="Claiming your points…" />

    const box = {
      title: 'Claim Points',
      actions: [{ label: 'Back to Dashboard', href: '/dashboard' }],
    }
    if (state === 'success')
      return (
        <MessageBox {...box} kind="success" heading="Points Claimed!">
          <p className="m-0">{result?.event_title}</p>
          <p className="m-0 my-2 text-xl font-bold text-[#1a7a2e]">+{result?.points_awarded} pts</p>
          <p className="m-0">
            Your total: <strong>{result?.total_points} pts</strong>
          </p>
        </MessageBox>
      )

    const { kind, heading, text } = PROBLEMS[state]
    return (
      <MessageBox {...box} kind={kind} heading={heading}>
        <p className="m-0">{text}</p>
      </MessageBox>
    )
  }

  return <DesktopScreen title="Claim Points">{renderContent()}</DesktopScreen>
}

export default ClaimPage
