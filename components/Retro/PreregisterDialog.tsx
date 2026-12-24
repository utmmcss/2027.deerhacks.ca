import { useEffect, useRef, useState } from 'react'

import { Window } from './win95'

type Status = 'idle' | 'loading' | 'success' | 'error'

// Simple format check mirroring the backend's `binding:"email"` rule.
// Server-side validation is still the source of truth.
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export const EnvelopeIcon = ({ className }: { className: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
    <rect x="2" y="5" width="20" height="14" rx="1.5" fill="#fff" stroke="#003c74" />
    <path d="M2.5 6l9.5 7 9.5-7" fill="none" stroke="#003c74" />
  </svg>
)

const WingedEnvelope = () => (
  <svg aria-hidden="true" viewBox="0 0 64 48" className="hidden h-[60px] w-20 shrink-0 sm:block">
    <path d="M20 22C10 12 4 14 2 12c2 10 8 16 18 16z" fill="#fff" stroke="#8a86a0" />
    <path d="M44 22c10-10 16-8 18-10-2 10-8 16-18 16z" fill="#fff" stroke="#8a86a0" />
    <rect x="18" y="16" width="28" height="22" rx="2" fill="#c9b8ff" stroke="#5a3fb0" />
    <path d="M18.5 17l13.5 11 13.5-11" fill="none" stroke="#5a3fb0" />
    <circle cx="32" cy="29" r="4" fill="#7b3fc4" stroke="#4a2490" />
  </svg>
)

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
    <Window
      id="preregister"
      title="Pre-register"
      titleAs="h2"
      buttons={['?', '×']}
      icon={<EnvelopeIcon className="h-4 w-4 shrink-0" />}
      className="w-full max-w-md text-left md:max-w-[36rem] md:text-base"
    >
      {status !== 'success' && (
        <form onSubmit={handleSubmit} noValidate className="flex items-center gap-4 md:p-2">
          <WingedEnvelope />
          <div className="min-w-0 flex-1">
            <label htmlFor="preregister-email" className="mb-2 block text-sm md:text-base">
              Get notified when applications open.
            </label>
            <div className="flex gap-2">
              <input
                id="preregister-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (status === 'error') setStatus('idle')
                }}
                placeholder="you@example.com"
                aria-invalid={status === 'error'}
                aria-describedby="preregister-status"
                className="win-field min-w-0 flex-grow"
              />
              <button type="submit" disabled={status === 'loading'} className="win-btn shrink-0">
                {status === 'loading' ? 'Joining...' : 'Notify me'}
              </button>
            </div>
          </div>
        </form>
      )}
      <div id="preregister-status" aria-live="polite" className="min-h-[1.5rem]">
        {status === 'success' && (
          <p ref={successRef} tabIndex={-1} className="m-0 text-sm font-bold outline-none">
            You&apos;re on the list. We&apos;ll email you when applications open.
          </p>
        )}
        {status === 'error' && (
          <p className="mb-0 mt-2 text-sm font-bold text-[#b00020]">
            <span aria-hidden="true">⚠</span> {error}
          </p>
        )}
      </div>
    </Window>
  )
}

export default PreregisterDialog
