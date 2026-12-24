import { ReactNode } from 'react'

export type MessageKind = 'info' | 'success' | 'warning' | 'error'

const ICONS: Record<MessageKind, ReactNode> = {
  info: (
    <>
      <circle cx="12" cy="12" r="11" fill="#2b6fe0" />
      <path d="M12 10v8M12 5.5v2.5" stroke="#fff" strokeWidth="2.6" />
    </>
  ),
  success: (
    <>
      <circle cx="12" cy="12" r="11" fill="#2f9a2f" />
      <path d="m6.5 12.5 4 4 7-8.5" fill="none" stroke="#fff" strokeWidth="2.6" />
    </>
  ),
  warning: (
    <>
      <path d="M12 1.5 23 22H1z" fill="#ffd23f" stroke="#a87a00" strokeLinejoin="round" />
      <path d="M12 8.5v7M12 17.3v2.4" stroke="#000" strokeWidth="2.4" />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="11" fill="#d9331f" />
      <path d="m7.5 7.5 9 9m0-9-9 9" stroke="#fff" strokeWidth="2.6" />
    </>
  ),
}

/** The round XP message icon. */
const MessageIcon = ({ kind, className = '' }: { kind: MessageKind; className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`}>
    {ICONS[kind]}
  </svg>
)

export default MessageIcon
