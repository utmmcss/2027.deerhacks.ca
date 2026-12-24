import { Window } from './win95'

/** Small "please wait" window with an XP progress bar. */
const LoadingDialog = ({ text }: { text: string }) => (
  <Window
    title="Please wait"
    titleAs="p"
    buttons={['×']}
    className="win-late w-full max-w-xs"
    bodyClassName="p-4"
  >
    <p role="status" className="m-0 mb-3 text-sm">
      {text}
    </p>
    <div aria-hidden="true" className="win-progress" />
  </Window>
)

export default LoadingDialog
