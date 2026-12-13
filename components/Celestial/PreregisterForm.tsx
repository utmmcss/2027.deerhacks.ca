import { useState } from 'react'

import { Bell, Check, Loader2 } from 'lucide-react'

type Status = 'idle' | 'loading' | 'success' | 'error'

const PreregisterForm = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  // Simple format check mirroring the backend's `binding:"email"` rule.
  // Server-side validation is still the source of truth.
  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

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

  if (status === 'success') {
    return (
      <div className="w-full" aria-live="polite">
        <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary/10 border border-primary/30">
          <Check className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="whitespace-nowrap text-sm font-medium text-primary">
            You&apos;re on the list. We&apos;ll email you when applications open.
          </span>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md" noValidate>
      <label
        htmlFor="preregister-email"
        className="block mb-3 font-display text-lg sm:text-xl font-bold text-gradient"
      >
        Get notified when hacker applications open
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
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
          className="flex-grow rounded-full bg-secondary/60 border border-primary/20 px-5 py-3 text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-primary/60 focus:bg-secondary"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 font-display font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:bg-primary/90 hover:shadow-primary/50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Joining...</span>
            </>
          ) : (
            <>
              <Bell className="w-4 h-4" aria-hidden="true" />
              <span>Notify me</span>
            </>
          )}
        </button>
      </div>
      {status === 'error' && (
        <p className="mt-2 text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export default PreregisterForm
