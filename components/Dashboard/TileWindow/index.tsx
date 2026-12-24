import NextLink from 'next/link'
import { ReactNode } from 'react'

import { Window } from '@/components/Retro/win95'

type Props = {
  title: string
  icon?: ReactNode
  children: ReactNode
  /** Makes the whole window a link. */
  href?: string
  external?: boolean
  /** Makes the whole window a button. */
  onClick?: () => void
  disabled?: boolean
}

/** A dashboard tile: a small XP window that fills its grid cell. */
const TileWindow = ({ title, icon, children, href, external, onClick, disabled }: Props) => {
  const newTab = external ? { target: '_blank', rel: 'noopener' } : {}

  return (
    <Window
      title={title}
      className={`xp-tile ${disabled ? 'xp-tile-disabled' : ''}`}
      bodyClassName="flex flex-1 items-center gap-3 p-4"
    >
      {icon && (
        <span aria-hidden="true" className="xp-tile-icon">
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">{children}</div>
      {!disabled && href && (
        <NextLink href={href} aria-label={title} className="xp-tile-link" {...newTab} />
      )}
      {!disabled && onClick && (
        <button type="button" aria-label={title} className="xp-tile-link" onClick={onClick} />
      )}
    </Window>
  )
}

export default TileWindow
