import { useEffect, useRef, useState } from 'react'

import { XpIcon } from './win95'

type Status = 'idle' | 'loading' | 'success' | 'error'

// Simple format check mirroring the backend's `binding:"email"` rule.
// Server-side validation is still the source of truth.
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

/** The email sign-up, shown in the Pre-register window until applications open. */
const PreregisterDialog = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const successRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (status === 'success') successRef.current?.focus()
  }, [status])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'loading') return

    const trimmed = email.trim()
    if (!trimmed) {
      setStatus('error')
      setError('Please enter your email address.')
      return
    }
    if (!isValidEmail(trimmed)) {
      setStatus('error')
      setError('Please enter a valid email address.')
      return
    }

    setStatus('loading')
    setError('')

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
      const response = await fetch(`${apiUrl}/api/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      })

      if (!response.ok) {
        throw new Error('Subscription failed')
      }

      setStatus('success')
      setEmail('')
    } catch {
      setStatus('error')
      setError('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="flex gap-4 text-sm">
      <span className="shrink-0 text-[40px] leading-none">
        <XpIcon name="mail" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 font-bold">DeerHacks 2027</p>
        <p className="m-0 mt-1">
          36-hour student hackathon
          <br />
          Winter 2027, University of Toronto Mississauga
        </p>
        {status !== 'success' && (
          <form onSubmit={handleSubmit} noValidate className="mt-4">
            <label htmlFor="preregister-email">Email address:</label>
            <div className="mt-1 flex flex-wrap gap-2">
              <input
                id="preregister-email"
                data-autofocus
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (status === 'error') setStatus('idle')
                }}
                aria-invalid={status === 'error'}
                aria-describedby="preregister-status"
                // 16px: iOS zooms the page when a smaller field takes focus.
                className="win-field min-h-[32px] min-w-0 flex-[1_1_180px] text-base"
              />
              <button type="submit" disabled={status === 'loading'} className="win-btn min-h-[32px]">
                {status === 'loading' ? 'Joining...' : 'Notify me'}
              </button>
            </div>
          </form>
        )}
        <div id="preregister-status" aria-live="polite" className="mt-2 min-h-[1.5em]">
          {status === 'success' && (
            <p ref={successRef} tabIndex={-1} className="m-0 mt-2 font-bold outline-none">
              You&apos;re on the list. We&apos;ll email you when applications open.
            </p>
          )}
          {status === 'error' && (
            <p className="m-0 text-[#b00020]">
              <span aria-hidden="true">⚠</span> {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default PreregisterDialog
