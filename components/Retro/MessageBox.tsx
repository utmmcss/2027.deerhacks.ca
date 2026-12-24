import NextLink from 'next/link'
import { useRouter } from 'next/router'
import { ReactNode } from 'react'

import MessageIcon, { type MessageKind } from './MessageIcon'
import { Window } from './win95'

type Action = { label: string } & ({ href: string } | { onClick: () => void })

type Props = {
  /** Title bar text. */
  title: string
  kind: MessageKind
  heading: string
  children?: ReactNode
  /** Buttons, main one first. */
  actions?: Action[]
  /** What × does. Without it, × follows the last button's link, or is only drawn. */
  onClose?: () => void
}

/** XP message box: icon, message and a row of buttons. */
const MessageBox = ({ title, kind, heading, children, actions = [], onClose }: Props) => {
  const router = useRouter()
  const last = actions[actions.length - 1]
  const close = onClose ?? (last && 'href' in last ? () => router.push(last.href) : undefined)

  return (
    <Window
      title={title}
      titleAs="p"
      buttons={['×']}
      onClose={close}
      className="w-full max-w-md"
      bodyClassName="flex flex-col gap-4 p-4 sm:p-5"
    >
      <div role="alert" className="flex items-start gap-4">
        <MessageIcon kind={kind} className="h-10 w-10" />
        <div className="min-w-0 flex-1 text-sm [overflow-wrap:anywhere]">
          <h1 className="m-0 mb-2 text-3xl leading-none">{heading}</h1>
          {children}
        </div>
      </div>
      {actions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {actions.map((action) =>
            'href' in action ? (
              <NextLink
                key={action.label}
                href={action.href}
                className="win-btn min-h-[36px] text-sm no-underline"
              >
                {action.label}
              </NextLink>
            ) : (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="win-btn min-h-[36px] text-sm"
              >
                {action.label}
              </button>
            ),
          )}
        </div>
      )}
    </Window>
  )
}

export default MessageBox
