// Import-free so `node --test` can load it directly.
export type LoginMessage = 'auth' | 'unverified' | 'busy' | 'error'

/** Where to go after login: a path on this site, or the dashboard. */
export const safeRedirect = (redirect: string | null | undefined): string =>
  // Browsers read a backslash as a slash and drop tabs and newlines, so "/\x" would leave the site.
  redirect && /^\/(?![/\\])/.test(redirect) && !/[\t\r\n]/.test(redirect) ? redirect : '/dashboard'

/** Which message `/login?context=...` shows; null when there is no context. */
export const loginMessageKind = (context: string | null): LoginMessage | null => {
  if (context === null) return null
  return context === 'auth' || context === 'unverified' || context === 'busy' ? context : 'error'
}
