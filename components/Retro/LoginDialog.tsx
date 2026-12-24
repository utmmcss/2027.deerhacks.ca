import { ReactNode } from 'react'

import type { LoginMessage } from './login'
import MessageIcon, { type MessageKind } from './MessageIcon'
import { PopupLink } from './Popups'
import { PixelDeer, Window } from './win95'

const Message = ({ kind, children }: { kind: MessageKind; children: ReactNode }) => (
  <div role="alert" className="win-alert text-sm">
    <MessageIcon kind={kind} className="h-6 w-6" />
    <p className="m-0 self-center">{children}</p>
  </div>
)

const MESSAGES: Record<LoginMessage, { kind: MessageKind; text: ReactNode }> = {
  auth: { kind: 'info', text: 'No session found, please log in.' },
  unverified: {
    kind: 'warning',
    text: (
      <>
        Your Discord account is unverified. Verify your account{' '}
        <a
          rel="noopener"
          target="_blank"
          href="https://support.discord.com/hc/en-us/articles/6181726888215-Verification-Required-FAQ"
        >
          on Discord
        </a>{' '}
        to continue.
      </>
    ),
  },
  busy: { kind: 'warning', text: "We're busy right now, please try again in a few moments." },
  error: { kind: 'error', text: 'Something went wrong, try again later.' },
}

const DiscordIcon = () => (
  <svg aria-hidden="true" viewBox="4 7 40 34" className="h-5 w-6 shrink-0">
    <path
      fill="#5865f2"
      d="m40,12c0,0 -4.585,-3.588 -10,-4l-0.488,0.976c4.896,1.198 7.142,2.915 9.488,5.024c-4.045,-2.065 -8.039,-4 -15,-4s-10.955,1.935 -15,4c2.346,-2.109 5.018,-4.015 9.488,-5.024l-0.488,-0.976c-5.681,0.537 -10,4 -10,4s-5.121,7.425 -6,22c5.162,5.953 13,6 13,6l1.639,-2.185c-2.782,-0.967 -5.924,-2.694 -8.639,-5.815c3.238,2.45 8.125,5 16,5s12.762,-2.55 16,-5c-2.715,3.121 -5.857,4.848 -8.639,5.815l1.639,2.185c0,0 7.838,-0.047 13,-6c-0.879,-14.575 -6,-22 -6,-22zm-22.5,18c-1.933,0 -3.5,-1.791 -3.5,-4c0,-2.209 1.567,-4 3.5,-4s3.5,1.791 3.5,4c0,2.209 -1.567,4 -3.5,4zm13,0c-1.933,0 -3.5,-1.791 -3.5,-4c0,-2.209 1.567,-4 3.5,-4s3.5,1.791 3.5,4c0,2.209 -1.567,4 -3.5,4z"
    />
  </svg>
)

type Props = {
  message: LoginMessage | null
  /** Applications are paused: warn and lock the button. */
  paused: boolean
  onContinue: () => void
  onClose: () => void
}

const LoginDialog = ({ message, paused, onContinue, onClose }: Props) => (
  <Window
    id="logon"
    title="Log On to DeerHacks"
    titleAs="p"
    buttons={['×']}
    icon={<PixelDeer size={18} className="shrink-0" />}
    onClose={onClose}
    className="w-full max-w-md md:max-w-[34rem] md:text-base"
    bodyClassName="flex flex-col gap-4 p-4 md:p-6"
  >
    <div className="flex items-center gap-4">
      <PixelDeer size={80} className="shrink-0" />
      <div>
        <h1 className="m-0 text-3xl leading-none md:text-4xl">Welcome to DeerHacks</h1>
        <p className="m-0 mt-2 text-sm md:text-base">
          Log in to access registration, hacker perks and more on the DeerHacks Dashboard.
        </p>
      </div>
    </div>
    {paused && (
      <Message kind="warning">
        Applications are temporarily paused while we review things. Please check back in a few
        moments.
      </Message>
    )}
    {message && <Message kind={MESSAGES[message].kind}>{MESSAGES[message].text}</Message>}
    <button
      type="button"
      disabled={paused}
      onClick={onContinue}
      className="win-btn min-h-[44px] gap-2 self-stretch font-bold sm:self-end sm:px-6"
    >
      <DiscordIcon />
      Continue with Discord
    </button>
    <p className="m-0 border-t border-[#aca899] pt-3 text-xs text-[#3d3d3d]">
      By clicking “Continue with Discord” above, you acknowledge that you have read and understood,
      and agree to DeerHacks&apos; <PopupLink name="code">Code of Conduct</PopupLink> and{' '}
      <PopupLink name="privacy">Privacy Policy</PopupLink>.
    </p>
  </Window>
)

export default LoginDialog
